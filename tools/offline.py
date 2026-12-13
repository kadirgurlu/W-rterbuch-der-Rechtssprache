from pathlib import Path
from base64 import b64encode
import re
def uri(file):
 return 'data:'+('font/woff' if file.endswith('woff') else 'image/svg+xml')+';base64,'+b64encode(Path(file).read_bytes()).decode()
html=Path('index.html').read_text().replace('<link rel="manifest" href="app.webmanifest">','').replace('crest180.png','crest.svg').replace('crest.svg',uri('crest.svg'))
css=re.sub(r'url\(([^)]+)\)',lambda m:'url('+uri(m[1])+')',Path('style.css').read_text())
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+Path(m[1]).read_text()+'</script>',html)
html+='\n<!-- '+ '\n'.join(p.read_text() for p in Path('fonts').glob('*.txt')).replace('--','—')+' -->'
Path('sozluk.html').write_text(html)
