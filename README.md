# Wörterbuch der Rechtssprache

Senanur Keskin’in *Hukuk Almancası Sözlüğü* çalışmasındaki 281 maddeyi içeren Almanca–Türkçe sözlük.

Arama, alfabetik dizin, klavye kısayolları, seslendirme ve doğrudan madde bağlantıları içerir. Seslendirme tarayıcıdaki Almanca seslere bağlıdır. İnternetsiz kullanım için `sozluk.html` dosyasını indirip tarayıcıda açabilirsiniz.

## GitHub Pages

Bu klasörün içeriğini deponun köküne yerleştirin. `index.html` dosyası doğrudan ana dizinde olmalıdır. Derleme gerekmez. Settings → Pages → Deploy from a branch bölümünde `main` ve `/ (root)` seçin.

## Geliştirme

Yerel önizleme için bu klasörde `python -m http.server 8000` çalıştırın. Testler için Node.js ile `node tools/test.cjs` komutunu kullanın. Değişikliklerden sonra `python tools/offline.py` ile bağımsız sürümü yeniden üretin.

Yazı tipi lisansları fonts klasöründedir. Sözlüğün kaynak metni için ayrı bir açık lisans belirtilmemiştir.
