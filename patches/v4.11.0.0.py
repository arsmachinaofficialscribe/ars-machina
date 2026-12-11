"""v4.11.0.0: Amazonian sorcery (Rival Magic pp. 17-43). See patches/v4.11.0.0/docs/CHANGES-v4.11.0.0.txt."""
import pathlib, shutil
ROOT = pathlib.Path(__file__).resolve().parents[1]
mod = ROOT / 'patches' / 'v4.11.0.0'
P = ROOT / 'src' / 'index.html'
h = P.read_text(encoding='utf-8')

def rep(old, new, count=1):
    global h
    n = h.count(old)
    if n != count: raise SystemExit(f'expected {count} of {old[:70]!r}, found {n}')
    h = h.replace(old, new)

if 'id="v4.11.0.0"' in h: raise SystemExit('v4.11.0.0 already applied')
if 'id="v4.10.0.3"' not in h: raise SystemExit('apply v4.10.0.3 first')
OLD_V, V, B = '4.10.0.3', '4.11.0.0', '2026-12-03'
rep(f'const APP_VERSION="{OLD_V}",APP_BUILD="2026-12-03"', f'const APP_VERSION="{V}",APP_BUILD="{B}"')
rep(f'<span class="ver" title="Build 2026-12-03">v{OLD_V}</span>', f'<span class="ver" title="Build {B}">v{V}</span>')

# the Amazon Sorceress opens the Hedge Magic section and its rail entry (4.9.7.6 list)
rep('HEDGE_VIRT=["Folk Witch",', 'HEDGE_VIRT=["Amazon Sorceress","Folk Witch",')
rep('Needs a hedge tradition Virtue: Folk Witch, Gruagach, Mathematicus of Bologna, Vitki or an elementalist Virtue (HMRE)',
    'Needs a hedge tradition Virtue: Amazon Sorceress (RM), Folk Witch, Gruagach, Mathematicus of Bologna, Vitki or an elementalist Virtue (HMRE)')

js = '!function(){\n"use strict";\n' + (mod / 'amazon.js').read_text(encoding='utf-8') + '\n' + (mod / 'changelog.js').read_text(encoding='utf-8') + '\n}();'
css = (mod / 'amazon.css').read_text(encoding='utf-8')
if '</script' in js.lower() or '</style' in css.lower(): raise SystemExit('module contains a closing tag')
h = h.rstrip('\n') + '\n<style id="v4.11.0.0-css">' + css + '</style>\n<script id="v4.11.0.0">' + js + '</script>\n'
P.write_text(h, encoding='utf-8', newline='\n')

D = ROOT / 'src' / 'docs'; M = mod / 'docs'
shutil.copy(M / f'CHANGES-v{V}.txt', D / f'CHANGES-v{V}.txt')
shutil.copy(M / f'SOURCE-VERIFICATION-v{V}.txt', D / f'SOURCE-VERIFICATION-v{V}.txt')
old = D / f'PLAYER-CHANGELOG-v{OLD_V}.md'
pc = old.read_text(encoding='utf-8'); anchor = f'\n## v{OLD_V} — '
if pc.count(f'through v{OLD_V}') != 2 or pc.count(anchor) != 1: raise SystemExit('player changelog layout changed')
pc = pc.replace(f'through v{OLD_V}', f'through v{V}'); i = pc.index(anchor) + 1
pc = pc[:i] + (M / 'player-section.md').read_text(encoding='utf-8') + pc[i:]
(D / f'PLAYER-CHANGELOG-v{V}.md').write_text(pc, encoding='utf-8', newline='\n'); old.unlink()
print('patched to', V)
