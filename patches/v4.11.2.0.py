"""v4.11.2.0: Rival Magic audit fixes and Muspelli magic. See patches/v4.11.2.0/docs/CHANGES-v4.11.2.0.txt."""
import pathlib, shutil
ROOT = pathlib.Path(__file__).resolve().parents[1]
mod = ROOT / 'patches' / 'v4.11.2.0'
P = ROOT / 'src' / 'index.html'
h = P.read_text(encoding='utf-8')

def rep(old, new, count=1):
    global h
    n = h.count(old)
    if n != count: raise SystemExit(f'expected {count} of {old[:70]!r}, found {n}')
    h = h.replace(old, new)

if 'id="v4.11.2.0"' in h: raise SystemExit('v4.11.2.0 already applied')
if 'id="v4.11.1.0"' not in h: raise SystemExit('apply v4.11.1.0 first')
OLD_V, V, B = '4.11.1.0', '4.11.2.0', '2026-12-10'
rep(f'const APP_VERSION="{OLD_V}",APP_BUILD="2026-12-10"', f'const APP_VERSION="{V}",APP_BUILD="{B}"')
rep(f'<span class="ver" title="Build 2026-12-10">v{OLD_V}</span>', f'<span class="ver" title="Build {B}">v{V}</span>')

# audit fix 1: a rite fails "if the casting total is not higher than the rite's level" (RM p. 25); incantations succeed at equal
rep('const L=N(s.lvl),ok=r>=L,', 'const L=N(s.lvl),ok=s.rite?r>L:r>=L,')
# audit fix 2: Magic Aura Temple; amz.mat survives the Amazon module's clean-up (see fixes.js)
rep('over:clamp(Math.round(N(a.over)),0,999),succ:clamp(Math.round(N(a.succ)),0,999)};',
    'over:clamp(Math.round(N(a.over)),0,999),succ:clamp(Math.round(N(a.succ)),0,999),mat:!0===a.mat};')
# audit fix 3: "New Flaw: Horrifying Appearance — Three Heads", Major, Supernatural (RM p. 83)
rep('["Appearance — Three Heads","V","Ma","Supernatural",83,"RM"]', '["Horrifying Appearance — Three Heads","F","Ma","Supernatural",83,"RM"]')

# Build › Hedge Magic: Known Effects is kept for a Muspelli (its tradition Virtue, RM p. 83)
rep('const HEDGE_VIRT=["Amazon Sorceress",', 'const HEDGE_VIRT=["Amazon Sorceress","Muspelli",')

# the etin-mod removes all General Flaws (RM p. 83): has() and count() consult a hook the Muspelli module sets
rep('const has=(e,a)=>e.vf.some((e=>e.n===a)),count=(e,a)=>e.vf.filter((e=>e.n===a)).length;',
    'var VF_OFF=null;const has=(e,a)=>e.vf.some((t=>t.n===a&&!(VF_OFF&&VF_OFF(e,t)))),count=(e,a)=>e.vf.filter((t=>t.n===a&&!(VF_OFF&&VF_OFF(e,t)))).length;')

js = ('!function(){\n"use strict";\n' + (mod / 'fixes.js').read_text(encoding='utf-8') + '\n' + (mod / 'muspelli.js').read_text(encoding='utf-8')
      + '\n' + (mod / 'changelog.js').read_text(encoding='utf-8') + '\n}();')
if '</script' in js.lower(): raise SystemExit('module contains a closing tag')
h = h.rstrip('\n') + '\n<script id="v4.11.2.0">' + js + '</script>\n'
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
