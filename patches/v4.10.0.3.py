"""v4.10.0.3: the Free tick box on Virtues and Flaws can be reached again; companions may take The Gift.
See patches/v4.10.0.3/docs/CHANGES-v4.10.0.3.txt."""
import pathlib, shutil
ROOT = pathlib.Path(__file__).resolve().parents[1]
mod = ROOT / 'patches' / 'v4.10.0.3'
P = ROOT / 'src' / 'index.html'
h = P.read_text(encoding='utf-8')

def rep(old, new, count=1):
    global h
    n = h.count(old)
    if n != count: raise SystemExit(f'expected {count} of {old[:70]!r}, found {n}')
    h = h.replace(old, new)

if 'id="v4.10.0.3"' in h: raise SystemExit('v4.10.0.3 already applied')
if 'id="v4.10.0.2"' not in h: raise SystemExit('apply v4.10.0.2 first')
OLD_V, V, B = '4.10.0.2', '4.10.0.3', '2026-12-03'
rep(f'const APP_VERSION="{OLD_V}",APP_BUILD="2026-11-21"', f'const APP_VERSION="{V}",APP_BUILD="{B}"')
rep(f'<span class="ver" title="Build 2026-11-21">v{OLD_V}</span>', f'<span class="ver" title="Build {B}">v{V}</span>')

# --- Free tick box: the hover/focus rule (0,4,0) lost to the hiding rule (0,4,1), so an unticked box never showed.
# Give the showing rule the same :has() so it out-specifies the hiding rule (0,5,1).
rep('.vf-row:is(:hover,:focus-within) .meta .chk{display:inline-flex}',
    '.vf-row:is(:hover,:focus-within) .meta .chk:has(input:not(:checked)){display:inline-flex}')

# --- The Gift: companions may take it (DE p. 45, p. 63); grogs never (p. 63, p. 64); magi have it locked already.
rep('"Hermetic Magus"!==e.n&&"The Gift"!==e.n&&("grog"===st.type',
    '"Hermetic Magus"!==e.n&&("The Gift"!==e.n||"companion"===st.type)&&("grog"===st.type')
rep('"Hermetic Magus"!==t.n&&"The Gift"!==t.n&&("grog"===st.type',
    '"Hermetic Magus"!==t.n&&("The Gift"!==t.n||"companion"===st.type)&&("grog"===st.type')

js = (mod / 'changelog.js').read_text(encoding='utf-8')
h = h.rstrip('\n') + '\n<script id="v4.10.0.3">!function(){\n"use strict";\n' + js + '\n}();</script>\n'
P.write_text(h, encoding='utf-8', newline='\n')

D = ROOT / 'src' / 'docs'; M = mod / 'docs'
shutil.copy(M / f'CHANGES-v{V}.txt', D / f'CHANGES-v{V}.txt')
old = D / f'PLAYER-CHANGELOG-v{OLD_V}.md'
pc = old.read_text(encoding='utf-8'); anchor = f'\n## v{OLD_V} — '
if pc.count(f'through v{OLD_V}') != 2 or pc.count(anchor) != 1: raise SystemExit('player changelog layout changed')
pc = pc.replace(f'through v{OLD_V}', f'through v{V}'); i = pc.index(anchor) + 1
pc = pc[:i] + (M / 'player-section.md').read_text(encoding='utf-8') + pc[i:]
(D / f'PLAYER-CHANGELOG-v{V}.md').write_text(pc, encoding='utf-8', newline='\n'); old.unlink()
print('patched to', V)
