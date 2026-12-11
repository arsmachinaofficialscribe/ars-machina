/* ================================================================
   v4.11.2.0  Muspelli (trolldomur)
   Rival Magic (RM) pp. 76-106: patrons and favored powers, apprenticeship, the etin-mod and its
   Qualities, magical defences, Gleipnir and Heipt, utiseta (designing, Power Modifier, gathering power,
   vis, ending early, the gandur), and summoning the jotun patron.
   The Definitive Edition (DE) governs where it speaks (Deprivation p. 406; Abilities it defines).
   ================================================================ */
const N=v=>num(v),H=v=>esc(String(v==null?"":v));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cut=(v,n)=>"string"==typeof v?v.slice(0,n):"";
const plural=(n,w)=>`${n} ${w}${1===n?"":"s"}`;
const inPlay=()=>"play"===MODE;
const xpFor=s=>5*s*(s+1)/2;
const optList=(L,v)=>L.map(([k,l,dis])=>`<option value="${H(k)}"${String(k)===String(v)?" selected":""}${dis?" disabled":""}>${H(l)}</option>`).join("");
const pkSel=(k,L,v,lbl)=>`<label class="f"><span>${lbl}</span><select data-pk="x.${k}">${optList(L,v)}</select></label>`;

/* ---------------------------------------------------------------- the patrons (RM pp. 77-82) */
const SE="Storm’s Eye",WB="Winter’s Breath";
/* [favored Muspelli powers, fourth power, initiatory Major Flaw, gandur, page, ally pairs [a, b, ally]] */
const PAT={
 "Aegir":[[SE,"Sjonhverfing","Threads of Fate"],"Dowsing","Crippled","a cauldron",78,[["Wildfire",WB,"Gymir"],["Hex","Summon Animals","Gullveig"]]],
 "Gullveig":[["Entrancement","Hex","Summon Animals"],"Magic Sensitivity","Blind","the scorched heart of a magical creature",78,[["Valgaldrar","Spadomur","Leikin"],["Shapeshifter",WB,"Nidhogg & Fenrir"]]],
 "Gymir":[[SE,WB,"Wildfire"],"Wilderness Sense","Horrifying Appearance — Three Heads","a cloak of eagle feathers",78,[["Shapeshifter","Sjonhverfing","Surtur"],["Sjonhverfing","Threads of Fate","Aegir"]]],
 "Leikin":[["Hex","Spadomur","Valgaldrar"],"Second Sight","Enfeebled","a knife",79,[["Entrancement","Summon Animals","Gullveig"],["Entrancement","Threads of Fate","Urdur"]]],
 "Nidhogg & Fenrir":[["Shapeshifter","Summon Animals",WB],"Animal Ken","Mute","a tooth of a monstrous serpent or wolf",80,[[SE,"Wildfire","Gymir"],["Sjonhverfing","Wildfire","Surtur"]]],
 "Surtur":[["Shapeshifter","Sjonhverfing","Wildfire"],"Lesser Craft Magic","Deaf","a fiery sword",80,[[SE,WB,"Gymir"],["Summon Animals",WB,"Nidhogg & Fenrir"]]],
 "Urdur":[["Entrancement","Spadomur","Threads of Fate"],"Premonitions","Low Self-Esteem","a silver sickle",81,[["Hex","Summon Animals","Gullveig"],["Sjonhverfing",SE,"Aegir"]]]
};
/* the Muspelli Abilities: Characteristic, utiseta base Range/Duration/Target, page, magical defence (RM pp. 85, 95-106; DE pp. 65, 67, 171) */
const MAB={
 "Entrancement":["Pre","Eye","Concentration","Individual",95,"Immovable Object","Mentem effects"],
 "Hex":["Int","Arcane Connection","Momentary","Individual",96,"Accelerated Expiry","effects with an Arcane Connection Range"],
 "Shapeshifter":["Sta","Personal","Concentration","Individual",96,"Strength of Form","Animal and Corpus effects"],
 "Sjonhverfing":["Int","Voice","Sun","Room",97,"Confounding Magics","Imaginem effects"],
 "Spadomur":["Per","Arcane Connection","Momentary","Individual",98,"Veil of Secrecy","Corpus and Imaginem effects"],
 [SE]:["Str","Touch","Sun","Individual",99,"Confounding Magics","Auram effects"],
 "Summon Animals":["Com","Sight","Momentary","Group",100,"Accelerated Expiry","Rego effects that compel actions"],
 "Threads of Fate":["Int","Personal","Moon","Individual",101,"Alacritous Fortune","aimed Rego effects"],
 "Valgaldrar":["Com","Touch","Concentration","Individual",103,"Magical Fortitude","Corpus effects"],
 "Wildfire":["Pre","Voice","Momentary","Individual",104,"Magical Fortitude","Ignem effects"],
 [WB]:["Sta","Voice","Concentration","Individual",106,"Magical Fortitude","effects on ice, snow or cold"]
};
/* utiseta parameters (RM p. 90): magnitudes as for Hermetic spells; Until (Condition) as Year (RM p. 95, An Axe Age), Decade +5 and Lifetime +6 (RM p. 90) */
const UR=[["Personal",0],["Touch",1],["Eye",1],["Voice",2],["Sight",3],["Arcane Connection",4]];
const UD=[["Momentary",0],["Concentration",1],["Diameter",1],["Sun",2],["Moon",3],["Year",4],["Until (Condition)",4],["Decade",5],["Lifetime",6]];
const UT=[["Individual",0],["Part",1],["Group",2],["Room",2],["Structure",3],["Boundary",4]];
const mg=(L,v)=>{const r=L.find(x=>x[0]===v);return r?r[1]:null};
/* Mundane Qualities of the etin-mod (RM p. 84): [name, summary, protection, weapon [Init, Atk, Dfn, Dam], repeatable] */
const QUAL=[["Aquatic","breathes water"],["Camouflage","+3 to hide while not moving"],["Claws","Brawl weapon",0,[0,4,3,4]],
 ["Constriction","grapple with Brawl against a smaller foe, who is deprived of air",0,[0,3,0,null]],["Fast Runner","+3 to running"],["Fins","no penalties under water"],
 ["Good Jumper","+3 to jumping"],["Horns/Antlers","Brawl weapon",0,[2,3,2,3]],["Keen Sense of Smell","+3 to smell, +2 to Hunt"],
 ["Shell","+6 Protection; –3 to fast or nimble movement; no armor; stacks with no other Quality’s Protection",6],["Skilled Climber","+3 to climbing"],
 ["Slippery","+6 Defense against grapples, +3 more each extra time taken",0,null,1],["Spiny","+1 Protection; a bite, claw or fist attacker takes +5 damage",1],
 ["Teeth","Brawl weapon",0,[0,4,2,5]],["Thick Fur/Thick Scales","+1 Protection; stacks with Tough and Tough Hide",1],["Tireless","two extra Fatigue levels"],
 ["Tough Hide","+2 Protection; stacks with Tough and Thick Fur",2],["Venomous","venom: Light Wound at Stamina 12 or Medium at 9; worse each extra time taken",0,null,1]];
const QBY={};QUAL.forEach(q=>QBY[q[0]]=q);
const PHYS=["Str","Sta","Dex","Qik"];
const SEASONS=["Spring","Summer","Autumn","Winter"];

/* Lesser Craft Magic, Surtur's fourth power, is a Minor Supernatural Virtue (RM p. 11) */
VF_BY["Lesser Craft Magic"]||(VF_BY["Lesser Craft Magic"]={n:"Lesser Craft Magic",kind:"V",sz:"Mi",type:"Supernatural",p:11,src:"RM"});

/* ---------------------------------------------------------------- who is a Muspelli */
/* the human form's own list: has() hides General Flaws in the etin-mod, but the patron's Flaw still counts for Hamur (RM pp. 87, 90-91: Kotkill is Mute) */
const rawHas=(e,n)=>!!e&&Array.isArray(e.vf)&&e.vf.some(v=>v&&v.n===n);
/* read the list directly: has() consults VF_OFF, which asks this */
const musOn=e=>!!e&&"magus"!==e.type&&Array.isArray(e.vf)&&e.vf.some(v=>v&&"Muspelli"===v.n);
window.amMuspelliOn=()=>musOn(st);
const pat=e=>PAT[M(e).pat]||null;
function favored(e){const p=pat(e);if(!p)return[];const al=p[5][M(e).ally]||p[5][0];return p[0].concat([p[1],al[0],al[1]])}
const isAbil=n=>!!ABIL_INFO[n];
const sc=(e,n)=>ablScore(e,n);
const muspLore=e=>sc(e,"Muspelli Lore");

/* ---------------------------------------------------------------- the saved record */
function sanM(a){
 a=a&&"object"==typeof a&&!Array.isArray(a)?a:{};
 const d=a.des&&"object"==typeof a.des&&!Array.isArray(a.des)?a.des:{},j=a.adj&&"object"==typeof a.adj&&!Array.isArray(a.adj)?a.adj:{},g=a.gan&&"object"==typeof a.gan&&!Array.isArray(a.gan)?a.gan:{};
 const des={},adj={};PHYS.forEach(k=>des[k]=clamp(Math.round(N(d[k])),0,3));CHARS.forEach(([k])=>adj[k]=clamp(Math.round(N(j[k])),-10,10));
 return{pat:Object.prototype.hasOwnProperty.call(PAT,a.pat)?a.pat:"",ally:1===a.ally?1:0,des,adj,
  size:clamp(Math.round(N(a.size)),0,10),
  q:(Array.isArray(a.q)?a.q:[]).slice(0,12).map(x=>QBY[x]?x:""),
  heipt:clamp(Math.round(N(a.heipt)),0,99999),
  gan:{has:!0===g.has,big:!0===g.big},
  store:(Array.isArray(a.store)?a.store:[]).filter(x=>x&&"object"==typeof x&&!Array.isArray(x)).slice(0,60).map(x=>({
   n:cut(x.n,160),ab:MAB[x.ab]?x.ab:"",tgt:cut(x.tgt,160),ef:clamp(Math.round(N(x.ef)),0,999),pen:clamp(Math.round(N(x.pen)),-999,999),
   y:clamp(Math.round(N(x.y)),0,9999),s:SEASONS.includes(x.s)?x.s:"Spring"}))};
}
function sanPlay(a){
 a=a&&"object"==typeof a&&!Array.isArray(a)?a:{};
 const u=a.ut&&"object"==typeof a.ut&&!Array.isArray(a.ut)?a.ut:{};
 return{etin:!0===a.etin,hrs:clamp(Math.round(N(a.hrs)),0,99),tollF:clamp(Math.round(N(a.tollF)),0,5),tollW:["L","M","H","I"].includes(a.tollW)?a.tollW:"",
  ut:{on:!0===u.on,done:!0===u.done,n:cut(u.n,160),ab:MAB[u.ab]?u.ab:"",ef:clamp(Math.round(N(u.ef)),0,999),acc:clamp(Math.round(N(u.acc)),0,9999),
   hrs:clamp(Math.round(N(u.hrs)),0,99),pen:clamp(Math.round(N(u.pen)),-999,999),pawns:clamp(Math.round(N(u.pawns)),0,99)}};
}
function san(s){
 if(!s||"object"!=typeof s)return s;
 s.mus=sanM(s.mus);
 s.play&&"object"==typeof s.play&&(s.play.m412=sanPlay(s.play.m412));
 return s;
}
{const m=migrate;migrate=function(){return san(m.apply(this,arguments))};const b=blankState;blankState=function(){return san(b.apply(this,arguments))};san(st)}
const M=e=>(e=e||st,e.mus||san(e).mus);
const PM=()=>{const p=P();return p.m412&&"object"==typeof p.m412?p.m412:(p.m412=sanPlay(p.m412))};
Object.assign(XDEF,{m412ab:"",m412base:9,m412r:"",m412d:"",m412t:"",m412mag:0,m412n:"",m412hm:"auto",m412on:"auto",m412bl:"none",m412li:"auto",m412vis:0,m412ta:0,m412sp:"adv",m412sef:9,m412sq:9,m412ief:15,m412isb:3,m412season:"Spring"});

/* ---------------------------------------------------------------- Gleipnir (RM p. 85) */
const gleip=e=>ablFromXp(M(e).heipt).score;

/* ---------------------------------------------------------------- the etin-mod (RM pp. 83-84) */
let FORCE=!1;
let NOETIN=0;
const etinOn=e=>!NOETIN&&e===st&&!!st.play&&!!st.play.m412&&!0===st.play.m412.etin&&inPlay()&&musOn(e);
function genFlaw(t){if(!t||!t.n)return!1;const m=vfMeta(t);return"F"===m.kind&&vfTypes(t).includes("General")}
/* "remove all General Flaws (Major and Minor)" in the etin-mod (RM p. 83) */
VF_OFF=(e,t)=>(FORCE&&e===st||etinOn(e))&&genFlaw(t);
{const ME=myEffects;myEffects=function(){const r=ME.apply(this,arguments);try{if(etinOn(st))return r.filter(x=>!genFlaw(x.r))}catch(z){console.error(z)}return r}}
const CE=charEff;
const humanChars=e=>{FORCE=!1;return CE(e)};
function etinChars(e){
 FORCE=!0;let c;try{c=Object.assign({},CE(e))}finally{FORCE=!1}
 const m=M(e),gb=has(e,"Giant Blood"),lg=has(e,"Large");
 const h=humanChars(e);
 PHYS.forEach(k=>{N(h[k])<3&&(c[k]+=m.des[k])});
 gb||(c.Str+=1,c.Sta+=1);
 (gb||lg)&&(c.Str+=2,c.Qik-=1);
 CHARS.forEach(([k])=>c[k]+=m.adj[k]);
 return c;
}
const etinSize=e=>(has(e,"Giant Blood")||has(e,"Large")?3:2)+M(e).size;
function qProt(e){const q=M(e).q.filter(Boolean);if(q.includes("Shell"))return{v:6,lines:["Shell +6"]};const L=q.filter(n=>QBY[n][2]).map(n=>`${n} +${QBY[n][2]}`);return{v:q.reduce((t,n)=>t+(QBY[n][2]||0),0),lines:L}}
charEff=function(e){try{if(etinOn(e))return etinChars(e)}catch(z){console.error(z)}return CE.apply(this,arguments)};
{const SZ=sizeOf;sizeOf=function(e){try{if(etinOn(e))return etinSize(e)}catch(z){console.error(z)}return SZ.apply(this,arguments)}}
{const SO=soakOf;soakOf=function(e,a){const r=SO.apply(this,arguments);try{if(etinOn(e)){const q=qProt(e),shell=M(e).q.includes("Shell"),o=Object.assign({},r);
  shell&&(o.soak-=r.prot,o.prot=0);o.prot+=q.v;o.soak+=q.v+3;o.etin=!0;return o}}catch(z){console.error(z)}return r}}
/* the Characteristic that one of the six favored Abilities uses is at +5 or more (Hamur, RM p. 90) */

/* ---------------------------------------------------------------- Supernatural Ability rolls: Gleipnir, and the etin-mod's –6 to social rolls */
const SOC_OFF={l:"Etin-mod: unnatural appearance (social interaction)",v:-6,ref:"RM p. 84"};
{const AC=abilCheck;abilCheck=function(i){const k=AC.apply(this,arguments);try{
 const t=st.abil[i];if(!k||!t)return k;
 if(etinOn(st)){const ch=P().pair[i]||"Int";(SOCIAL_ABIL.includes(t.n)||"Pre"===ch||"Com"===ch)&&k.post.push(SOC_OFF)}
 const g=gleip(st);
 if(musOn(st)&&g&&"Supernatural"===(ABIL_INFO[t.n]||{}).cat){const tot=ablCalc(st,t).total;k.score.push({l:"Gleipnir",v:-g,ref:"RM p. 85"});
  tot-g<=0&&!k.blocked&&(k.blocked=`${abilLabel(t)||t.n} ${tot} less Gleipnir ${g} is zero or less: it cannot be used (RM p. 85).`)}
}catch(z){console.error(z)}return k}}
{const CC=charCheck;charCheck=function(c){const k=CC.apply(this,arguments);try{k&&etinOn(st)&&("Pre"===c||"Com"===c)&&k.post.push(SOC_OFF)}catch(z){console.error(z)}return k}}

/* ---------------------------------------------------------------- the six favored powers need no other Virtue (RM pp. 82-83) */
/* the seven Rival Magic Abilities come from a Muspelli's patron or from their own Virtue (RM p. 83), not from any Rival Magic Virtue */
const RM7=["Sjonhverfing","Spadomur",SE,"Threads of Fate","Valgaldrar","Wildfire",WB];
{const SG=superGranted;superGranted=function(e,a){try{if(a&&musOn(e)&&favored(e).includes(a.n))return!0;if(a&&RM7.includes(a.n))return N(a.free)>0||rawHas(e,a.n)}catch(z){}return SG.apply(this,arguments)}}
/* "240 experience points to divide among any Abilities": a Muspelli has a magus's access (RM p. 82); our reading */
{const g=ABIL_GRANTS["Muspelli"]||(ABIL_GRANTS["Muspelli"]={cats:[]});g.cats=[...new Set((g.cats||[]).concat(["Academic","Arcane"]))]}
/* the PDF sheet shows the human form */
{const SB=sheetBytes;sheetBytes=async function(){NOETIN++;try{return await SB.apply(this,arguments)}finally{NOETIN--}}}

/* ---------------------------------------------------------------- magical defences (RM pp. 9-11, 85) */
{const HD=hedgeDefenses;hedgeDefenses=function(){const r=HD.apply(this,arguments);try{
 if(!musOn(st)||r.none)return r;
 const et=etinOn(st),gmd=has(st,"Greater Magical Defenses"),mult=gmd||et?2:1,g=window.amOpt&&amOpt("musGleipDef")?gleip(st):0,o={list:r.list.slice(),none:!1,mult};
 et&&!gmd&&(o.list=o.list.map(x=>[x[0],x[1],2*x[2]]));
 Object.keys(MAB).forEach(n=>{const s=sc(st,n)-g;s>0&&!o.list.some(x=>x[0]===n)&&o.list.push([n,`${MAB[n][5]} vs ${MAB[n][6]}`,s*mult])});
 return o}catch(z){console.error(z);return r}}}
{const HH=hasHedge;hasHedge=function(){try{if(musOn(st))return!0}catch(z){}return HH.apply(this,arguments)}}
/* Animal Ken, Dowsing, Second Sight and the like are a Muspelli's favored powers, not folk-witch powers (HMRE p. 34 needs the Folk Witch Virtue) */
{const FP=folkPowers;folkPowers=function(){try{if(musOn(st)&&!has(st,"Folk Witch"))return[]}catch(z){}return FP.apply(this,arguments)}}

/* ---------------------------------------------------------------- experience at creation (RM p. 82) */
const AP_KEY="Muspelli apprenticeship",LO_KEY="A Muspelli’s season of teaching",PO_KEY="Experience after the Muspelli apprenticeship";
BONUS_OK[AP_KEY]=()=>!0;
BONUS_OK[LO_KEY]=a=>"Organization Lore"===a.n&&/muspelli/i.test(a.prm||"");
BONUS_OK[PO_KEY]=()=>!0;
{const B=budget;budget=function(e){
 const b=B.apply(this,arguments);
 try{
  if(!musOn(e))return b;
  const at=clamp(N(e.ages.apprentAt),5,60),post=Math.max(0,N(e.ages.post));let rate=15;
  const pools=b.pools.map(p=>{const m=/^Later life \((\d+) yr . (\d+)\)$/.exec(p[0]);if(!m)return p;rate=N(m[2]);const y=Math.max(0,at-5);return[`Later life (${y} yr × ${m[2]})`,y*N(m[2])]});
  pools.push([`${LO_KEY} (Organization Lore: Muspelli 1; RM p. 82)`,5]);
  pools.push([`${AP_KEY} (six years with the patron, any Abilities; RM p. 82)`,240]);
  post&&pools.push([`${PO_KEY} (${post} yr × ${rate}, as a companion; RM p. 82)`,rate*post]);
  const r=Object.assign({},b);r.pools=pools;r.xpAvail=pools.reduce((t,p)=>t+p[1],0);r.left=r.xpAvail-r.spent;
  return r;
 }catch(z){console.error(z);return b}
}}

/* ---------------------------------------------------------------- creation checks */
{const K=checks;checks=function(e){
 const a=K.apply(this,arguments);
 try{
  if(musOn(e)){
   const m=M(e),p=pat(e),h=humanChars(e);
   a.push({ok:has(e,"The Gift"),t:"A Muspelli must have The Gift (RM p. 81)",g:"vf"});
   a.push({ok:!!p,t:"Choose the Muspelli’s jotun patron in the Muspelli block (RM p. 77)",g:"vf"});
   if(p){const lo=favored(e).filter(n=>isAbil(n)&&sc(e,n)<1);
    a.push({ok:!lo.length,t:`At least 1 in each of the six favored Supernatural Abilities${lo.length?` (short: ${lo.join(", ")})`:""} (RM p. 82)`,g:"xp"})}
   const spent=PHYS.reduce((t,k)=>t+m.des[k],0),bad=PHYS.filter(k=>m.des[k]&&N(h[k])>=3);
   a.push({ok:spent<=3&&!bad.length,t:`Etin-mod: at most 3 points on Strength, Stamina, Dexterity or Quickness, none on a Characteristic already +3 or more${spent>3?` (${spent} spent)`:""}${bad.length?` (not ${bad.join(", ")})`:""} (RM p. 83)`,g:"vf"});
   const q=m.q.slice(0,2).filter(Boolean),dup=m.q.filter((n,i)=>n&&!QBY[n][4]&&m.q.indexOf(n)!==i);
   a.push({ok:2===q.length&&!dup.length,t:`Etin-mod: two Mundane Qualities${dup.length?`; ${[...new Set(dup)].join(", ")} only once`:""} (RM p. 84)`,g:"vf"});
   const need=N(e.ages.apprentAt)+7+N(e.ages.post);
   a.push({ok:N(e.ages.age)>=need,t:`Age at least ${need}: found at ${N(e.ages.apprentAt)}, a season of teaching, a season of Opening and six years with the patron${N(e.ages.post)?`, ${N(e.ages.post)} after`:""} (RM p. 82)`,g:"xp"});
  }
 }catch(z){console.error(z)}
 return a;
}}

/* ---------------------------------------------------------------- Build: the Muspelli block */
function buildBlock(){
 const e=st,m=M(e),p=pat(e),fav=favored(e),h=humanChars(e),c=etinChars(e),q=qProt(e),g=ablFromXp(m.heipt);
 const PO=[["","Choose a patron"]].concat(Object.keys(PAT).map(k=>[k,`${k} (p. ${PAT[k][4]})`]));
 const AO=p?p[5].map((a,i)=>[i,`${a[0]} + ${a[1]} (${a[2]})`]):[];
 const favRows=fav.map(n=>`<tr><td>${H(n)}</td><td>${isAbil(n)?`${sc(e,n)}${sc(e,n)<1?" — <b>needs 1</b>":""}`:"a Virtue (RM p. 11): no score"}</td><td>${MAB[n]?`${MAB[n][5]} vs ${H(MAB[n][6])}`:"—"}</td></tr>`).join("");
 const chRows=CHARS.map(([k,l])=>`<tr><td>${H(l)}</td><td class="n">${sgn(N(h[k]))}</td><td class="n">${PHYS.includes(k)?nin("",`mus.des.${k}`,{min:0,max:3,rr:1}):""}</td><td class="n">${nin("",`mus.adj.${k}`,{min:-10,max:10,rr:1})}</td><td class="n"><b>${sgn(N(c[k]))}</b></td></tr>`).join("");
 const QO=[["","None"]].concat(QUAL.map(x=>[x[0],x[0]]));
 const qRows=m.q.map((n,i)=>`<div class="fields">${sel(i<2?`Quality ${i+1}`:`Quality ${i+1} (from Initiation)`,`mus.q.${i}`,QO)}${i>=2?`<button class="xbtn" type="button" data-act="mus-rmq" data-i="${i}" aria-label="Remove this Quality">×</button>`:""}</div>${n?`<p class="note">${H(n)}: ${H(QBY[n][1])}${QBY[n][3]?` (Init ${sgn(QBY[n][3][0])}, Atk ${sgn(QBY[n][3][1])}, Dfn ${sgn(QBY[n][3][2])}${null==QBY[n][3][3]?"":`, Dam ${sgn(QBY[n][3][3])}`})`:""}.</p>`:""}`).join("");
 const AB=[["","—"]].concat(Object.keys(MAB).map(k=>[k,k]));
 const stRows=m.store.map((s,i)=>{const k=`mus.store.${i}`;return`<div class="am49-eff"><div class="fields">${txt("Effect",k+".n")}${sel("Ability",k+".ab",AB)}${txt("Target",k+".tgt")}${nin("Ease Factor",k+".ef",{min:0,max:999,rr:1})}${nin("Penetration",k+".pen",{min:-999,max:999,rr:1})}${nin("Made in year",k+".y",{min:0,max:9999,rr:1})}${sel("Season",k+".s",SEASONS.map(x=>[x,x]))}<button class="xbtn" type="button" data-act="mus-rms" data-i="${i}" aria-label="Remove ${H(s.n||"this effect")}">×</button></div></div>`}).join("");
 return`<div class="am49-trad mus" id="mus-build"><h3>Muspelli magic</h3>
 <p class="note">Rival Magic pp. 76–106. A Muspelli is a Gifted companion whose Gift was Opened by a jotun patron. The patron grants six favored Supernatural Abilities and the etin-mod, a giant form in which the Muspelli works utiseta rituals.</p>
 <div class="fields">${sel("Jotun patron","mus.pat",PO)}${p?sel("Allied pair","mus.ally",AO,{num:!0}):""}${nin("Found by a Muspelli at age","ages.apprentAt",{min:5,max:60,rr:1})}${nin("Years since the apprenticeship","ages.post",{min:0,max:200,rr:1})}</div>
 ${p?`<p class="note">${H(m.pat)} (p. ${p[4]}): gandur ${H(p[3])}; initiatory Major Flaw ${H(p[2])}${has(e,p[2])?" — taken (Hamur +1 to the Power Modifier)":" — not taken; it can be taken later by summoning the patron, as an extra Flaw that gives no points (RM pp. 82, 94)"}.</p>
 <div class="tbl-wrap"><table class="lt"><thead><tr><th>Favored power</th><th>Score</th><th>Magical defense (the Ability score; RM p. 85)</th></tr></thead><tbody>${favRows}</tbody></table></div>`:""}
 <p class="note">Experience: later life runs to the age the Muspelli was found; then one season of teaching gives Organization Lore: Muspelli 1, a season of Opening, and six years with the patron give 240 XP for any Abilities; after that, a companion’s yearly experience (RM p. 82). Also useful: Concentration, Dead Language: Jotun, Penetration.</p>
 <h4>Etin-mod</h4>
 <p class="note">Up to 3 points on the human form’s physical Characteristics, none on one already +3 or more; unspent points are lost. Then Giant Blood (+1 Strength and Stamina, Size +2)${has(e,"Giant Blood")||has(e,"Large")?`; already ${has(e,"Giant Blood")?"Giant Blood":"Large"}, so Size +3, Strength +2 more and Quickness –1`:""}. Use the last column for points the Weak Characteristics Flaw takes away (they come back), aging losses (removed) and Initiations (RM pp. 83–84, 94).</p>
 <div class="tbl-wrap"><table class="lt mus-ch"><thead><tr><th>Characteristic</th><th class="n">Human</th><th class="n">Design points</th><th class="n">Other changes</th><th class="n">Etin-mod</th></tr></thead><tbody>${chRows}</tbody></table></div>
 <div class="fields">${nin("Size from Initiation","mus.size",{min:0,max:10,rr:1})}</div>
 <p class="note">Etin-mod: Size ${sgn(etinSize(e))}; Soak +3 intrinsic${q.v?` and Protection +${q.v} (${q.lines.join(", ")})`:""}; –6 to social interaction rolls. It adds Giant Blood, Greater Immunity (Sleep) and Greater Magical Defenses, keeps every Virtue and Ability, and loses every General Flaw; no aging losses or Decrepitude (RM pp. 83–84).</p>
 ${qRows}<div class="addrow"><button class="btn small" type="button" data-act="mus-addq">Add a Quality from Initiation</button></div>
 <h4>Gleipnir and the gandur</h4>
 <div class="fields">${nin("Heipt Points","mus.heipt",{min:0,max:99999,rr:1})}<label class="chk"><input type="checkbox" id="${idOf("mus.gan.has")}" data-k="mus.gan.has" data-rr${m.gan.has?" checked":""}>Owns a gandur of the patron</label><label class="chk"><input type="checkbox" id="${idOf("mus.gan.big")}" data-k="mus.gan.big" data-rr${m.gan.big?" checked":""}>Enchanted with 30 levels or more</label></div>
 <p class="note">Gleipnir ${g.score} (${g.left}): it lowers every Supernatural Ability whenever one is used (not for learning, teaching or writing); at 0 or less an Ability cannot be used (RM p. 85).</p>
 <h4>Utiseta effects held in a gandur</h4>
 ${stRows||'<p class="note">None held. One more hour at the end of an utiseta stores its effect for its chosen targets; it goes off by itself after a year (RM p. 91).</p>'}
 <div class="addrow"><button class="btn small" type="button" data-act="mus-adds">Add a held effect</button></div>
 </div>`;
}
ACT["mus-addq"]=()=>{st.mus.q.length<2&&(st.mus.q=st.mus.q.concat(["",""]).slice(0,2));st.mus.q.push("")};
ACT["mus-rmq"]=b=>{const i=+b.dataset.i;i>=2&&st.mus.q.splice(i,1)};
ACT["mus-adds"]=()=>{st.mus.store.push({n:"",ab:"",tgt:"",ef:0,pen:0,y:N(st.info&&st.info.year)||1220,s:"Spring"})};
ACT["mus-rms"]=b=>{st.mus.store.splice(+b.dataset.i,1)};
{const W=sSpells;sSpells=function(){
 const out=W.apply(this,arguments);
 try{
  if(!musOn(st))return out;
  M(st).q.length<2&&(st.mus.q=st.mus.q.concat(["",""]).slice(0,2));
  const blk=buildBlock(),i=String(out).indexOf('id="s-hedge-known"');
  if(i>=0){const j=out.indexOf("</section>",i);if(j>0)return out.slice(0,j)+blk+out.slice(j)}
  return out+section(7,"s-hedge-known","Hedge Magic: Known Effects","The Arts, spells and workings of the character’s magical tradition. Each one can be used from the Play tab.",blk);
 }catch(z){console.error(z);return out}
}}

/* ---------------------------------------------------------------- Play: the etin-mod switch (RM pp. 83-84) */
function tollLines(){const m=PM(),L=[];m.tollF&&FATIGUE_PEN[Math.min(4,m.tollF)]&&L.push({l:`Deprivation toll: ${FATIGUE_LV[m.tollF]}`,v:FATIGUE_PEN[Math.min(4,m.tollF)]||0,ref:"RM p. 84"});
 m.tollW&&WOUND_PEN[m.tollW]&&L.push({l:`Deprivation toll: ${WOUND_NAME[m.tollW]} Wound`,v:WOUND_PEN[m.tollW],ref:"RM p. 84"});return L}
function revert(why){
 const m=PM();if(!m.etin)return;
 m.etin=!1;const bits=[why];
 m.ut.on&&!m.ut.done&&bits.push(endRitual(!0));
 if(m.tollF){applyAction({act:"fat",n:m.tollF,long:!0});bits.push(`The human form takes ${plural(m.tollF,"long-term Fatigue level")} from the deprivation`)}
 if(m.tollW){const t=P();t.w[m.tollW]=N(t.w[m.tollW])+1;t.deprW=m.tollW;bits.push(`and a ${WOUND_NAME[m.tollW]} Wound`)}
 m.tollF=0;m.tollW="";
 toast(bits.filter(Boolean).join(". ")+" (RM p. 84).","info");
}
function enter(){const m=PM();m.etin=!0;toast(`Etin-mod: Size ${sgn(etinSize(st))}. Deprivation Ease Factor ${3+m.hrs} at the end of the hour (RM pp. 83–84).`,"info")}
document.addEventListener("click",ev=>{
 const b=ev.target&&ev.target.closest&&ev.target.closest("[data-m412]");if(!b||!inPlay()||!musOn(st))return;
 ev.preventDefault();const m=PM(),k=b.dataset.m412;
 try{
  if("etin"===k)m.etin?revert("Back in human form"):enter();
  else if("hour0"===k){m.hrs=0;toast("More than an hour in human form: the next Deprivation Ease Factor is 3 again (RM p. 84).","info")}
  else if("gather"===k)gather();
  else if("end"===k)toast(endRitual(!1),"info");
  else if("store"===k)storeRitual();
  else if("clear"===k){m.ut=sanPlay({}).ut;toast("Ritual record cleared.","info")}
  else if("rel"===k||"off"===k){const i=+b.dataset.i,s=M().store[i];if(s){M().store.splice(i,1);
   if("off"===k){const w=Math.floor(s.ef/10);w&&applyAction({act:"warp",n:w});toast(`${s.n||"The effect"} goes off by itself on its targets. ${plural(w,"Warping Point")} (one per 10 of its Ease Factor ${s.ef}; RM p. 91).`,"bad")}
   else toast(`${s.n||"The effect"} is released from the gandur against ${s.tgt||"its chosen targets"}: Penetration ${s.pen} (RM p. 91).`,"ok")}}
 }catch(z){console.error(z)}
 persist();renderAll();
});
function syncEtin(){try{const m=st&&st.play&&st.play.m412;if(m&&m.etin){if(!musOn(st))m.etin=!1;else if(N(P().fat)>=5)revert("Unconscious: the etin-mod cannot sleep, so the Muspelli reverts to human form")}}catch(z){console.error(z)}}
function chip(){try{const sx=document.querySelector("#work .sx[role=group]"),ch=sx&&sx.querySelector("[data-m412=etin]");
  if(inPlay()&&musOn(st)&&sx){const on=PM().etin;
   if(!ch)sx.insertAdjacentHTML("beforeend",`<button type="button" class="sx-chip" aria-pressed="${on}" data-m412="etin" title="Human form or the giant etin-mod: every roll uses the giant’s Characteristics while it is on (RM p. 83)">${on?"Etin-mod":"Human form"}</button>`);
   else{ch.setAttribute("aria-pressed",String(on));ch.textContent=on?"Etin-mod":"Human form"}}
  else ch&&ch.remove()}catch(z){console.error(z)}}
{const R=renderAll;renderAll=function(){syncEtin();const r=R.apply(this,arguments);chip();return r}}
{const RP=renderPlay;renderPlay=function(){syncEtin();const r=RP.apply(this,arguments);chip();return r}}

/* ---------------------------------------------------------------- Play: utiseta (RM pp. 89-92) */
function curUt(){
 const x=XP(),own=Object.keys(MAB).filter(n=>sc(st,n)>0),ab=MAB[x.m412ab]&&own.includes(x.m412ab)?x.m412ab:own[0]||"";
 const d=MAB[ab]||MAB.Shapeshifter,r=mg(UR,x.m412r)!=null?x.m412r:d[1],du=mg(UD,x.m412d)!=null?x.m412d:d[2],t=mg(UT,x.m412t)!=null?x.m412t:d[3];
 /* "a Hex can be delivered at Touch or Voice Range, but the Ease Factor remains unchanged" (RM p. 96) */
 const hexR="Hex"===ab&&["Touch","Voice","Arcane Connection"].includes(r);
 const dR=hexR?0:mg(UR,r)-mg(UR,d[1]),dD=mg(UD,du)-mg(UD,d[2]),dT=mg(UT,t)-mg(UT,d[3]),xm=clamp(Math.round(N(x.m412mag)),0,30),base=clamp(Math.round(N(x.m412base)),0,99);
 return{ab,own,d,r,du,t,dR,dD,dT,xm,base,ef:Math.max(0,base+3*(dR+dD+dT+xm)),hexR};
}
/* Power Modifier: one source from each category, minimum 1 (RM pp. 90-91) */
function powerMod(u){
 const x=XP(),p=pat(st),m=M(),c=charEff(st),ch=u.d[0],fav=favored(st);
 const flaw=!!p&&rawHas(st,p[2]),c5=etinOn(st)&&N(c[ch])>=5,ab5=fav.some(n=>n!==u.ab&&isAbil(n)&&sc(st,n)>=5);
 const H_=[["auto","Best available"],["none","None"],["flaw",`Patron’s Major Flaw (+1)${flaw?"":" — not taken"}`,!flaw],["char",`Etin-mod ${ch} +5 or more (+1)${c5?"":" — no"}`,!c5],["mut","Self-mutilation to a Minor Flaw (+2)"]];
 const O_=[["auto","Best available"],["none","None"],["ab5",`Another favored Ability at 5 or more (+1)${ab5?"":" — none"}`,!ab5],["aura","A Magic aura aligned to the power or patron (+2)"]];
 const B_=[["none","None"],["wound","A Medium Wound on himself (+1)"],["might","A fatal wound on a creature with Might (+1)"],["gandur","Destroying a gandur of the patron (+2)"]];
 const L_=[["auto","Best available"],["none","None"],["has",`A gandur of the patron (+1)${m.gan.has?"":" — none"}`,!m.gan.has],["big",`A gandur with 30+ levels (+2)${m.gan.big?"":" — none"}`,!m.gan.big]];
 const pick=(v,auto,ok)=>"auto"===v?auto:ok[v]?v:"none";
 const hm=pick(x.m412hm,flaw?"flaw":c5?"char":"none",{flaw,char:c5,mut:!0}),on=pick(x.m412on,ab5?"ab5":"none",{ab5,aura:!0}),bl=pick(x.m412bl,"none",{wound:!0,might:!0,gandur:!0}),li=pick(x.m412li,m.gan.big?"big":m.gan.has?"has":"none",{has:m.gan.has,big:m.gan.big});
 const val={flaw:1,char:1,mut:2,ab5:1,aura:2,wound:1,might:1,gandur:2,has:1,big:2,none:0};
 const lines=[["Hamur",hm,H_],["Ond",on,O_],["Blot",bl,B_],["Litur",li,L_]].filter(z=>val[z[1]]).map(z=>`${z[0]} +${val[z[1]]} (${z[2].find(o=>o[0]===z[1])[1].replace(/ \(\+\d\).*$/,"")})`);
 const sum=val[hm]+val[on]+val[bl]+val[li];
 return{v:Math.max(1,sum),sum,lines,H_,O_,B_,L_,wound:"wound"===bl};
}
function utCheck(id){
 const u=curUt(),c=charEff(st),x=XP(),g=gleip(st),A=sc(st,u.ab),eff=A-g,pm=powerMod(u),au=auraFor("Magic",!0),bb=baseBotch(),cp=condPen(),ta=clamp(Math.round(N(x.m412ta)),0,9),vis=clamp(Math.round(N(x.m412vis)),0,Math.max(0,A)),pb=penBonus();
 const post=au.lines.slice();ta&&"Magic"===P().aura.realm&&post.push({l:`Aura aligned to Trolldomur (+${ta})`,v:ta,ref:"RM p. 92"});
 N(P().misc)&&post.push({l:"Storyguide modifier",v:N(P().misc),ref:"p. 7"});
 const blocked=cp.blocked||(!u.ab?"The Muspelli has no score in a Muspelli Supernatural Ability (RM pp. 95–106).":!etinOn(st)?"Utiseta is worked only in the etin-mod: switch to it in the Situation bar (RM p. 90).":eff<=0?`${u.ab} ${A} less Gleipnir ${g} is zero or less (RM p. 85).`:"");
 return mkCheck({id,title:`Utiseta: ${u.ab||"no Ability"}`,sub:`R: ${u.r}, D: ${u.du}, T: ${u.t} · Ease Factor ${u.ef}`,formula:"Characteristic + (Ability – Gleipnir) × Power Modifier + aura + stress die",
  score:[{l:`${u.d[0]} (etin-mod)`,v:N(c[u.d[0]]),ref:"RM p. 90"},{l:`(${u.ab} ${A}${g?` – Gleipnir ${g}`:""}) × Power Modifier ${pm.v}${pm.lines.length?`: ${pm.lines.join(", ")}`:" (the minimum)"}`,v:eff*pm.v,ref:"RM pp. 90–91"}],
  post:post.concat(cp.lines),die:"stress",nb:bb.nb+au.botch+vis,nbLines:bb.lines.concat(au.botchLines||[]).concat(vis?[{l:`Vis: one botch die per pawn (${vis})`,v:vis,ref:"RM p. 92"}]:[]),
  ef:u.ef,efLabel:"Utiseta Ease Factor",kind:"generic",conf:!0,blocked,
  notes:[{l:"Ease Factor",t:`Base ${u.base}${u.dR?`, Range ${u.r} ${sgn(3*u.dR)}`:u.hexR&&u.r!==u.d[1]?`, Range ${u.r} +0 (RM p. 96)`:""}${u.dD?`, Duration ${u.du} ${sgn(3*u.dD)}`:""}${u.dT?`, Target ${u.t} ${sgn(3*u.dT)}`:""}${u.xm?`, ${u.xm} more magnitude${u.xm>1?"s":""} +${3*u.xm}`:""} = ${u.ef}: three per magnitude from the Ability’s ${u.d[1]}, ${u.d[2]}, ${u.d[3]} (RM pp. 90, ${u.d[4]}). It is also the effect’s level against dispelling.${"Hex"===u.ab?" Hex: put the delay modifier into the base with its sign reversed (RM p. 96).":""}`},
   {l:"Penetration",t:`Casting Total – Ease Factor ${u.ef} + Penetration ${pb.v}${pb.mult>1?` (× ${pb.mult} for connections)`:""} (RM p. 90).`},
   {l:"Gathering power",t:`Then each hour: ${u.d[0]} + ${u.ab} – Gleipnir + simple die against 9; each point over 9 counts toward ${u.ef}${vis?`, starting from ${vis} for the vis`:""}. Each hour in the etin-mod needs a Deprivation roll too (RM pp. 84, 91).`},
   {l:"Vis",t:`Up to ${A} pawns of an Art suited to the ritual (its Ability score): each starts the ritual total 1 higher and adds a botch die; lost if the ritual ends early (RM p. 92).`}],
  outcome:(r,t)=>{
   const go={l:"Begin gathering power",act:"a412begin",ef:u.ef,pen:r-u.ef+pb.v,ab:u.ab,vis,ct:r,wound:pm.wound};
   if(t&&t.botch)return{cls:"botch",head:"The ritual is broken",text:`A botch on the Casting Total ends the utiseta at once: ${plural(Math.ceil(u.ef/10),"botch")} and as many Warping Points for its Ease Factor ${u.ef} (RM p. 91).`,actions:[{l:"Apply the shortfall",act:"a412fail",ef:u.ef,acc:vis}]};
   if(r<u.ef)return{cls:"fail",head:"Not enough power",text:`${fmtN(r)} against Ease Factor ${u.ef}: the Casting Total cannot produce this effect. Ending the ritual counts the whole shortfall (RM pp. 90–91).`,actions:[{l:"End the ritual (shortfall)",act:"a412fail",ef:u.ef,acc:vis}]};
   return{cls:"ok",head:"The power can be raised",text:`${fmtN(r)} against Ease Factor ${u.ef}. Penetration ${fmtN(r-u.ef+pb.v)}. Now gather ${u.ef}${vis?` (${vis} from vis)`:""} points, an hour at a time (RM p. 91).`,actions:[go]};
  }});
}
function gather(){
 const m=PM(),u=m.ut;if(!u.on||u.done)return;
 const c=charEff(st),ch=(MAB[u.ab]||MAB.Shapeshifter)[0],g=gleip(st),A=sc(st,u.ab),cp=window.amOpt&&amOpt("musGatherNoPen")?{lines:[]}:condPen(),die=rollDie("simple").value,tot=N(c[ch])+(A-g)+sumL(cp.lines)+die,pts=Math.max(0,tot-9);
 u.acc+=pts;u.hrs+=1;
 toast(`Hour ${u.hrs}: ${ch} ${N(c[ch])} + ${u.ab} ${A-g}${cp.lines.length?` ${sgn(sumL(cp.lines))}`:""} + simple die ${die} = ${tot}: ${plural(pts,"point")}; ${u.acc} of ${u.ef}. Roll the hour’s Deprivation (RM pp. 84, 91).`,u.acc>=u.ef?"ok":"info");
}
function endRitual(forced){
 const m=PM(),u=m.ut;if(!u.on)return"";
 if(!forced&&u.acc>=u.ef){u.done=!0;return`The utiseta is complete: ${u.acc} of ${u.ef} after ${plural(u.hrs,"hour")}. Its effect takes place, or one more hour stores it in a gandur (RM p. 91).`}
 const s=Math.max(0,u.ef-u.acc),b=Math.ceil(s/10);u.on=!1;u.done=!1;
 b&&applyAction({act:"warp",n:b});
 return`The ritual ends ${forced?"when the etin-mod is lost":"early"}, ${s} short of ${u.ef}: ${plural(b,"botch")} and ${plural(b,"Warping Point")}${u.pawns?`; the vis is lost`:""}${b>=2?"; roll for Heipt":""} (RM pp. 90–92).`;
}
function storeRitual(){
 const m=PM(),u=m.ut;if(!u.on||!u.done)return;
 const x=XP(),y=N(st.info&&st.info.year)||1220,s=SEASONS.includes(x.m412season)?x.m412season:"Spring";
 M().store.push({n:cut(String(x.m412n||"")||`${u.ab} utiseta`,160),ab:u.ab,tgt:"",ef:u.ef,pen:u.pen,y,s});
 m.ut=sanPlay({}).ut;
 toast(`One more hour stores the effect in the gandur (roll that hour’s Deprivation). Release it before ${s} ${y+1}, or it goes off by itself (RM p. 91). Name its targets in Build.`,"ok");
}
/* the hour's Deprivation roll in the etin-mod (RM p. 84; DE p. 406) */
function depCheck(id){
 const m=PM(),c=charEff(st),cp=condPen(),bb=baseBotch();
 return mkCheck({id,title:"Maintain the etin-mod",sub:`Hour ${m.hrs+1}: the storyguide rolls; failures fall on the human form`,formula:"etin-mod Stamina + die vs 3 + hours",
  score:[{l:"Stamina (etin-mod)",v:N(c.Sta),ref:"RM p. 84"}],post:cp.lines.concat(tollLines()),die:stressDie(),nb:bb.nb,nbLines:bb.lines,ef:3+m.hrs,efLabel:`3 + ${plural(m.hrs,"hour")}`,kind:"generic",conf:!0,
  blocked:etinOn(st)?"":"Only in the etin-mod.",
  notes:[{l:"Rule",t:"A Deprivation roll for every hour or part of one, with the etin-mod’s Stamina. Failed rolls cost the human form long-term Fatigue, then wounds once unconscious; they penalize only these rolls while in the etin-mod. An Incapacitating Wound from it reverts the Muspelli, breaks any ritual and raises Gleipnir to its next score. Back within an hour, the Ease Factor carries on; after an hour it is 3 again (RM p. 84; DE p. 406)."}],
  outcome:r=>r>=3+m.hrs?{cls:"ok",head:"Endured",text:"The hour passes with no toll.",actions:[{l:"The hour passes",act:"a412hr",ok:1}]}:{cls:"fail",head:"The human form suffers",text:m.tollF>=5?"A deprivation wound, or a worse one (DE p. 406).":"One long-term Fatigue level, felt on taking human form (RM p. 84).",actions:[{l:"Record the toll",act:"a412hr",ok:0}]}});
}
function depHour(ok){
 const m=PM();if(!m.etin)return;m.hrs=Math.min(99,m.hrs+1);if(ok){toast(`Hour ${m.hrs} in the etin-mod passes; next Ease Factor ${3+m.hrs}.`,"ok");return}
 if(m.tollF<5){m.tollF++;toast(`Deprivation toll: ${FATIGUE_LV[m.tollF]} (long-term, for the human form).`,"bad");return}
 m.tollW={"":"L",L:"M",M:"H",H:"I",I:"I"}[m.tollW];
 if("I"===m.tollW){const s=gleip(st);M().heipt=Math.max(M().heipt,xpFor(s+1));revert(`An Incapacitating Wound from deprivation: the Muspelli reverts to human form, and Gleipnir rises to ${s+1}`)}
 else toast(`Deprivation toll: a ${WOUND_NAME[m.tollW]} Wound for the human form.`,"bad");
}

/* ---------------------------------------------------------------- Heipt (RM pp. 85-86) */
const realmFor=a=>"Divine"===a?"Dominion":"Infernal"===a?"Infernal":"Faerie";
function heiptCheck(id){
 const c=charEff(st),t=P(),ws=warpingScore(st),wp=N(t.wpGained),au=N(t.aura.lvl),cp=condPen(),bb=baseBotch();
 const R=window.amOpt&&amOpt("musHeiptAuraLore")?("None"===t.aura.realm?"Magic":"Divine"===t.aura.realm?"Dominion":t.aura.realm):realmFor(t.aura.realm),lore=`${R} Lore`;
 return mkCheck({id,title:"Heipt roll",sub:`After ${plural(wp,"Warping Point")} in one event; replaces Wizard’s Twilight`,formula:"Stamina + (Realm) Lore + stress die",
  score:[{l:"Stamina",v:N(c.Sta),ref:"RM p. 85"},{l:lore,v:sc(st,lore),ref:"RM p. 85"}],post:cp.lines,die:"stress",nb:bb.nb,nbLines:bb.lines,kind:"generic",conf:!0,blocked:wp<2?"Record the Warping Points first: Heipt is rolled when one event gives 2 or more (RM p. 85).":cp.blocked,
  ef:ws+wp+au,efLabel:"Heipt side",opp:{label:`Warping Score ${ws} + points gained ${wp} + aura ${au} + stress die (no botch)`,base:ws+wp+au,die:"stress-nb"},
  notes:[{l:"Realm",t:`${R} Lore: the emissary is a faerie valkyrie, an angel in a Divine aura, a demon in an Infernal one (RM p. 86). Muspelli gain no Virtues or Flaws from Warping (RM p. 85).`}],
  outcome:(r,k)=>{const o=k&&k.opp?k.opp.total:ws+wp+au,won=!(k&&k.botch)&&r>=o;
   return won?{cls:"ok",head:"Heipt avoided",text:`${fmtN(r)} against ${fmtN(o)}: only the Warping Points remain (RM p. 86).`}:
    {cls:"fail",head:"The gods send an emissary",text:`${fmtN(r)} against ${fmtN(o)}. A ${"Divine"===t.aura.realm?"angel":"Infernal"===t.aura.realm?"demon":"valkyrie"} of Might ${5*ws} (five times the Warping Score) fights the Muspelli alone. Win: claim its vis, or consume it for a gipt. Lose (incapacitated or killed; the wounds are glamour): a gleipnir (RM p. 86).`,
     actions:[{l:`Gipt: −${wp} Heipt, +${2*wp} XP`,act:"a412gipt",n:wp},{l:`Gleipnir: +${2*wp} Heipt Points`,act:"a412gleip",n:wp}]}}});
}

/* ---------------------------------------------------------------- summoning the jotun patron (RM pp. 92-94) */
const SUMM=[["open","Opening the Gift"],["sac","Sacrifice of power: the patron’s Flaw"],["adv","Advice only"],["teach","A season’s teaching"],["etin","Improving the etin-mod"]];
const INIT=[[15,"A new Quality (15)"],[18,"Size +1 to +5, a Characteristic up to +5, a natural weapon, or a Minor Virtue (18)"],[30,"Size or a Characteristic beyond +5, or a Major Virtue (30)"]];
function summonCheck(id){
 const x=XP(),c=charEff(st),k=SUMM.some(s=>s[0]===x.m412sp)?x.m412sp:"adv",ws=warpingScore(st),lore=muspLore(st),au=auraFor("Magic",!0),bb=baseBotch(),ta=clamp(Math.round(N(x.m412ta)),0,9);
 const site=("Magic"===P().aura.realm?N(P().aura.lvl):0)+("Magic"===P().aura.realm?ta:0);
 const sq=clamp(Math.round(N(x.m412sq)),0,99),ief=[15,18,30].includes(N(x.m412ief))?N(x.m412ief):15,isb=clamp(Math.round(N(x.m412isb)),0,99);
 const ef={open:clamp(Math.round(N(x.m412sef)),0,999),sac:15-ws,adv:9,teach:Math.max(9,6+sq),etin:ief}[k];
 const post="open"===k||"sac"===k?au.lines.slice():"etin"===k?[{l:"Initiation Script Bonus",v:isb,ref:"RM p. 94"}]:[];
 const die="adv"===k||"teach"===k;
 return mkCheck({id,title:`Summon the patron: ${SUMM.find(s=>s[0]===k)[1]}`,sub:"About an hour at a sacred site, with an assistant; once a year",formula:`Intelligence + Muspelli Lore + ${"open"===k||"sac"===k?"aura":"etin"===k?"Script Bonus":"stress die"}`,
  score:[{l:"Intelligence",v:N(c.Int),ref:"RM p. 93"},{l:"Muspelli Lore",v:lore,ref:"RM p. 93"}],post,die:die?"stress":"none",nb:die?bb.nb:0,nbLines:die?bb.lines:[],ef,efLabel:"Summoning Ease Factor",kind:"generic",conf:!0,
  blocked:site<3?`The sacred site needs a Magic aura of 3 or more, Trolldomur alignment included (now ${site}; RM p. 93).`:"",
  notes:[{l:"Ease Factor",t:{open:"Opening: as the Introduction gives for the novice’s prior training (RM p. 93).",sac:`15 – Warping Score ${ws}: success brings the ordeal and the patron’s Major Flaw, extra and without points (RM p. 94).`,adv:"Advice outside a season of teaching: 9 (RM p. 94).",teach:"6 + the Source Quality wanted, at least 9: the Aspect teaches a favored Ability or Muspelli Lore for a season (RM p. 94).",etin:"By the change wanted; every Initiation of the etin-mod has an intrinsic +3, included in its Script Bonus (RM p. 94)."}[k]},
   {l:"Botch",t:`${die?"":"The total has no die, but a stress die is still rolled for a botch: use the button. "}A botch sends a servant of the gods as a failed Heipt roll does, and a Warping Point for each zero (RM p. 93).`}],
  outcome:(r,t)=>{
   if(t&&t.botch){const z=t.die&&t.die.botches||1;return{cls:"botch",head:"The gods notice",text:`A servant of the gods comes, as for a failed Heipt roll; ${plural(z,"Warping Point")} (RM p. 93).`,actions:[{l:`Record ${plural(z,"Warping Point")}`,act:"warp",n:z},{l:"Gipt (won the fight)",act:"a412gipt",n:z},{l:"Gleipnir (lost it)",act:"a412gleip",n:z}]}}
   const ok=r>=ef,acts=die?[]:[{l:"Roll the stress die for a botch",act:"a412sbotch"}];
   ok&&"sac"===k&&pat(st)&&!rawHas(st,pat(st)[2])&&acts.push({l:`Add ${pat(st)[2]}`,act:"a412flaw"});
   return{cls:ok?"ok":"fail",head:ok?"The patron answers":"The patron does not come",text:`${fmtN(r)} against ${ef}.`,actions:acts}}});
}

{const G=getCheck;getCheck=function(id){
 if("r412:ut"===id)return musOn(st)?utCheck(id):null;
 if("r412:dep"===id)return musOn(st)?depCheck(id):null;
 if("r412:heipt"===id)return musOn(st)?heiptCheck(id):null;
 if("r412:summon"===id)return musOn(st)?summonCheck(id):null;
 return G.apply(this,arguments);
}}
{const AA=applyAction;applyAction=function(d){
 if(!d||"string"!=typeof d.act||!/^a412/.test(d.act))return AA.apply(this,arguments);
 try{
  const m=PM();
  if("a412begin"===d.act){m.ut={on:!0,done:!1,n:"",ab:MAB[d.ab]?d.ab:"",ef:clamp(N(d.ef),0,999),acc:clamp(N(d.vis),0,99),hrs:0,pen:clamp(N(d.pen),-999,999),pawns:clamp(N(d.vis),0,99)};
   if(!0===d.wound||"true"===d.wound){const t=P();t.w.M=N(t.w.M)+1}
   toast(`Gathering ${m.ut.ef} points${m.ut.pawns?`, ${m.ut.pawns} from vis`:""}. Gather an hour at a time (RM p. 91).${!0===d.wound||"true"===d.wound?" Medium Wound recorded (Blot).":""}`,"info")}
  else if("a412fail"===d.act){m.ut={on:!0,done:!1,n:"",ab:"",ef:clamp(N(d.ef),0,999),acc:clamp(N(d.acc),0,99),hrs:0,pen:0,pawns:clamp(N(d.acc),0,99)};toast(endRitual(!1),"bad")}
  else if("a412hr"===d.act)depHour(1===d.ok||"1"===d.ok);
  else if("a412gipt"===d.act){const n=Math.max(0,N(d.n));M().heipt=Math.max(0,M().heipt-n);toast(`Gipt: ${2*n} experience points for any of the Supernatural Abilities, and ${n} Heipt Points off Gleipnir, now ${gleip(st)} (RM p. 86).`,"ok")}
  else if("a412gleip"===d.act){const n=Math.max(0,N(d.n));M().heipt+=2*n;toast(`Gleipnir: +${2*n} Heipt Points; Gleipnir ${gleip(st)} (RM p. 86).`,"bad")}
  else if("a412sbotch"===d.act){const bb=baseBotch(),r=rollDie("stress",bb.nb);
   if(r.botch){applyAction({act:"warp",n:r.botches});toast(`Botch: the gods send a servant, as for a failed Heipt roll; ${plural(r.botches,"Warping Point")} (RM p. 93). Settle the fight with the Heipt roll’s gipt or gleipnir.`,"bad")}
   else toast(r.zero?"A zero, but no botch.":`No botch (the die shows ${r.value}).`,"ok")}
  else if("a412flaw"===d.act){const p=pat(st);p&&!rawHas(st,p[2])&&(st.vf.push({n:p[2],kind:"F",free:!0}),toast(`${p[2]} added as an extra Flaw that gives no points (RM p. 94).`,"info"))}
  persist();
 }catch(z){console.error(z)}
}}

/* ---------------------------------------------------------------- Play: the Hedge tab panel */
function musPanel(){
 const e=st,x=XP(),m=PM(),p=pat(e),g=gleip(e),u=curUt(),pm=powerMod(u),c=charEff(e),et=etinOn(e);
 const rowFor=id=>{const k=getCheck(id);return k?row(id,H(k.title),H(k.sub||k.formula),k.blocked?"—":scoreText(k),k):""};
 const own=u.own.map(n=>[n,`${n} ${sc(e,n)}${g?` (${sc(e,n)-g} with Gleipnir)`:""}`]);
 const y=N(e.info&&e.info.year)||1220;
 const held=M().store.map((s,i)=>{const due=y>=s.y+1;return`<li>${H(s.n||"Unnamed")}${s.ab?` (${H(s.ab)})`:""}${s.tgt?` against ${H(s.tgt)}`:""}: Ease Factor ${s.ef}, Penetration ${s.pen}; made ${s.s} ${s.y}, goes off by itself in ${s.s} ${s.y+1}${due?" — <b>due this year or overdue</b>":""}. <button type="button" class="btn small" data-m412="rel" data-i="${i}">Release</button> <button type="button" class="btn small" data-m412="off" data-i="${i}">It went off by itself</button></li>`}).join("");
 const q=M().q.filter(Boolean),wq=q.filter(n=>QBY[n][3]),br=sc(e,"Brawl");
 const wpn=wq.map(n=>{const w=QBY[n][3];return`<tr><td>${H(n)}</td><td class="n">${sgn(N(c.Qik)+w[0]-encumbrance())}</td><td class="n">${sgn(N(c.Dex)+br+w[1])}</td><td class="n">${sgn(N(c.Qik)+br+w[2])}</td><td class="n">${null==w[3]?"—":sgn(N(c.Str)+w[3])}</td></tr>`}).join("");
 const ut=m.ut;
 return`<div class="pane-h"><h3>Muspelli magic</h3><p class="note">${p?`${H(M().pat)}’s Muspelli. `:""}Gleipnir ${g}${g?": every Supernatural Ability is ${g} lower when used":""}. ${et?`In the etin-mod: Size ${sgn(etinSize(e))}, rolls use its Characteristics, Soak includes its +3, social rolls –6, General Flaws are gone.`:"In human form."} The aura is the Situation’s (utiseta is magical; RM p. 90).</p></div>
 <div class="card mus-play"><h4>Etin-mod</h4><div class="acts"><button type="button" class="btn small" data-m412="etin">${et?"Return to human form":"Take the etin-mod"}</button>${!et&&m.hrs?`<button type="button" class="btn small" data-m412="hour0">An hour has passed in human form</button>`:""}</div>
  <div class="acts">${rowFor("r412:dep")}</div>
  <p class="note">${plural(m.hrs,"hour")} so far; toll waiting for the human form: ${m.tollF?FATIGUE_LV[m.tollF]:"none"}${m.tollW?`, ${WOUND_NAME[m.tollW]} Wound`:""}.${q.length?` Qualities: ${q.map(H).join(", ")}${q.includes("Tireless")?" (track the two extra Fatigue levels yourself)":""}.`:""}</p>
  ${wpn?`<div class="tbl-wrap"><table class="lt"><thead><tr><th>Natural weapon (Brawl ${br})</th><th class="n">Init</th><th class="n">Atk</th><th class="n">Dfn</th><th class="n">Dam</th></tr></thead><tbody>${wpn}</tbody></table></div><p class="note">Totals before the die, with ${et?"the etin-mod’s":"the human form’s"} Characteristics (RM p. 84; DE pp. 393–394).</p>`:""}</div>
 <div class="card mus-play"><h4>Utiseta</h4><div class="fields">${own.length?pkSel("m412ab",own,u.ab,"Ability"):'<p class="note">No score yet in a Muspelli Supernatural Ability.</p>'}
  <label class="f"><span>Base Ease Factor (RM p. ${u.d[4]})</span>${numIn("x.m412base",' min="0" max="99"')}</label>
  ${pkSel("m412r",UR.map(r=>[r[0],r[0]]),u.r,"Range")}${pkSel("m412d",UD.map(r=>[r[0],r[0]]),u.du,"Duration")}${pkSel("m412t",UT.map(r=>[r[0],r[0]]),u.t,"Target")}
  <label class="f"><span>More magnitudes (size, senses, other changes)</span>${numIn("x.m412mag",' min="0" max="30"')}</label>
  ${pkSel("m412hm",pm.H_,x.m412hm,"Hamur (shape)")}${pkSel("m412on",pm.O_,x.m412on,"Ond (power)")}${pkSel("m412bl",pm.B_,x.m412bl,"Blot (sacrifice)")}${pkSel("m412li",pm.L_,x.m412li,"Litur (gandur)")}
  <label class="f"><span>Vis pawns (up to ${sc(e,u.ab)})</span>${numIn("x.m412vis",` min="0" max="${Math.max(0,sc(e,u.ab))}"`)}</label>
  <label class="f"><span>Trolldomur alignment of the aura</span>${numIn("x.m412ta",' min="0" max="9"')}</label></div>
  <p class="note">Ease Factor ${u.ef}; Power Modifier ×${pm.v}.</p>
  <div class="acts">${rowFor("r412:ut")}</div>
  ${ut.on?`<p class="note">${ut.done?"Complete":"Gathering"}: ${ut.acc} of ${ut.ef} after ${plural(ut.hrs,"hour")}${ut.pawns?` (${ut.pawns} from vis)`:""}; Penetration ${ut.pen}.</p>
  <div class="acts">${ut.done?`<label class="f"><span>Name for the gandur</span><input type="text" data-pk="x.m412n" value="${H(x.m412n)}"></label>${pkSel("m412season",SEASONS.map(s=>[s,s]),x.m412season,"Season")}<button type="button" class="btn small" data-m412="store">Store in the gandur (one more hour)</button>`:`<button type="button" class="btn small" data-m412="gather">Gather an hour</button>`}<button type="button" class="btn small" data-m412="end">${ut.done?"Let it take effect":"End the ritual"}</button><button type="button" class="btn small" data-m412="clear">Clear</button></div>`:""}
  <ul class="rnotes"><li>Range, Duration and Target can be ones usually kept for rituals, with no vis: Ranges ${UR.map(r=>r[0]).join(", ")}; Durations ${UD.map(r=>r[0]).join(", ")}; Targets ${UT.map(r=>r[0]).join(", ")} (RM p. 90).</li>
  <li>Two utiseta from different Muspelli on one target: only the higher Casting Total applies (RM p. 89). A completed utiseta in a Faerie aura of Ease Factor 5 × its level, a Magic aura of 10 ×, or an Infernal aura of 20 × weakens it by 1; a lost point of Magic aura becomes Trolldomur alignment (RM p. 92).</li></ul></div>
 <div class="card"><h4>Heipt</h4><div class="acts">${rowFor("r412:heipt")}</div><p class="note">Warping Score ${warpingScore(e)}; Heipt Points ${M().heipt}, Gleipnir ${g}.</p></div>
 <div class="card"><h4>Summoning the patron</h4><div class="fields">${pkSel("m412sp",SUMM,x.m412sp,"Purpose")}
  ${"open"===x.m412sp?`<label class="f"><span>Opening Ease Factor</span>${numIn("x.m412sef",' min="0" max="999"')}</label>`:""}${"teach"===x.m412sp?`<label class="f"><span>Source Quality wanted</span>${numIn("x.m412sq",' min="0" max="99"')}</label>`:""}
  ${"etin"===x.m412sp?pkSel("m412ief",INIT.map(r=>[r[0],r[1]]),x.m412ief,"Change")+`<label class="f"><span>Script Bonus (with the intrinsic +3)</span>${numIn("x.m412isb",' min="0" max="99"')}</label>`:""}</div>
  <div class="acts">${rowFor("r412:summon")}</div></div>
 ${held?`<div class="card"><h4>Held in the gandur</h4><ul class="rnotes">${held}</ul><p class="note">One effect a round; wounds and Fatigue do not affect releasing it (RM pp. 89, 91).</p></div>`:""}`;
}
{const T=tabHedge;tabHedge=function(){
 let base=T.apply(this,arguments);
 try{if(musOn(st)){/^\s*<p class="note">[^<]*<\/p>\s*$/.test(base)&&(base="");base=musPanel()+base}}catch(z){console.error(z)}
 return base;
}}
window.amOptAdd&&amOptAdd([
 {id:"musGleipDef",grp:"home",def:!1,by:"ours",l:"Muspelli: Gleipnir lowers magical defenses too",x:"Gleipnir lowers a Supernatural Ability “whenever it is used”. By default the always-on magical defenses use the full score; with this on they use the score less Gleipnir.",ref:"RM pp. 9, 85"},
 {id:"musGatherNoPen",grp:"home",def:!1,by:"ours",l:"Muspelli: wounds and Fatigue do not lower gathering rolls",x:"The etin-mod suffers wound and Fatigue penalties from other sources as normal, so by default they lower the hourly gathering roll. Kotkill’s worked example counts none from the wound he inflicts on himself; this follows the example.",ref:"RM pp. 84, 91"},
 {id:"musHeiptAuraLore",grp:"home",def:!1,by:"ours",l:"Muspelli: Heipt uses the aura’s Realm Lore",x:"By default the Heipt roll uses the Lore of the emissary’s realm: Faerie for a valkyrie, Dominion for an angel, Infernal for a demon. With this on it uses the Lore of the aura’s realm (Magic Lore where there is none).",ref:"RM pp. 85–86"}]);
