import urllib.request,json,pathlib,hashlib,time,struct
root=pathlib.Path('assets');root.mkdir(exist_ok=True)
manifest=[]
def get(url,p,maxsize=40_000_000):
    if p.exists(): b=p.read_bytes()
    else:
        with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'CineloopTools/0.3'}),timeout=60) as r:b=r.read(maxsize+1)
        assert len(b)<=maxsize; p.write_bytes(b)
    manifest.append(dict(url=url,path=str(p),bytes=len(b),sha256=hashlib.sha256(b).hexdigest()))
    return b
b=get('https://tevy.dev/models/astronaut/v1/lod0.glb',root/'astronaut.glb'); assert b[:4]==b'glTF'
j=json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]]);assert j['skins'] and len(j['animations'])>=4
assert 'CC0' in j['asset']['copyright']
j=json.loads(get('https://api.polyhaven.com/files/metal_plate_02',root/'metal_manifest.json'))
def walk(v):
    if isinstance(v,dict):
        if 'url' in v and 'size' in v: yield v
        for e in v.values(): yield from walk(e)
for typ,key in [('diff','Diffuse'),('nor_gl','nor_gl'),('rough','Rough')]:
    x=min((x for x in walk(j[key]['1k']) if x['url'].endswith(('.jpg','.png'))),key=lambda x:x['size'])
    get(x['url'],root/(typ+'.jpg'))
(root/'CREDITS.txt').write_text('Astronaut in Spacesuit: tevy.dev, CC0 1.0, https://tevy.dev/models/astronaut ; pinned v1 GLB includes 4 clips. Film modifies timing and poses.\nMetal Plate 02: Rob Tuytel / Poly Haven, CC0 1.0, https://polyhaven.com/a/metal_plate_02.\nAll additional geometry, procedural planet, animation cues, editing, effects and audio original.\n')
(root/'download_report.json').write_text(json.dumps(manifest,indent=2))
