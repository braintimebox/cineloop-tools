import urllib.request,json,pathlib,hashlib,time,urllib.parse
from PIL import Image
root=pathlib.Path('assets');root.mkdir(exist_ok=True)
t=time.monotonic(); manifest=[]
def download(url,p,maxsize=35_000_000):
    req=urllib.request.Request(url,headers={'User-Agent':'CineloopTools/0.2 (braintimebox/cineloop-tools)'})
    with urllib.request.urlopen(req,timeout=45) as r: b=r.read(maxsize+1)
    assert len(b)<=maxsize, url
    p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b)
    manifest.append(dict(url=url,path=str(p),bytes=len(b),sha256=hashlib.sha256(b).hexdigest()))
    return b
base='https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/SciFiHelmet/glTF/'
d=json.loads(download(base+'SciFiHelmet.gltf',root/'helmet/SciFiHelmet.gltf'))
for x in d['buffers']+d['images']:
    uri=x['uri'];assert '/' not in uri and '..' not in uri
    p=root/'helmet'/uri;download(base+uri,p)
    if p.suffix=='.png':
        im=Image.open(p);im.thumbnail((2048,2048));im.save(p)
# Actual Poly Haven PBR material with API URL selection.
api='https://api.polyhaven.com/files/metal_plate_02'
j=json.loads(download(api,root/'metal_manifest.json',4_000_000))
def walk(v):
    if isinstance(v,dict):
        if 'url' in v and 'size' in v: yield v
        for e in v.values(): yield from walk(e)
for typ in ['diff','nor_gl','rough']:
    key={'diff':'Diffuse','nor_gl':'nor_gl','rough':'Rough'}[typ];assert key in j, (key,j.keys())
    opts=[x for x in walk(j[key]['1k']) if x['url'].endswith(('.jpg','.png'))]
    x=min(opts,key=lambda x:x['size'])
    p=root/(typ+'.jpg');download(x['url'],p)
    assert p.stat().st_size==x['size']
(root/'CREDITS.txt').write_text('SciFiHelmet: Michael Pavlovic (model), Norbert Nopper (conversion), CC0 1.0; KhronosGroup/glTF-Sample-Assets/Models/SciFiHelmet. Texture resizing only.\nMetal Plate 02: Rob Tuytel, Poly Haven, CC0 1.0, https://polyhaven.com/a/metal_plate_02.\nOther geometry, layout, animation and sound: original Cineloop test.\n')
(root/'download_report.json').write_text(json.dumps({'downloads':manifest,'seconds':round(time.monotonic()-t,2)},indent=2))
print('ASSETS_READY',len(manifest),time.monotonic()-t)
