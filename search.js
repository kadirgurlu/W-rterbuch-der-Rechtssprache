const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i').replaceAll('ß','ss')
const german=s=>fold(s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue'))
const base=s=>s.replace(/^(der|die|das) /i,'')
const clean=s=>s.replace(/[^a-z0-9]+/g,' ').trim()
const used=new Set()
terms.forEach((t,i)=>{
 t.id=i
 t.slug=clean(german(base(t.de))).replaceAll(' ','-')
 if(used.has(t.slug))t.slug+='-'+(i+1)
 used.add(t.slug)
 t.fields=[...new Set([base(t.de),t.de,t.tr,...t.tr.split(/[,/]/)].filter(Boolean).flatMap(s=>[clean(fold(s)),clean(german(s))]))]
 t.text=t.fields.join(' ')+' '+clean(fold(t.note))+' '+clean(german(t.note))
 t.words=[...new Set(t.fields.join(' ').split(' '))]
})
function distance(a,b){
 let prev=Array.from({length:b.length+1},(_,i)=>i),prev2
 for(let i=1;i<=a.length;i++){
  const row=[i]
  for(let j=1;j<=b.length;j++){
   row[j]=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+Number(a[i-1]!==b[j-1]))
   if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])row[j]=Math.min(row[j],prev2[j-2]+1)
  }
  prev2=prev;prev=row
 }
 return prev[b.length]
}
function findTerms(input){
 const q=clean(fold(input)), tokens=q.split(' ')
 if(!q)return {items:[],near:false}
 const hits=[],near=[]
 for(const t of terms){
  if(tokens.every(w=>t.text.includes(w))){
   const score=Math.min(...t.fields.map(f=>f===q?0:f.startsWith(q)?1:f.includes(' '+q)?2:f.includes(q)?3:4))
   hits.push({t,score})
  }
 }
 if(!hits.length&&q.length<120)for(const t of terms){
  let score=0
  for(const w of tokens){
   if(t.words.includes(w))continue
   let limit=w.length>=8?2:w.length>=4?1:0
   const d=Math.min(Infinity,...t.words.filter(x=>Math.abs(x.length-w.length)<=limit).map(x=>distance(x,w)))
   if(d>limit){score=Infinity;break}
   score+=d
  }
  if(score<=3)near.push({t,score})
 }
 const sorted=(hits.length?hits:near).sort((a,b)=>a.score-b.score||a.t.de.length-b.t.de.length).map(x=>x.t)
 return {items:hits.length?sorted:sorted.slice(0,5),near:!hits.length&&!!near.length}
}
function highlight(text){
 if(!q.value.trim())return text
 const tokens=clean(fold(q.value)).split(' ').filter(Boolean),marks=[]
 for(const fn of [fold,german]){
  let value='',index=[]
  for(let i=0;i<text.length;i++){
   const s=fn(text[i]);value+=s
   for(let c of s)index.push(i)
  }
  for(const w of tokens){
   let p=value.indexOf(w)
   while(p>=0){for(let k=p;k<p+w.length;k++)marks[index[k]]=true;p=value.indexOf(w,p+w.length)}
  }
 }
 return text.split('').map((c,i)=>(marks[i]&&!marks[i-1]?'<mark>':'')+c+(marks[i]&&!marks[i+1]?'</mark>':'')).join('')
}
