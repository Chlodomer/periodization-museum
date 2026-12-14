from pathlib import Path
import base64,json
assets=Path('preview/assets')
def data(file,mime):return f'data:{mime};base64,'+base64.b64encode(file.read_bytes()).decode()
media={f.name:data(f,'image/jpeg' if f.suffix=='.jpg' else 'model/gltf-binary') for f in assets.iterdir() if f.suffix in ('.jpg','.glb')}
script=Path('preview/gallery.js').read_text().replace('</script','<\\/script')
h=Path('preview/index.html').read_text().replace('<script src="gallery.js"></script>','<script>/*'+(assets/'THREE-LICENSE.txt').read_text()+'*/\nwindow.museumAssets='+json.dumps(media)+';\n'+script+'</script>').replace('src="assets/hall.mp3"','src="'+data(assets/'hall.mp3','audio/mpeg')+'"').replace('<link rel="stylesheet" href="museum.css">','<style>'+Path('preview/museum.css').read_text()+'</style>')
Path('Museum Preview.html').write_text(h)
