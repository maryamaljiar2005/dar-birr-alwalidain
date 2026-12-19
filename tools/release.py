"""Make a new version of the program and put it where the apps take their updates from.

python3 tools/release.py [--repo PATH] [--ar "ما الجديد"] [--en "What is new"] [--build N]

1. Builds index.html from src/ (the claude.ai page) and the offline copy with fonts, drawings and the update address inside.
2. Writes the offline copy and version.json into the app/ folder of the GitHub repository
   (default: this project itself when it is that repository, otherwise ../dar-birr-alwalidain).
   Once that folder is pushed, every installed computer and phone app finds the new version and updates itself.
3. Writes the iPhone copy into docs/ (served by GitHub Pages; added to the home screen from Safari) with its own version.json.
4. Copies the offline copy to dist/, apps/mobile/www/ (the Android app) and apps-web/apps/ (the download on the claude.ai page).
"""
import datetime, hashlib, json, pathlib, shutil, subprocess, sys
root = pathlib.Path(__file__).resolve().parent.parent
opts, it = {}, iter(sys.argv[1:])
for a in it:
    if not a.startswith('--'): sys.exit('unknown argument: ' + a)
    opts[a[2:]] = next(it)
repo = pathlib.Path(opts.get('repo') or (root if (root / '.git').exists() else root.parent / 'dar-birr-alwalidain')).resolve()
if not (repo / '.git').exists(): sys.exit('not a git repository: %s' % repo)
build = int(opts.get('build') or datetime.datetime.now().strftime('%Y%m%d%H%M'))
NAME = 'dar-birr-alwalidain.html'

old = repo / 'app' / 'version.json'
if old.exists() and json.loads(old.read_text(encoding='utf-8'))['build'] >= build:
    sys.exit('build %d is not newer than the published one (%s)' % (build, old.read_text(encoding='utf-8').strip()))

py = sys.executable
subprocess.run([py, root / 'tools' / 'assemble.py'], check=True)
out = root / 'dist' / 'Dar-Birr-Alwalidain.html'
subprocess.run([py, root / 'tools' / 'build-offline.py', root / 'tools' / 'fonts-inline.css', out, '--build', str(build)], check=True)
data = out.read_bytes()
text = data.decode('utf-8')  # the app hashes the text it downloads, so the file must be plain UTF-8 without a BOM
assert not text.startswith('\ufeff') and 'window.DAR_BUILD = %d;' % build in text and 'window.DAR_UPDATE_URL = "https://' in text

(repo / 'app').mkdir(exist_ok=True)
(repo / 'app' / NAME).write_bytes(data)
info = {'build': build, 'file': NAME, 'sha256': hashlib.sha256(data).hexdigest(), 'size': len(data),
        'notes': {'ar': opts.get('ar', ''), 'en': opts.get('en', '')}}
(repo / 'app' / 'version.json').write_text(json.dumps(info, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

# the iPhone copy: same program and build number, with the home-screen bits; its service worker reads docs/version.json
docs = repo / 'docs'
docs.mkdir(exist_ok=True)
subprocess.run([py, root / 'tools' / 'build-offline.py', root / 'tools' / 'fonts-inline.css', docs / 'index.html', '--build', str(build), '--pwa'], check=True)
for f in (root / 'tools' / 'pwa').iterdir(): shutil.copyfile(f, docs / f.name)
(docs / '.nojekyll').write_text('', encoding='utf-8')
(docs / 'version.json').write_text(json.dumps({'build': build, 'notes': info['notes']}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

for dst in [root / 'apps' / 'mobile' / 'www' / 'index.html', root / 'apps-web' / 'apps' / 'dar-alwalidain-offline.txt']:
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(out, dst)
print('release', build, 'sha256', info['sha256'][:12], '->', repo / 'app')
print('next: commit and push the app/ and docs/ folders of', repo)
