"""Measure decoded music with FFmpeg EBU R128. Run from repository root."""
import json, subprocess, re, sys
from pathlib import Path
root=Path('dist/music')
meta={s['id']:s for s in json.loads((root/'sources.json').read_text())['tracks']}
files=sorted((root/sys.argv[1]).glob('*.mp3'))
print('| Pista | BPM | Instrumentos declarados | LUFS | dBTP | LRA |')
print('|---|---|---|---|---|---|')
for path in files:
    proc=subprocess.run(['ffmpeg','-nostats','-i',path,'-af','ebur128=peak=true:framelog=verbose','-f','null','-'],capture_output=True,check=True,text=True)
    info=proc.stderr.split('Summary:')[-1]
    vals=[re.search(k+r':\s+([-\d.]+)',info)[1] for k in ['I','Peak','LRA']]
    row=meta.get(path.stem,{}) if path.parent==root else {}
    print('|',' | '.join([path.stem,str(row.get('bpm','—')),', '.join(row.get('instruments',[])) or 'Ver MIDI',*vals]),'|',flush=True)
