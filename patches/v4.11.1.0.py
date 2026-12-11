"""v4.11.1.0: Rival Magic corrections, Muspelli Virtues, scepter settings. See patches/v4.11.1.0/docs/CHANGES-v4.11.1.0.txt."""
import pathlib, shutil
ROOT = pathlib.Path(__file__).resolve().parents[1]
mod = ROOT / 'patches' / 'v4.11.1.0'
P = ROOT / 'src' / 'index.html'
h = P.read_text(encoding='utf-8')

def rep(old, new, count=1):
    global h
    n = h.count(old)
    if n != count: raise SystemExit(f'expected {count} of {old[:70]!r}, found {n}')
    h = h.replace(old, new)

if 'id="v4.11.1.0"' in h: raise SystemExit('v4.11.1.0 already applied')
if 'id="v4.11.0.0"' not in h: raise SystemExit('apply v4.11.0.0 first')
OLD_V, V, B = '4.11.0.0', '4.11.1.0', '2026-12-10'
rep(f'const APP_VERSION="{OLD_V}",APP_BUILD="2026-12-03"', f'const APP_VERSION="{V}",APP_BUILD="{B}"')
rep(f'<span class="ver" title="Build 2026-12-03">v{OLD_V}</span>', f'<span class="ver" title="Build {B}">v{V}</span>')

# P0.1 Muspelli Abilities: each cites its own entry (RM pp. 96-104); Summon Animals is in the DE (p. 171)
for name, page in [('Sjonhverfing', 96), ('Spadomur', 97), ('Storm’s Eye', 98), ('Threads of Fate', 100),
                   ('Valgaldrar', 102), ('Wildfire', 103), ('Winter’s Breath', 104)]:
    rep(f'["{name}","Supernatural","RM",85]', f'["{name}","Supernatural","RM",{page}]')
rep('["Summon Animals","Supernatural","RM",85]', '["Summon Animals","Supernatural","ArM5",171]')

# P0.2 the seven new RM p. 83 Virtues grant their Ability at 1 (4.10.0.0 grant table)
rep('["Sense Passions", "Sense Passions"]\n].forEach(function (r) { GR[r[0]] = { ab: r[1], xp: 5 }; });\n',
    '["Sense Passions", "Sense Passions"]\n].forEach(function (r) { GR[r[0]] = { ab: r[1], xp: 5 }; });\n'
    '/* Rival Magic p. 83: "Each one grants a Supernatural Ability at a score of 1" (Hex and Summon Animals above) */\n'
    '["Sjonhverfing", "Spadomur", "Storm’s Eye", "Threads of Fate", "Valgaldrar", "Wildfire", "Winter’s Breath"]'
    '.forEach(function (n) { GR[n] = { ab: n, xp: 5, book: "RM" }; });\n')

# scepter (RM p. 28): Temple Totals only when learning incantations unless the optional rule is on
rep('function templeTotal(e,v,c,aura){const sc=A(e).sc;return charEff(e).Int+artSc(e,v)+artSc(e,c)+ab(e,"Amazonian Spellcraft")+N(aura)+(sc.c===c?scepSc(e):0)}',
    'function scepAll(){return!!(window.amOpt&&amOpt("amzScepTT"))}\n'
    'function templeTotal(e,v,c,aura,inc){const sc=A(e).sc;return charEff(e).Int+artSc(e,v)+artSc(e,c)+ab(e,"Amazonian Spellcraft")+N(aura)+(sc.c===c&&(inc||scepAll())?scepSc(e):0)}')
rep('templeTotal(e,s.v,s.c,1)', 'templeTotal(e,s.v,s.c,1,!s.rite)', 3)
rep('templeTotal(e,s.v,s.c,au)', 'templeTotal(e,s.v,s.c,au,!s.rite)')
rep('templeTotal(e,v,k,au)', 'templeTotal(e,v,k,au,1)')
rep('added to incantations, Temple Totals and aiming in ${H(AN[c.sc.c])}.',
    'added to casting and aiming incantations, and to ${scepAll()?"every Temple Total":"Temple Totals for learning incantations"} in ${H(AN[c.sc.c])}${scepAll()?" (optional rule)":""}.')
rep('+ Amazonian Spellcraft + aura${c.sc.c?" + the scepter in its Consonant":""} (RM pp. 27–28).',
    '+ Amazonian Spellcraft + aura${c.sc.c?(scepAll()?" + the scepter in its Consonant":" + the scepter in its Consonant, when learning incantations"):""} (RM pp. 27–28).')
# scepter in aiming: added again as printed, or once if the optional rule is on
rep('const fin=ab(e,"Finesse")+(!s.rite&&A(e).sc.c===s.c?scepSc(e):0)-(has(e,"Clumsy Magic")?3:0),',
    'const scA=!s.rite&&A(e).sc.c===s.c&&!(window.amOpt&&amOpt("amzScepAimOnce"))?scepSc(e):0,fin=ab(e,"Finesse")+scA-(has(e,"Clumsy Magic")?3:0),')
rep('Casting Total – level + Finesse ${fin}${has(e,"Clumsy Magic")',
    'Casting Total – level + Finesse ${fin}${scA?` (with the scepter +${scA} again; RM p. 28)`:""}${has(e,"Clumsy Magic")')

# rules text: rite Fatigue rounding (RM p. 26) and the Sacred Sickness tie (parity with DE p. 228)
rep('whether it works or not. Its target gains',
    'whether it works or not (one per 2 magnitudes, rounded up: above the 8th magnitude she falls unconscious). Its target gains')
rep('Ties count for her (our reading).', 'Ties count for her, as in comprehending Twilight, which the Sickness resembles (RM p. 29; DE p. 228).')

js = '!function(){\n"use strict";\n' + (mod / 'rm4111.js').read_text(encoding='utf-8') + '\n' + (mod / 'changelog.js').read_text(encoding='utf-8') + '\n}();'
if '</script' in js.lower(): raise SystemExit('module contains a closing tag')
h = h.rstrip('\n') + '\n<script id="v4.11.1.0">' + js + '</script>\n'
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
