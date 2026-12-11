"""v4.11.3.0: common rules for non-Hermetic magic and the Amazon remainder. See patches/v4.11.3.0/docs/CHANGES-v4.11.3.0.txt."""
import pathlib, shutil
ROOT = pathlib.Path(__file__).resolve().parents[1]
mod = ROOT / 'patches' / 'v4.11.3.0'
P = ROOT / 'src' / 'index.html'
h = P.read_text(encoding='utf-8')

def rep(old, new, count=1):
    global h
    n = h.count(old)
    if n != count: raise SystemExit(f'expected {count} of {old[:70]!r}, found {n}')
    h = h.replace(old, new)

if 'id="v4.11.3.0"' in h: raise SystemExit('v4.11.3.0 already applied')
if 'id="v4.11.2.0"' not in h: raise SystemExit('apply v4.11.2.0 first')
OLD_V, V, B = '4.11.2.0', '4.11.3.0', '2026-12-10'
rep(f'const APP_VERSION="{OLD_V}",APP_BUILD="2026-12-10"', f'const APP_VERSION="{V}",APP_BUILD="{B}"')
rep(f'<span class="ver" title="Build 2026-12-10">v{OLD_V}</span>', f'<span class="ver" title="Build {B}">v{V}</span>')

# a Virtue cited to the later book stays offered while the earlier book is on (Greater Magical Defenses, No Magical Defenses)
rep('if(!srcOn(st,e.src)&&e.n!==i)continue;', 'if(!(window.vfSrcOn?vfSrcOn(st,e):srcOn(st,e.src))&&e.n!==i)continue;')
rep('(srcOn(st,n.src)||n.n===a)', '((window.vfSrcOn?vfSrcOn(st,n):srcOn(st,n.src))||n.n===a)')

# Opening the Arts of an apprentice already Opened by another tradition: +30 to the Intellego Vim Lab Total needed (RM p. 6)
rep('const l=num(t.apSup),r=t.apSize||"";if(l||r)if("none"===labOf(e).kind)',
    'const l=num(t.apSup),r=t.apSize||"",ao=!!t.apOpen;if(l||r||ao)if("none"===labOf(e).kind)')
rep('s=Math.max(5*l,n);t.total<s?i(`Intellego Vim Lab Total ${t.total} must reach ${s} (5 × the Supernatural scores${n?`, at least ${n}`:""})',
    's=Math.max(5*l,n)+(ao?30:0);t.total<s?i(`Intellego Vim Lab Total ${t.total} must reach ${s} (5 × the Supernatural scores${n?`, at least ${n}`:""}${ao?"; +30, the Gift already Opened by another tradition, RM p. 6":""})')
rep('a.lines.push(`Intellego Vim Lab Total ${t.total} against ${s}: ${t.total>=2*s?',
    'a.lines.push(`Intellego Vim Lab Total ${t.total} against ${s}${ao?" (+30 for the Gift already Opened, RM p. 6)":""}: ${t.total>=2*s?')
rep('["major","Major (at least 30)"]]):""}const seaFormV2=seaForm;',
    '["major","Major (at least 30)"]])+s2chk(t,"apOpen","Gift already Opened by another tradition (+30; RM p. 6)"):""}const seaFormV2=seaForm;')

# rival wizards draw on the Magic Realm: no Warping from living in a strong Magic aura (RM p. 10)
rep('o="Magic"===s&&"magus"===e.type', 'o="Magic"===s&&("magus"===e.type||!(!window.amRivalWiz||!amRivalWiz(e)))')

# learning a new Supernatural Ability with a Gift Opened to a rival tradition (RM pp. 7, 9): hook after the DE penalties
rep('i&&p.push({l:`Hermetic Arts opened: 15 or the sum of his Arts (${a})`,v:-Math.max(15,a),ref:"p. 383"})}}',
    'i&&p.push({l:`Hermetic Arts opened: 15 or the sum of his Arts (${a})`,v:-Math.max(15,a),ref:"p. 383"}),window.amSupLearn&&amSupLearn(e,t,r,p,i)}}')

# Seasons: the activity list consults a hook (Amazon contemplation and Opening)
rep('isMagus()||!(SEA_LAB.includes(e)||"vis"===e)', '(window.amSeaActVis?amSeaActVis(e):isMagus()||!(SEA_LAB.includes(e)||"vis"===e))')

# Magical defenses: Rival Magic is the later statement of the same rules (RM pp. 9-12); Veil of Secrecy (RM p. 10)
rep('not cumulative, always on, not against Personal effects (HMRE p. 10).', 'not cumulative, always on, not against Personal effects (RM pp. 9–10).')
rep('No Magical Defenses (HMRE p. 12).', 'No Magical Defenses (RM p. 12).')
rep('How each defense works (HMRE p. 10)', 'How each defense works (RM pp. 9–10)')
rep('<li><b>Strength of Form.</b> Stamina + bonus + simple die vs 9 to return to your natural form.</li></ul></details>',
    '<li><b>Strength of Form.</b> Stamina + bonus + simple die vs 9 to return to your natural form.</li><li><b>Veil of Secrecy.</b> Perception + bonus + simple die vs 6 + the spell’s magnitude: a spell that learns about you learns less.</li></ul></details>')

# Amazonian Chant is a dead language, unwritten: it needs no Latin to learn (RM p. 17)
rep('"Academic"===abilCat(e)&&"Dead Language"!==e.n&&', '"Academic"===abilCat(e)&&"Dead Language"!==e.n&&"Amazonian Chant"!==e.n&&')

# the pelta is a round shield (RM p. 21): shield pairing accepts it
rep('/^Shield/', '/^(Shield|Pelta)/', 5)

# the Amazon module (v4.11.0.0): Arts raised in play, and a few values for the new module
rep('const artSc=(e,k)=>artFromXp(N(A(e).arts[k])).score;',
    'const artSc=(e,k)=>artFromXp(N(A(e).arts[k])+N((A(e).pxp||{})[k])).score;')
rep('over:clamp(Math.round(N(a.over)),0,999),succ:clamp(Math.round(N(a.succ)),0,999),mat:!0===a.mat};',
    'over:clamp(Math.round(N(a.over)),0,999),succ:clamp(Math.round(N(a.succ)),0,999),mat:!0===a.mat,'
    'pxp:(()=>{const o={},q=a.pxp&&"object"==typeof a.pxp&&!Array.isArray(a.pxp)?a.pxp:{};ARTZ.forEach(([k])=>{const v=clamp(Math.round(N(q[k])),0,99999);v&&(o[k]=v)});return o})()};')
rep('window.amAmazonCost=()=>amzCost(st);',
    'window.amAmazonCost=()=>amzCost(st);\n'
    'window.amAmz={on:e=>amzOn(e),tt:(e,v,c,au)=>templeTotal(e,v,c,au),art:(e,k)=>artSc(e,k),xp:(e,k)=>N(A(e).arts[k])+N((A(e).pxp||{})[k]),'
    'sum:e=>ARTZ.reduce((t,[k])=>t+artSc(e,k),0),vow:VOW.map(a=>[a[0],a[1]]),con:CON.map(a=>[a[0],a[1]]),name:k=>AN[k]||k,def:k=>DEF[k]||"",'
    'spell:n=>{const i=SP.findIndex(x=>x[0]===n);if(i<0)return null;const r=SP[i];return{n:r[0],v:r[1],c:r[2],lvl:r[3],r:r[4],d:r[5],rite:!!r[7],req:r[8],notes:"",ref:`RM p. ${r[10]}`,bi:i}}};')
rep('${isC(k)&&sc?`+${Math.ceil(sc/5)}: ${H(DEF[k])}`:""}',
    '${isC(k)&&sc?(window.amDefTxt?amDefTxt(e,sc,DEF[k]):`+${Math.ceil(sc/5)}: ${H(DEF[k])}`):""}')

# the Muspelli module (v4.11.2.0): favored Abilities for the learning rule; the Opening Ease Factor for summoning
rep('{const HH=hasHedge;hasHedge=function(){try{if(musOn(st))return!0}catch(z){}return HH.apply(this,arguments)}}',
    'window.amMusFav=e=>musOn(e)?favored(e):null;\n{const HH=hasHedge;hasHedge=function(){try{if(musOn(st))return!0}catch(z){}return HH.apply(this,arguments)}}')
rep('open:clamp(Math.round(N(x.m412sef)),0,999),', 'open:N(x.m412sef)>0?clamp(Math.round(N(x.m412sef)),0,999):window.amOpenEF?amOpenEF().ef:0,')
rep('open:"Opening: as the Introduction gives for the novice’s prior training (RM p. 93).",',
    'open:`Opening: twice the novice’s Supernatural Ability and Art scores, +12 if already Opened (RM pp. 6, 93). Left at 0, the Opening Ease Factor card in Rival magic gives it${window.amOpenEF?` (now ${amOpenEF().ef})`:""}; the Gift opens at the Ease Factor, and above twice it the novice keeps those scores (RM p. 7).`,')

js = ('!function(){\n"use strict";\n' + (mod / 'common.js').read_text(encoding='utf-8') + '\n' + (mod / 'amazon.js').read_text(encoding='utf-8')
      + '\n' + (mod / 'samples.js').read_text(encoding='utf-8') + '\n' + (mod / 'changelog.js').read_text(encoding='utf-8') + '\n}();')
if '</script' in js.lower(): raise SystemExit('module contains a closing tag')
h = h.rstrip('\n') + '\n<script id="v4.11.3.0">' + js + '</script>\n'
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
