import subprocess,json,hashlib,pathlib,re,math
from PIL import Image,ImageDraw
p='Last_Signal.mp4'
def run(*a):return subprocess.check_output(a)
j=json.loads(run('ffprobe','-v','error','-count_frames','-show_streams','-show_format','-of','json',p));v=next(s for s in j['streams'] if s['codec_type']=='video');a=next(s for s in j['streams'] if s['codec_type']=='audio')
assert (v['width'],v['height'],v['r_frame_rate'],v['nb_read_frames'])==(1920,1080,'30/1','360'),v
assert abs(float(j['format']['duration'])-12)<.06 and int(a['sample_rate'])==48000 and a['channels']==2
subprocess.run(['ffmpeg','-v','error','-xerror','-i',p,'-f','null','-'],check=True)
raw=run('ffmpeg','-v','error','-i',p,'-an','-f','framemd5','-');hashes=[s.split(',')[-1].strip() for s in raw.decode().splitlines() if not s.startswith('#')];assert len(hashes)==360 and len(set(hashes))==360
raw=run('ffmpeg','-v','error','-i',p,'-an','-vf','scale=480:270','-pix_fmt','rgb24','-f','rawvideo','-');n=480*270*3
assert len(raw)==n*360
frames=[raw[i:i+n] for i in range(0,len(raw),n)];o=Image.new('RGB',(1440,3*292));draw=ImageDraw.Draw(o)
for k,i in enumerate([12,45,82,108,140,164,203,240,272]):
 im=Image.frombytes('RGB',(480,270),frames[i]);x=k%3*480;y=k//3*292;o.paste(im,(x,y));draw.text((x+10,y+274),f'{i/30:.2f} sec',fill='white')
o.save('Last_Signal_contact.jpg',quality=92)
vol=subprocess.run(['ffmpeg','-hide_banner','-i',p,'-vn','-af','volumedetect','-f','null','-'],stderr=subprocess.PIPE,text=True,check=True).stderr
peak=re.search(r'max_volume: ([\-\d.]+) dB',vol);mean=re.search(r'mean_volume: ([\-\d.]+) dB',vol)
assert peak and mean and -50<float(mean.group(1))<0 and float(peak.group(1))<=0
report={'resolution':[v['width'],v['height']],'fps':v['r_frame_rate'],'video_frames':int(v['nb_read_frames']),'unique_full_frame_hashes':len(set(hashes)),'duration':j['format']['duration'],'video_codec':v['codec_name'],'audio_codec':a['codec_name'],'audio_sample_rate':a['sample_rate'],'audio_channels':a['channels'],'audio_peak_dbfs':float(peak.group(1)),'audio_mean_dbfs':float(mean.group(1)),'full_decode':'PASS','bytes':pathlib.Path(p).stat().st_size,'sha256':hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()}
pathlib.Path('qa.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
