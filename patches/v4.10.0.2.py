"""v4.10.0.2: focus kept when Tab leaves a Play field; Play number fields keep to their limits; Hex and Sense Passions
grant their Ability; eight Ability page references corrected. See patches/v4.10.0.2/docs/CHANGES-v4.10.0.2.txt."""
import pathlib, shutil
ROOT = pathlib.Path(__file__).resolve().parents[1]
mod = ROOT / 'patches' / 'v4.10.0.2'
P = ROOT / 'src' / 'index.html'
h = P.read_text(encoding='utf-8')

def rep(old, new, count=1):
    global h
    n = h.count(old)
    if n != count: raise SystemExit(f'expected {count} of {old[:70]!r}, found {n}')
    h = h.replace(old, new)

if 'id="v4.10.0.2"' in h: raise SystemExit('v4.10.0.2 already applied')
if 'id="v4.10.0.1"' not in h: raise SystemExit('apply v4.10.0.1 first')
OLD_V, V, B = '4.10.0.1', '4.10.0.2', '2026-11-21'
rep(f'const APP_VERSION="{OLD_V}",APP_BUILD="2026-11-14"', f'const APP_VERSION="{V}",APP_BUILD="{B}"')
rep(f'<span class="ver" title="Build 2026-11-14">v{OLD_V}</span>', f'<span class="ver" title="Build {B}">v{V}</span>')

# --- focus: one helper (window.amFocusKeep, in the new script) replaces 4.10.0.1's two copies
i = h.index('  /* the text or number field the player is typing in, inside host */\n  function typing(host) {')
j = h.index('  function set(id, html) {\n', i)
if h.count('  /* the text or number field the player is typing in, inside host */\n') != 1: raise SystemExit('typing() layout changed')
h = h[:i] + h[j:]
rep('    var act = typing(host);\n    try { TPL.innerHTML = html; morph(host, TPL.content, DEPTH); act && !act.isConnected && putBack(host, act); }\n',
    '    var act = window.amFocusKeep ? amFocusKeep.take(host) : null;\n'
    '    try { TPL.innerHTML = html; morph(host, TPL.content, DEPTH); act && amFocusKeep.give(host, act); }\n')
keep = (ROOT / 'patches' / 'v4.10.0.1' / 'keep.js').read_text(encoding='utf-8')
rep(keep, '/* 4.10.0.1 Build field keeping: moved to the shared helper in the v4.10.0.2 script */')
# Play change listener: redraw after focus has moved, when the change came from leaving the field
rep('"fat"===t.dataset.pk&&(a.fat=num(t.value)),renderPlay()));t.value&&',
    '"fat"===t.dataset.pk&&(a.fat=num(t.value)),document.activeElement!==t&&window.amPlayAfterBlur?amPlayAfterBlur():renderPlay()));t.value&&')
# Play number fields keep to their min/max
rep('pset(t.dataset.pk,void 0!==t.dataset.num?""===t.value?0:num(t.value):t.value)',
    'pset(t.dataset.pk,void 0!==t.dataset.num?window.amClampNum?amClampNum(t,0):""===t.value?0:num(t.value):t.value)')
rep('pset(t.dataset.pk,"checkbox"===t.type?t.checked:void 0!==t.dataset.num?num(t.value):t.value)',
    'pset(t.dataset.pk,"checkbox"===t.type?t.checked:void 0!==t.dataset.num?window.amClampNum?amClampNum(t,1):num(t.value):t.value)')

# --- Ability pages: where each Ability's heading is printed in the Definitive Edition
for k, old, new in [('"Animal Handling"', 160, 159), ('"Animal Ken"', 160, 159), ('"Area Lore"', 160, 159),
                    ('"Enchanting Music"', 162, 164), ('"Faerie Lore"', 164, 165), ('"Magic Theory"', 160, 168),
                    ('Medicine', 163, 168), ('"Organization Lore"', 164, 169)]:
    rep(f'{k}:{old},', f'{k}:{new},')
rep('["Hex","Supernatural","RM",85]', '["Hex","Supernatural","ArM5",165]')
rep('["Sense Passions","Supernatural","RoP:I",94]', '["Sense Passions","Supernatural","ArM5",171]')
# --- Hex (p. 85) and Sense Passions (p. 107) give their Ability at 1
rep(' ["Strong Faerie Blood", "Second Sight"]\n',
    ' ["Strong Faerie Blood", "Second Sight"],\n'
    ' /* "This gives her the Supernatural Ability … at 1": Hex p. 85, Sense Passions p. 107 */\n'
    ' ["Hex", "Hex"], ["Sense Passions", "Sense Passions"]\n')

js = (mod / 'focus.js').read_text(encoding='utf-8') + '\n' + (mod / 'changelog.js').read_text(encoding='utf-8')
h = h.rstrip('\n') + '\n<script id="v4.10.0.2">!function(){\n"use strict";\n' + js + '\n}();</script>\n'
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
