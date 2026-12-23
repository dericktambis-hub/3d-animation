#!/usr/bin/env python3
"""Read-only local executable inventory. No network or installation."""
import json, shutil, subprocess
commands = {'python3':['--version'],'node':['--version'],'npm':['--version'],'npx':['--version'],'git':['--version'],'ffmpeg':['-version'],'ffprobe':['-version'],'blender':['--version'],'hyperframes':['--version']}
result = {}
for name, flags in commands.items():
    path = shutil.which(name)
    entry = {'path':path,'available':bool(path)}
    if path:
        try:
            p = subprocess.run([path,*flags],capture_output=True,text=True,timeout=8)
            entry.update(version=(p.stdout or p.stderr).splitlines()[0] if (p.stdout or p.stderr) else '',exit_code=p.returncode)
        except (OSError,subprocess.TimeoutExpired) as e:
            entry['error']=str(e)
    result[name]=entry
print(json.dumps(result,indent=2))
