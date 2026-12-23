#!/usr/bin/env python3
"""Local approval ledger. Agent must obtain real user approval before recording it."""
import argparse,hashlib,json,sys,datetime,os,tempfile
from pathlib import Path
p=argparse.ArgumentParser(); p.add_argument('action',choices=['register','approve','verify','invalidate']); p.add_argument('manifest',type=Path); p.add_argument('--preview',type=Path); p.add_argument('--evidence',required=False,help='Explicit user approval text, only for approve'); a=p.parse_args()
def sha(path):
    h=hashlib.sha256()
    with Path(path).open('rb') as f:
        for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
    return h.hexdigest()
def fingerprint(m):
    payload={k:m.get(k) for k in ['revision','inputs','format','style','shot_plan','assets_registry','transcript','approval_inputs']}
    payload['file_hashes']={str(p):sha(Path(p) if Path(p).is_absolute() else a.manifest.resolve().parent/Path(p)) for p in (m.get('approval_inputs') or [])}
    return hashlib.sha256(json.dumps(payload,sort_keys=True).encode()).hexdigest()
def save(m):
    fd,tmp=tempfile.mkstemp(dir=a.manifest.resolve().parent,prefix='.manifest-')
    try:
        with os.fdopen(fd,'w') as f:json.dump(m,f,indent=2);f.write('\n')
        os.replace(tmp,a.manifest)
    finally:
        if os.path.exists(tmp):os.unlink(tmp)
def verify_preview(m):
    q=m.get('preview') or {}; path=q.get('path')
    if not path or sha(path)!=q.get('sha256') or fingerprint(m)!=q.get('project_fingerprint'):raise ValueError('Preview or recorded project decisions changed; register a fresh preview')
    return q
try:
    m=json.loads(a.manifest.read_text())
    if a.action=='register':
        if not a.preview or not a.preview.is_file() or not a.preview.stat().st_size:raise ValueError('Existing nonempty preview file required; run media and visual checks first')
        m['preview']={'path':str(a.preview.resolve()),'sha256':sha(a.preview),'project_fingerprint':fingerprint(m)};m['approval']=None;m['stage']='preview_ready';save(m)
    elif a.action=='approve':
        if m.get('stage')!='preview_ready' or not (a.evidence or '').strip():raise ValueError('Preview-ready status and actual explicit approval evidence required')
        q=verify_preview(m);m['approval']={'sha256':q['sha256'],'project_fingerprint':q['project_fingerprint'],'evidence':a.evidence,'recorded_at':datetime.datetime.now(datetime.timezone.utc).isoformat()};m['stage']='approved';save(m)
    elif a.action=='verify':
        q=verify_preview(m); r=m.get('approval') or {}
        if m.get('stage') not in ['approved','rendering','final_ready'] or any(r.get(k)!=q.get(k) for k in ['sha256','project_fingerprint']):raise ValueError('No valid approval for this preview')
    else:
        m['revision']=int(m.get('revision',0))+1;m['approval']=None;m['preview']=None;m['stage']='planning';save(m)
    print(json.dumps({'ok':True,'action':a.action,'stage':m['stage']}))
except (ValueError,OSError,KeyError,TypeError) as e:
    print(json.dumps({'ok':False,'error':str(e)}));sys.exit(1)
