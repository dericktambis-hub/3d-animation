#!/usr/bin/env python3
"""Probe and decode a local video. Technical checks, not aesthetic judgment."""
import argparse,json,subprocess,sys,math
from pathlib import Path
p=argparse.ArgumentParser(); p.add_argument('path',type=Path); p.add_argument('--width',type=int); p.add_argument('--height',type=int); p.add_argument('--duration',type=float); p.add_argument('--tolerance',type=float,default=.1); p.add_argument('--require-audio',action='store_true'); a=p.parse_args()
errors=[]
try:
    path=str(a.path.resolve(strict=True))
    r=subprocess.run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',path],capture_output=True,text=True,check=True)
    data=json.loads(r.stdout); streams=data.get('streams',[]); v=next((s for s in streams if s.get('codec_type')=='video' and not s.get('disposition',{}).get('attached_pic')),None); audio=next((s for s in streams if s.get('codec_type')=='audio'),None)
    if not v: errors.append('No video stream')
    if a.require_audio and not audio: errors.append('No audio stream')
    if v:
        for key,expected in [('width',a.width),('height',a.height)]:
            if expected is not None and v.get(key)!=expected: errors.append(f'{key} mismatch: {v.get(key)} != {expected}')
    duration=float(data.get('format',{}).get('duration','nan'))
    if not math.isfinite(duration) or duration<=0: errors.append('Missing or invalid duration')
    if a.duration is not None and abs(duration-a.duration)>a.tolerance: errors.append(f'Duration mismatch: {duration} vs {a.duration}')
    if a.require_audio and audio and a.duration is not None:
        ad=float(audio.get('duration','nan'))
        if math.isfinite(ad) and abs(ad-a.duration)>a.tolerance: errors.append(f'Audio duration mismatch: {ad}')
    r=subprocess.run(['ffmpeg','-v','error','-xerror','-i',path,'-map','0:v:0','-map','0:a?','-f','null','-'],capture_output=True,text=True)
    if r.returncode: errors.append('Decode failed: '+r.stderr[-2000:])
    print(json.dumps({'path':path,'passed':not errors,'duration':duration if math.isfinite(duration) else None,'video':v,'audio':audio,'errors':errors},indent=2))
except (OSError,ValueError,subprocess.CalledProcessError) as e:
    errors.append(str(e)); print(json.dumps({'passed':False,'errors':errors},indent=2))
sys.exit(bool(errors))
