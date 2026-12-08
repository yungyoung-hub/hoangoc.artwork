# Generates assets/posters/*.jpg and assets/js/media.js (posters, touch data, file lists).
# Re-run after adding files:  python tools/build_media.py
import os, json, subprocess, re, unicodedata, hashlib
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POST = os.path.join(ROOT, 'assets', 'posters')
SKIP = {'assets', 'tools', '.git'}
posters, touches, files = {}, {}, {}
def slug(s):
    s = unicodedata.normalize('NFD', s); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-zA-Z0-9]+', '-', s).strip('-').lower()[:50]
for d in sorted(os.listdir(ROOT)):
    p = os.path.join(ROOT, d)
    if d in SKIP or not os.path.isdir(p): continue
    lst = []
    for dp, _, fs in os.walk(p):
        for f in sorted(fs):
            full = os.path.join(dp, f)
            rel = unicodedata.normalize('NFC', os.path.relpath(full, ROOT).replace(os.sep, '/'))
            low = f.lower()
            if low.endswith('.touch.json'):
                touches[rel[:-len('.touch.json')] + '.mp4'] = json.load(open(full, encoding='utf-8'))
                continue
            if not low.endswith(('.jpg', '.jpeg', '.png', '.webp', '.mp4')): continue
            lst.append(rel)
            if low.endswith('.mp4'):
                name = slug(rel[:-4]) + '-' + hashlib.md5(rel.encode()).hexdigest()[:5] + '.jpg'
                out = os.path.join(POST, name)
                if not os.path.exists(out):
                    dur = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',full],capture_output=True,text=True).stdout or 3)
                    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(min(2.5,dur/2)),'-i',full,'-frames:v','1','-vf','scale=520:-2','-q:v','4',out])
                posters[rel] = 'assets/posters/' + name
    files[unicodedata.normalize('NFC', d)] = lst
js = 'window.MEDIA = ' + json.dumps({'posters': posters, 'touches': touches, 'files': files}, ensure_ascii=False, indent=1) + ';\n'
open(os.path.join(ROOT, 'assets', 'js', 'media.js'), 'w', encoding='utf-8').write(js)
print(len(posters), 'posters,', len(touches), 'touch files')
