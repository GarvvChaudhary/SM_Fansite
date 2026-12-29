"""Packs the CSS and scripts into index.html, so the live page arrives in one request and can't half-load."""
import pathlib, re, shutil, sys

root, out = pathlib.Path(__file__).parent.parent, pathlib.Path(sys.argv[1])
read = lambda name: (root / name).read_text(encoding='utf8')
html = read('index.html')
names = re.findall(r'<link rel="preload" as="script" href="(\w+\.js)\?v=\d+">\n', html)
code = {n: read(n) for n in names}
assert names and not any('</script' in c for c in code.values())

def swap(pattern, new):
    global html
    html, n = re.subn(pattern, lambda m: new, html, flags=re.S)
    assert n, pattern

swap(r'<link rel="preload" as="script"[^>]*>\n', '')
swap(r'<link rel="stylesheet" href="style\.css[^\n]*\n', f'<style>\n{read("style.css")}</style>\n')
swap(r'<script>\n// Loads the site.*?</script>', '\n'.join(f'<script>\n{code[n]}</script>' for n in names))
out.mkdir(parents=True, exist_ok=True)
(out / 'index.html').write_text(html, encoding='utf8', newline='\n')
shutil.copytree(root / 'assets', out / 'assets', dirs_exist_ok=True)
