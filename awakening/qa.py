import subprocess,json,hashlib,pathlib
from PIL import Image,ImageDraw
p='Awakening.mp4'
def run(*a):return subprocess.check_output(a)
j=json.loads(run('ffprobe','-v','error','-count_frames','-show_streams','-show_format','-of','json',p));v=next(s for s in j['streams'] if s['codec_type']=='video');a=next(s for s in j['streams'] if s['codec_type']=='audio')
assert (v['width'],v['height'],v['r_frame_rate'],v['nb_read_frames'])==(1920,1080,'30/1','300'),v
assert abs(float(j['format']['duration'])-10)<.06
subprocess.run(['ffmpeg','-v','error','-xerror','-i',p,'-f','null','-'],check=True)
raw=run('ffmpeg','-v','error','-i',p,'-an','-vf','scale=240:135','-pix_fmt','rgb24','-f','rawvideo','-');n=240*135*3
assert len(raw)==n*300
frames=[raw[i:i+n] for i in range(0,len(raw),n)];unique=len(set(hashlib.sha256(f).digest() for f in frames))
assert unique==300,unique
o=Image.new('RGB',(960,858));draw=ImageDraw.Draw(o)
for k,i in enumerate([15,90,135,180,215,285]):
 im=Image.frombytes('RGB',(240,135),frames[i]).resize((480,270));x=k%2*480;y=k//2*286;o.paste(im,(x,y));draw.text((x+10,y+271),f'{i/30:.2f} sec',fill='white')
o.save('contact.jpg',quality=90)
report={'resolution':[v['width'],v['height']],'fps':v['r_frame_rate'],'video_frames':int(v['nb_read_frames']),'unique_sampled_pixel_hashes':unique,'duration':j['format']['duration'],'video_codec':v['codec_name'],'audio_codec':a['codec_name'],'audio_sample_rate':a['sample_rate'],'full_decode':'PASS','bytes':pathlib.Path(p).stat().st_size,'sha256':hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()}
pathlib.Path('qa.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
