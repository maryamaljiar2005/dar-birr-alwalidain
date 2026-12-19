#!/usr/bin/env python3
"""Build index.html from src/: the head (styles), the body, and the scripts 01..05 in one block."""
import pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
src = root / 'src'
js = '\n'.join((src / 'js' / f).read_text(encoding='utf-8').rstrip() for f in sorted(p.name for p in (src / 'js').glob('*.js')))
body = (src / 'page-body.html').read_text(encoding='utf-8')
assert body.count('<!--APP-->') == 1
html = (src / 'page-head.html').read_text(encoding='utf-8').rstrip() + '\n' + body.replace('<!--APP-->', '<script>\n// skipped while the offline copy is opening a newer version of itself (tools/update-loader.js)\nif (!window.DAR_SWAP || window.DAR_SWAPPED) {\n' + js + '\n}\n</script>')
out = root / (sys.argv[1] if len(sys.argv) > 1 else 'index.html')
out.write_text(html, encoding='utf-8')
print(out, len(html.encode()), 'bytes')
