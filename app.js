const paths={
book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.4',
search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
close:'M5 5l14 14M19 5 5 19',
shuffle:'M3 6h2c7 0 7 12 14 12h2m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-7q2-2 4-2h2m-3-3 3 3-3 3',
sort:'M3 5h12M3 10h8M3 15h5M18 5v15m-4-4 4 4 4-4',
sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',more:'M9 6l6 6-6 6'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const $=id=>document.getElementById(id),q=$('q'),modal=document.querySelector('dialog'),size=20
let letter='',reverse=false,page=0,results=[]
let near=false,selected=-1,options=[],reading,timer
const menu=$('suggest'),dock=$('dock'),anchor=$('anchor')
function notify(msg){
 const n=$('notice')
 if(modal.open)modal.append(n);else document.body.append(n)
 n.textContent=msg;n.hidden=false;clearTimeout(timer);timer=setTimeout(()=>n.hidden=true,2400)
}
function sound(i){return '<button class="sound" data-term="'+i+'" aria-label="Almanca dinle" title="Dinle veya durdur" onclick="event.stopPropagation();speak('+i+')">'+icon('sound')+'</button>'}
function stopAudio(){
 reading=null
 window.speechSynthesis?.cancel()
 document.querySelectorAll('.playing').forEach(b=>{b.classList.remove('playing');b.setAttribute('aria-label','Almanca dinle')})
}
function speak(i,rate=1){
 const same=reading?.id===i&&reading?.rate===rate
 stopAudio()
 if(same)return
 const synth=window.speechSynthesis
 if(!synth)return notify('Bu tarayıcı seslendirmeyi desteklemiyor.')
 const u=new SpeechSynthesisUtterance(terms[i].de)
 const voices=synth.getVoices().filter(v=>/^de[-_]/i.test(v.lang))
 const voice=voices.find(v=>v.localService&&v.lang==='de-DE')||voices.find(v=>v.localService)||voices.find(v=>v.lang==='de-DE')||voices[0]
 if(voice)u.voice=voice
 u.lang=voice?.lang||'de-DE';u.rate=rate
 reading={id:i,rate,u}
 document.querySelectorAll('[data-term="'+i+'"]').forEach(b=>{b.classList.add('playing');b.setAttribute('aria-label','Durdur')})
 u.onend=()=>{if(reading?.u===u)stopAudio()}
 u.onerror=()=>{if(reading?.u===u){stopAudio();notify('Bu cihazda Almanca ses kullanılamıyor.')}}
 synth.speak(u)
}
window.speechSynthesis?.getVoices()
function hide(){
 menu.hidden=true;selected=-1;options=[]
 q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant')
}
function suggest(){
 hide()
 if(!q.value.trim()||!results.length||document.activeElement!==q)return
 options=results.slice(0,5)
 menu.innerHTML=(near?'<small>Bunu mu demek istediniz?</small>':'')+options.map((t,n)=>'<div role="option" aria-selected="false" id="op'+n+'" onclick="detail('+t.id+')"><span lang="de">'+highlight(t.de)+'</span><span>'+highlight(t.tr||'—')+'</span></div>').join('')
 menu.hidden=false;q.setAttribute('aria-expanded','true')
}
menu.onmousedown=e=>e.preventDefault()
document.addEventListener('pointerdown',e=>{if(!dock.contains(e.target))hide()})
q.onfocus=suggest
q.onclick=suggest
q.oninput=()=>{reverse=false;letter='';reset();suggest();if(dock.classList.contains('pin'))scrollTo(0,anchor.getBoundingClientRect().top+scrollY+1)}
q.onkeydown=e=>{
 if(e.isComposing)return
 if(e.key==='Tab')hide()
 if(['ArrowDown','ArrowUp'].includes(e.key)){
  if(menu.hidden)suggest()
  if(!options.length)return
  e.preventDefault()
  selected=selected<0?(e.key==='ArrowDown'?0:options.length-1):(selected+(e.key==='ArrowDown'?1:-1)+options.length)%options.length
  options.forEach((_,n)=>$('op'+n).setAttribute('aria-selected',String(n===selected)))
  const el=$('op'+selected);q.setAttribute('aria-activedescendant',el.id);el.scrollIntoView({block:'nearest'})
 }
}
document.addEventListener('keydown',e=>{
 if(modal.open||e.isComposing)return
 if(e.key==='Escape'){hide();choose('');q.blur()}
 if((e.key==='/'&&e.target!==q)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){
  e.preventDefault();q.focus({preventScroll:true});q.select();suggest()
 }
})
function pin(){dock.classList.toggle('pin',anchor.getBoundingClientRect().top<9)}
addEventListener('scroll',pin,{passive:true});addEventListener('resize',pin)
function home(){choose('');scrollTo(0,0)}
function reset(){page=0;render()}
function choose(c){hide();letter=c;q.value='';reverse=false;reset()}
function render(){
 $('hint').hidden=!!q.value
 $('clear').hidden=!q.value
 $('letters').innerHTML=['',...'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ'].map(c=>'<button '+(c&&!terms.some(t=>t.section===c)?'disabled':'')+' class="'+(letter===c?'active':'')+'" onclick="choose(this.value)" value="'+c+'">'+(c||'Tümü')+'</button>').join('')
 const query=q.value.trim()
 const found=query?findTerms(query):{items:terms.filter(t=>!letter||letter===t.section),near:false}
 results=found.items;near=found.near
 document.querySelector('.cols').hidden=!results.length
 if(!query){
  const key=t=>t.de.replace(/^(?:(?:der|die|das|eine[nmrs]?|jdn\.|jdm\.|etw\.|sich) )+/i,'')
  results.sort((a,b)=>(a.section.length-b.section.length)||a.section.localeCompare(b.section,'de')||key(a).localeCompare(key(b),'de'))
 }
 if(reverse)results.reverse()
 $('sort').innerHTML=icon('sort')+(reverse?'Z–A':'A–Z')
 $('heading').textContent=near?'Bunu mu demek istediniz?':query?'Arama sonuçları':letter?letter+' harfi':'Tüm terimler'
 $('count').textContent=results.length+' terim'
 $('random').disabled=!results.length
 const total=Math.ceil(results.length/size);page=Math.max(0,Math.min(page,total-1))
 $('list').innerHTML=results.slice(page*size,(page+1)*size).map(({id:i,de,tr})=>'<div class="row" onclick="detail('+i+')"><div class="term"><button lang="de">'+formatTerm(de)+'</button>'+sound(i)+'</div><div class="tr">'+highlight(tr||'Kaynakta karşılığı yok')+'</div>'+icon('more').replace('<svg','<svg class="more"')+'</div>').join('')||'<div class="empty">Eşleşen terim bulunamadı.<p><button class="secondary" onclick="home()">Tüm terimleri göster</button></p></div>'
 $('pages').innerHTML=total<2?'':Array.from({length:total},(_,i)=>Math.abs(i-page)<3||!i||i===total-1?'<button class="'+(i===page?'active':'')+'" onclick="page='+i+';render();$(\'letters\').scrollIntoView()">'+(i+1)+'</button>':Math.abs(i-page)===3?'…':'').join('')
}
function formatTerm(de){
 const rest=base(de)
 return (rest!==de?'<i>'+highlight(de.slice(0,3))+'</i> ':'')+highlight(rest)
}
function show(html){
 hide();stopAudio()
 $('inside').innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
const urlFor=t=>(location.protocol==='file:'?'https://rechtssprache.kadir-g-rl-a-8877.chatgpt.site/':location.origin+location.pathname.replace(/sozluk\.html$/,''))+'#wort/'+t.slug
async function copyText(i,kind){
 const t=terms[i],value={de:t.de,tr:t.tr,both:t.de+' — '+t.tr,url:urlFor(t)}[kind]
 try{await navigator.clipboard.writeText(value)}
 catch{
  const box=document.createElement('textarea')
  box.value=value;modal.append(box);box.focus();box.select()
  if(!document.execCommand('copy'))return notify('Seçili metni elle kopyalayabilirsin.')
  box.remove()
 }
 notify(kind==='url'?'Bağlantı kopyalandı':'Metin kopyalandı')
}
function detail(i){
 const t=terms[i]
 if(location.hash!=='#wort/'+t.slug)history.replaceState(null,'','#wort/'+t.slug)
 const copy=(k,label)=>'<button onclick="copyText('+i+',\''+k+'\')">'+label+'</button>'
 show('<div class="meta">Deutsch</div><h3 lang="de" id="title">'+formatTerm(t.de)+'</h3>'+
 '<div class="audio">'+sound(i)+'<button onclick="speak('+i+',1)">Normal</button><button onclick="speak('+i+',.65)">Yavaş</button><button onclick="stopAudio()">Durdur</button></div>'+
 '<div class="meta">Türkçe</div><p class="meaning">'+highlight(t.tr||'PDF’de Türkçe karşılık verilmemiş.')+'</p>'+
 (t.note?'<div class="meta">Kaynak notu</div><p>'+highlight(t.note)+'</p>':'')+
 '<div class="source">Hukuk Almancası Sözlüğü · s. '+t.page+'</div>'+
 '<div class="tools"><span>Kopyala</span>'+copy('de','Almanca')+(t.tr?copy('tr','Türkçe')+copy('both','İkisi'):'')+copy('url','Bağlantı')+'</div>')
}
function route(){
 const t=terms.find(t=>location.hash==='#wort/'+t.slug)
 if(t)detail(t.id);else modal.close()
}
window.addEventListener('hashchange',route)
modal.onclose=()=>{
 stopAudio()
 if(location.hash.startsWith('#wort/'))history.replaceState(null,'',location.href.split('#')[0])
 hide()
}
modal.onclick=e=>{if(e.target===modal)modal.close()}
$('random').onclick=()=>{if(results.length)detail(results[Math.floor(Math.random()*results.length)].id)}
$('sort').onclick=()=>{hide();reverse=!reverse;reset()}
$('clear').onclick=()=>{choose('');q.focus()}
q.form.onsubmit=e=>{
 e.preventDefault()
 const t=options[selected]||results[0]
 if(q.value.trim()&&t)detail(t.id)
 else{hide();q.blur();$('letters').scrollIntoView()}
}
function about(){
 show('<div class="meta">Almanca – Türkçe</div><h3 id="title">Wörterbuch der Rechtssprache</h3><p>Hukuk Almancası Sözlüğü</p><p><b>Senanur Keskin</b><br>Türk-Alman Üniversitesi<br><i>Türkisch-Deutsche Universität</i></p>Terimler ve açıklamalar kaynak metindeki biçimleriyle aktarılmıştır. Harfler PDF’deki bölümlere göre düzenlendi. Son altı kalıp “Rechtliche Redemittel” bölümünden.<p class="source">Kaynak notu · s. 4</p>'+malik+'<div class="tools"><button onclick="keys()">Kısayollar</button><button onclick="offline()">Çevrim dışı kullanım</button></div>')
}
function keys(){
 show('<h3 id="title">Klavye kısayolları</h3><p>/ veya Ctrl + K · Aramaya git</p><p>↑ ↓ · Önerilerde gezin</p><p>Enter · Seçili öneriyi veya ilk sonucu aç</p><p>Esc · Pencereyi kapat veya aramayı temizle</p>')
}
render();pin();route()
const localFile=location.protocol==='file:'||location.pathname.endsWith('/sozluk.html')
function offline(){
 show('<h3 id="title">Çevrim dışı kullanım</h3>'+(localFile?'<p>Bu dosya internet olmadan da açılır.</p>':
 '<p>İnternetsiz arama için sözlüğü indir ve dosyayı tarayıcında aç. Kopya, bu cihazda oturum açmadan okunabilir.</p><a class="download" href="sozluk.html" download="Sozluk.html">Tek dosyalık sözlüğü indir</a><p>Destekleyen tarayıcılarda sözlüğü ana ekrana ekleyip aşağıdan çevrim dışı erişimi de etkinleştirebilirsin. Yalnızca kendi cihazında kullan.</p><div class="actions"><button onclick="enableCopy(this)">Bu cihazda etkinleştir</button><button onclick="removeCopy()">Kopyayı kaldır</button></div><p id="state" role="status"></p><small>İndirilen dosyayı ayrıca silmen gerekir.</small>')+'<p class="source">Seslendirme için cihazda Almanca ses yüklü olması gerekebilir.</p>')
 if(!localFile&&window.caches)caches.has('recht-v3').then(v=>{if(v&&$('state'))$('state').textContent='Çevrim dışı kopya hazır.'}).catch(()=>{})
}
async function enableCopy(b){
 const state=$('state');b.disabled=true;b.nextElementSibling.disabled=true;state.textContent='Kaydediliyor…'
 try{
  const res=await fetch('./sozluk.html',{cache:'no-store',redirect:'error'})
  if(!res.ok||!(await res.clone().text()).includes('const malik='))throw Error()
  await navigator.serviceWorker.register('./sw.js')
  await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,9000))])
  const cache=await caches.open('recht-v3')
  await cache.put('./sozluk.html',res)
  state.textContent='Çevrim dışı kopya hazır.'
 }catch{state.textContent='Bu tarayıcıda otomatik kayıt yapılamadı. Yukarıdaki tek dosyalık sürümü indirebilirsin.'}
 finally{b.disabled=false;b.nextElementSibling.disabled=false}
}
async function removeCopy(){
 const state=$('state')
 try{
  const reg=await navigator.serviceWorker.getRegistration('./')
  if(reg?.active?.scriptURL.endsWith('/sw.js'))await reg.unregister()
  await caches.delete('recht-v3')
  state.textContent='Tarayıcıdaki çevrim dışı kopya kaldırıldı.'
 }catch{state.textContent='Tarayıcı ayarlarından bu sitenin verilerini temizleyebilirsin.'}
}
