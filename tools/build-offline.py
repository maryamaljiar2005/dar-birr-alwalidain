"""Build the single-file offline copy (computer and phone apps): logo, fonts and drawings embedded, no internet needed.

python3 tools/build-offline.py [fonts.css] [out.html] [--build N] [--update-url URL] [--pwa]

--build: the version number of this copy (default: now, as YYYYMMDDHHMM).
--update-url: the public folder that holds version.json and the newest copy. The app checks it and updates itself.
Without it, the URL in tools/update-url.txt is used; with neither, the copy does not check for updates.
--pwa: the iPhone copy, served from GitHub Pages (docs/) and added to the home screen. Its service worker (tools/pwa/sw.js)
keeps it offline and brings new versions, so it has no update URL of its own.
"""
import base64, datetime, re, sys, pathlib, json
root = pathlib.Path(__file__).resolve().parent.parent
args, opts = [], {}
it = iter(sys.argv[1:])
for a in it:
    if a == '--pwa': opts['pwa'] = True
    elif a.startswith('--'): opts[a[2:]] = next(it)
    else: args.append(a)
fonts_css = pathlib.Path(args[0]).read_text(encoding='utf-8') if args else ''
build = int(opts.get('build') or datetime.datetime.now().strftime('%Y%m%d%H%M'))
uf = root / 'tools' / 'update-url.txt'
update_url = opts.get('update-url', uf.read_text(encoding='utf-8').strip() if uf.exists() else '')
if opts.get('pwa'): update_url = ''
if update_url and not update_url.endswith('/'): update_url += '/'

s = (root / 'index.html').read_text(encoding='utf-8')
logo = 'data:image/jpeg;base64,' + base64.b64encode((root / 'logo.jpg').read_bytes()).decode()
assert s.count('src="logo.jpg"') == 1
s = s.replace('src="logo.jpg"', 'src="' + logo + '"')
links = re.findall(r'<link [^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?', s)
assert len(links) == 3, links
for l in links: s = s.replace(l, '')
if fonts_css: s = s.replace('<style>', '<style>\n' + fonts_css + '\n', 1)
assert s.count('<meta charset="utf-8">') == 1
fav = 'data:image/png;base64,' + base64.b64encode((root / 'tools' / 'favicon-64.png').read_bytes()).decode()
loader = (root / 'tools' / 'update-loader.js').read_text(encoding='utf-8').strip()
head = ('<meta charset="utf-8">\n<script>window.DAR_LOCAL = true; window.DAR_BUILD = %d; window.DAR_UPDATE_URL = %s;%s</script>\n<script>%s</script>\n<link rel="icon" href="%s">'
        % (build, json.dumps(update_url), ' window.DAR_PWA = true;' if opts.get('pwa') else '', loader, fav))
if opts.get('pwa'):
    head += ('\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">'
             '\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">'
             '\n<meta name="apple-mobile-web-app-title" content="دار بر الوالدين">\n<meta name="apple-mobile-web-app-status-bar-style" content="default">')
s = s.replace('<meta charset="utf-8">', head, 1)
# the identity drawings (brand/) go inside the file itself so it works without internet
MIME = {'.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg'}
def embed(m):
    f = root / m.group(1)
    return 'url(data:' + MIME[f.suffix] + ';base64,' + base64.b64encode(f.read_bytes()).decode() + ')'
s, n = re.subn(r'url\((brand/[^)]+)\)', embed, s)
s, n2 = re.subn(r'src="(brand/[^"]+)"', lambda m: 'src="' + embed(m)[4:-1] + '"', s)
assert n > 0 and 'brand/' not in s, 'brand assets left unembedded'
out = pathlib.Path(args[1]) if len(args) > 1 else root / 'dist' / 'Dar-Birr-Alwalidain.html'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(s, encoding='utf-8')
print(out, out.stat().st_size, 'build', build, 'updates from', update_url or '(none)')
