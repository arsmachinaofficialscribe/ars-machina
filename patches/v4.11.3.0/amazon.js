/* ================================================================
   v4.11.3.0  The Amazon remainder (Rival Magic pp. 18-21, 27, 30-31)
   Weapons and armor, the Consonants' defenses in play, Arts in the Seasons tab (teaching and
   contemplation), Symbolic Understanding, Martial Connection to Magic, Opening an apprentice in
   the Seasons tab, the two Initiations, and notes for the modified Virtues and Flaws.
   ================================================================ */

/* ---------------------------------------------------------------- weapons and armor (RM pp. 20-21) */
/* "a labrys has the same combat stats as an axe, a sagaris as a pole axe, a Scythian bow as a short bow,
   a pelta as a round shield, and Amazonian armor is just like full metal reinforced leather armor" (RM p. 21) */
[["Labrys","Axe"],["Sagaris","Pole Axe"],["Pelta","Shield, Round"],["Scythian Bow","Bow, Short"]].forEach(([n,b])=>{
 const w=WEAPON_BY[b];if(!w||WEAPON_BY[n])return;const r=Object.assign({},w,{n,src:"RM",p:20});WEAPONS.push(r);WEAPON_BY[n]=r;
 "undefined"!=typeof INV_WCOST&&INV_WCOST[b]&&(INV_WCOST[n]=INV_WCOST[b]);
});
ARMOR["Amazonian Armor"]||(ARMOR["Amazonian Armor"]=[null,null,ARMOR["Metal Reinf Leather"][2],ARMOR["Metal Reinf Leather"][3]]);
"undefined"!=typeof INV_ACOST&&(INV_ACOST["Amazonian Armor"]=INV_ACOST["Metal Reinf Leather"]);

/* ---------------------------------------------------------------- the Consonants' magical defenses (RM pp. 9-12, 31) */
window.amDefTxt=(e,sc,txt)=>has(e,"No Magical Defenses")?"none (No Magical Defenses, RM p. 12)":`+${Math.ceil(sc/5)*(has(e,"Greater Magical Defenses")?2:1)}${has(e,"Greater Magical Defenses")?" (doubled: Greater Magical Defenses)":""}: ${H(txt)}`;
{const HD=hedgeDefenses;hedgeDefenses=function(){
 const r=HD.apply(this,arguments);
 try{
  if(!amzOn(st)||!r||r.none)return r;
  const m=has(st,"Greater Magical Defenses")?2:1,o={list:(r.list||[]).slice(),none:!1,mult:Math.max(N(r.mult)||1,m)};
  AMZ().con.forEach(([k,n])=>{const s=AMZ().art(st,k);s>0&&o.list.push([`${n} (Amazon Art ${s})`,AMZ().def(k),Math.ceil(s/5)*m])});
  return o;
 }catch(z){console.error(z);return r}
}}

/* ---------------------------------------------------------------- Amazon Arts in the Seasons tab (RM p. 27) */
const isVow=k=>AMZ().vow.some(a=>a[0]===k);
const artName=t=>AMZ().name(String(t).slice(4));
{const T=seaTargets;seaTargets=function(e){const r=T.apply(this,arguments);try{amzOn(e)&&AMZ().vow.concat(AMZ().con).forEach(([k,n])=>r.push(["amz:"+k,`${n} (Amazon Art)`]))}catch(z){}return r}}
{const S=seaTgtScore;seaTgtScore=function(e,t){if(t&&String(t).startsWith("amz:")&&AMZ()){const k=t.slice(4);return{score:AMZ().art(e,k),kind:"amz",name:AMZ().name(k)}}return S.apply(this,arguments)}}
{const A=seaAddXp;seaAddXp=function(e,t,s){if(t&&String(t).startsWith("amz:")){if(!s)return;const k=t.slice(4);e.amz=e.amz||{};e.amz.pxp=e.amz.pxp||{};e.amz.pxp[k]=N(e.amz.pxp[k])+N(s);return}return A.apply(this,arguments)}}
{const C=seaCapGain;seaCapGain=function(e,t,s,a){
 if(t&&String(t).startsWith("amz:")&&AMZ()){if(null==a||""===a)return s;const k=t.slice(4),x0=AMZ().xp(e,k),cap=N(a);
  for(let g=s;g>0;g--){const f=artFromXp(x0+g);if(f.score<cap||f.score===cap&&0===f.left)return g}return 0}
 return C.apply(this,arguments);
}}
"undefined"!=typeof SEA_KEY_NAMES&&(SEA_KEY_NAMES.amz="Amazon Arts");
SEA_ACTS[0]&&SEA_ACTS[0][1]&&!SEA_ACTS[0][1].some(a=>"amzcont"===a[0])&&SEA_ACTS[0][1].push(["amzcont","Contemplation (an Amazon Art)"]);
window.amSeaActVis=act=>{
 if("amzcont"===act)return amzOn(st);
 if("openarts"===act&&amzOn(st))return!0;
 return isMagus()||!(SEA_LAB.includes(act)||"vis"===act);
};
const seaBlank=()=>({ok:!0,why:[],lines:[],title:"",fam:null,apply:()=>{},touch:[],parts:[]});
const seaIn=(t,k,lbl,ph)=>`<label class="f"><span>${lbl}</span><input type="text" data-pk="sea.${k}" value="${H(t[k]??"")}"${ph?` placeholder="${H(ph)}"`:""}></label>`;
const seaNum=(t,k,lbl)=>`<label class="f"><span>${lbl}</span><input type="number" data-pk="sea.${k}" data-num min="0" value="${H(t[k]??"")}"></label>`;
const seaChk=(t,k,lbl)=>`<label class="chk"><input type="checkbox" data-pk="sea.${k}"${t[k]?" checked":""}>${lbl}</label>`;
const seaSelH=(t,k,lbl,L)=>`<label class="f"><span>${lbl}</span><select data-pk="sea.${k}"><option value="">Choose…</option>${L.map(([a,b])=>`<option value="${H(a)}"${String(t[k]??"")===String(a)?" selected":""}>${H(b)}</option>`).join("")}</select></label>`;
const martial=e=>e.abil.filter(a=>a.n&&"Martial"===(ABIL_INFO[a.n]||{}).cat);
/* Contemplation: "Source Quality 4 + Magic Aura", a season casting her incantations in that Art (RM p. 27) */
function contPlan(e,t){
 const a=seaBlank(),bad=m=>{a.ok=!1;a.why.push(m)};a.title="Contemplation";
 if(!amzOn(e))return bad("Contemplation is for an Amazon sorceress (RM p. 27)."),a;
 const tg=t.tgt&&String(t.tgt).startsWith("amz:")?t.tgt:"";if(!tg)return bad("Choose the Amazon Art."),a;
 const k=tg.slice(4),au=N(e.amz&&e.amz.aura),q=4+au,known=(e.amz.spells||[]).some(s=>s.v===k||s.c===k);
 known||bad(`She needs an incantation in ${artName(tg)} to cast through the season (RM p. 27).`);
 a.parts=[{l:"Contemplation",v:4,ref:"RM p. 27"},{l:"Temple aura",v:au,ref:"RM p. 27"}];a.gain=q;a.tgt=tg;a.title=`Contemplation — ${artName(tg)}`;
 a.lines.push(`${artName(tg)}: +${q} experience.`,"An uninterrupted season in her temple, casting her incantations in this Art in a trance (RM p. 27).");
 a.touch=["amz"];a.apply=x=>seaAddXp(x,tg,q);
 return a;
}
/* Opening an apprentice to the Amazon Arts: an Alala Zoi Temple Total of twice the Opening Ease Factor (RM p. 30) */
function amzOpenPlan(e,t){
 const a=seaBlank(),bad=m=>{a.ok=!1;a.why.push(m)},o=amOpenEFof(t.oSum,t.oMi,t.oMa,!!t.oOpen),au=N(e.amz&&e.amz.aura),tt=AMZ().tt(e,"Al","Zo",au),who=String(t.who||"").trim()||"the apprentice";
 a.title=`Opened ${who} to the Amazon Arts`;a.parts=[];
 if(!has(e,"The Gift"))bad("The mistress must have The Gift (RM p. 6).");
 if(!o.ef)a.lines.push(`${who} has no Supernatural Ability or Art scores: at the end of the season she has 0 in the eight Arts (RM p. 30).`);
 else{a.lines.push(`Alala Zoi Temple Total ${tt} (temple aura ${au}) against Opening Ease Factor ${o.ef}: ${efText(o)} (RM pp. 6, 30).`);
  tt<2*o.ef?bad(`The Temple Total must reach twice the Opening Ease Factor, ${2*o.ef} (RM p. 30).`):a.lines.push(tt>=4*o.ef?`${tt} is at least four times it (${4*o.ef}): she keeps her Supernatural Abilities (RM p. 30).`:`Under four times it (${4*o.ef}): her Supernatural Abilities are lost, with their Virtues and Flaws (RM pp. 7, 30).`)}
 o.op&&a.lines.push("Arts of another tradition, Hermetic or hedge, are lost (RM p. 30).");
 a.lines.push("A season for mistress and apprentice. The apprentice raises no Arcane Ability or Art until she has Amazonian Chant 1 (RM p. 30).");
 return a;
}
const STUDY_SU=["teacher","amzcont"],STUDY_MC=["book","teacher","training","practice","adventure"];
function seaAmzAfter(e,t,a){
 const act=t.act,tg=String(a.tgt||t.tgt||"");
 const bad=m=>{a.ok=!1;a.why.push(m)};
 if(tg.startsWith("amz:")){
  a.touch=[...new Set((a.touch||[]).concat("amz"))];
  if(["book","vis","worship"].includes(act))bad("Amazon Arts are taught or contemplated, never read from books or studied from vis (RM p. 27).");
  if("training"===act||"practice"===act)bad("Arts cannot be trained or practised; a sorceress contemplates them instead (RM p. 27; DE p. 378).");
  if("teacher"===act&&""!==String(t.tScore??"").trim()&&N(t.tScore)<5)bad("A teacher needs a score of at least 5 in an Art (DE p. 378).");
  "teacher"===act&&a.lines.push("Both teacher and student are Gifted: –3 for each Gift on the Source Quality, unless they are used to each other or the teacher is a spirit that overcame the Sacred Sickness (RM pp. 27, 30).");
 }
 if(amzOn(e)&&"book"===act&&tg.startsWith("ab:")&&"Arcane"===(ABIL_INFO[(seaTgtScore(e,tg).row||{}).n||tg.slice(3)]||{}).cat)bad("A sorceress cannot read books to raise Arcane Abilities (RM p. 27).");
 if(!a.ok||!N(a.gain))return a;
 const gain=N(a.gain),ap=a.apply;
 if(tg.startsWith("amz:")&&isVow(tg.slice(4))&&has(e,"Symbolic Understanding")&&STUDY_SU.includes(act)){
  const oth=AMZ().vow.map(v=>v[0]).filter(k=>k!==tg.slice(4));
  a.lines.push(`Symbolic Understanding: +1 experience in ${oth.map(k=>AMZ().name(k)).join(" and ")} (RM p. 19).`);
  a.apply=x=>{ap(x);oth.forEach(k=>seaAddXp(x,"amz:"+k,1))};
 }
 if(has(e,"Martial Connection to Magic")&&STUDY_MC.includes(act)&&gain>=2&&tg.startsWith("ab:")){
  const nm=(seaTgtScore(e,tg).row||{}).n||tg.slice(3),cat=(ABIL_INFO[nm]||{}).cat,ap2=a.apply;
  if("Martial"===cat){a.lines.push("Martial Connection to Magic: +1 experience in Finesse (one a season at most; RM p. 18).");a.apply=x=>{ap2(x);seaAddXp(x,"ab:Finesse",1)}}
  else if("Finesse"===nm){const L=martial(e),pick=L.find(b=>abilLabel(b)===t.mcAb)||L.slice().sort((p,q)=>ablCalc(e,q).score-ablCalc(e,p).score)[0];
   pick?(a.lines.push(`Martial Connection to Magic: +1 experience in ${abilLabel(pick)} (RM p. 18).`),a.apply=x=>{ap2(x);seaAddXp(x,"ab:"+abilLabel(pick),1)}):a.lines.push("Martial Connection to Magic: +1 experience in a Martial Ability, once she has one (RM p. 18).")}
 }
 return a;
}
{const SPn=seaPlan;seaPlan=function(e){
 const t=SP();
 if(amzOn(e)&&"openarts"===t.act)return amzOpenPlan(e,t);
 if("amzcont"===t.act)return seaAmzAfter(e,t,contPlan(e,t));
 const a=SPn.apply(this,arguments);
 try{a&&seaAmzAfter(e,t,a)}catch(z){console.error(z)}
 return a;
}}
{const F=seaForm;seaForm=function(){
 const t=SP(),act=t.act;
 try{
  if(amzOn(st)&&"openarts"===act)return seaIn(t,"who","Apprentice")+seaNum(t,"oSum","Her scores not from Virtues (sum)")+seaIn(t,"oMi","Scores from Minor Virtues","e.g. 1, 3")+seaIn(t,"oMa","Scores from Major Virtues","e.g. 2")+seaChk(t,"oOpen","Gift already Opened by another tradition (+12)");
  if("amzcont"===act)return seaSelH(t,"tgt","Art contemplated",amzOn(st)?AMZ().vow.concat(AMZ().con).map(([k,n])=>["amz:"+k,n]):[]);
 }catch(z){console.error(z)}
 let h=F.apply(this,arguments);
 try{if(has(st,"Martial Connection to Magic")&&STUDY_MC.includes(act)&&"ab:Finesse"===t.tgt){const L=martial(st).map(b=>[abilLabel(b),abilLabel(b)]);L.length&&(h+=seaSelH(t,"mcAb","Martial Connection: the Martial Ability that gains 1",L))}}catch(z){console.error(z)}
 return h;
}}

/* ---------------------------------------------------------------- the two Initiations (RM pp. 30-31) */
const INI={ch:["The Centaur’s Heart",18],lg:["The Living Goddess",30]};
addVF("The Centaur’s Heart","V","Mi","General",31);
const iniKey=()=>INI[XP().m413ini]?XP().m413ini:"ch";
function scriptCheck(id){
 const x=XP(),c=charEff(st),b=clamp(Math.round(N(x.m413isb)),0,30),rk=clamp(Math.round(N(x.m413irisk)),0,3),k=iniKey();
 return mkCheck({id,title:`Script viability: ${INI[k][0]}`,sub:`Proposed Script Bonus ${b}, risk ${rk}`,formula:"Intelligence + Amazonian Cult Lore + risk + simple die vs 9 + proposed bonus",
  score:[{l:"Intelligence",v:N(c.Int),ref:"RM p. 30"},{l:"Amazonian Cult Lore",v:ablScore(st,"Amazonian Cult Lore"),ref:"RM p. 30"},{l:"Risk Modifier",v:rk,ref:"RM p. 30"}],post:[],die:"simple",nb:0,ef:9+b,efLabel:`9 + bonus ${b}`,kind:"generic",conf:!0,
  blocked:amzOn(st)?"":"For an Amazon sorceress.",
  notes:[{l:"Rule",t:"She invents the script and lists its quests, ordeals and sacrifices; then a stress die + risk on the Extraordinary Results chart checks it for impurities (RM p. 30; DE p. 274)."}],
  outcome:r=>r>=9+b?{cls:"ok",head:"The script could work",text:`${fmtN(r)} against ${9+b}. Now check it for impurities.`,actions:[{l:"Roll for impurities",act:"a413xr",b,rk}]}:{cls:"fail",head:"The script will not work",text:`${fmtN(r)} against ${9+b}. Try a smaller bonus or a greater risk.`}});
}
function initCheck(id){
 const x=XP(),c=charEff(st),k=iniKey(),b=N(x.m413iok),rk=clamp(Math.round(N(x.m413irisk)),0,3),tl=INI[k][1];
 return mkCheck({id,title:`Initiation: ${INI[k][0]}`,sub:`Target Level ${tl}; a season in her temple, as her own mystagogue`,formula:"Presence + Amazonian Cult Lore + Script Bonus + risk (no die)",
  score:[{l:"Presence",v:N(c.Pre),ref:"RM p. 30"},{l:"Amazonian Cult Lore",v:ablScore(st,"Amazonian Cult Lore"),ref:"RM p. 30"},{l:"Amazon Script Bonus",v:Math.max(0,b),ref:"RM p. 30"},{l:"Risk Modifier",v:rk,ref:"RM p. 30"}],post:[],die:"none",nb:0,ef:tl,efLabel:"Target Level",kind:"generic",conf:!1,
  blocked:!amzOn(st)?"For an Amazon sorceress.":b<0?"Check the script first: viability, then impurities (RM p. 30).":"",
  outcome:r=>r>=tl?{cls:"ok",head:"Initiated",text:`${fmtN(r)} against Target Level ${tl}.`,actions:[{l:`Gain ${"ch"===k?"The Centaur’s Heart":"Transformed (Being)"}`,act:"a413grant",k}]}:{cls:"fail",head:"Not yet",text:`${fmtN(r)} against Target Level ${tl}.`}});
}
function amzXr(b,rk){
 const nb=1+Math.max(0,N(st.amz&&st.amz.aura))+rk,d=rollDie("stress",nb),res=xrResolve(st,rk,d.value,d.botches||0,!!d.zero,{});
 const failed=res.some(x=>"disaster"===x.key||"fail"===x.key);
 XP().m413iok=failed?-1:b;persist();renderAll();
 toast(`Impurities: stress die ${d.zero?"0":d.value} + risk ${rk} (${plural(nb,"botch die")}): ${res.map(x=>x.label+(x.text?` — ${x.text}`:"")).join("; ")}. ${failed?"The script fails.":`The script works: Amazon Script Bonus ${b} (RM p. 30).`}`,failed?"bad":"ok");
}
{const G=getCheck;getCheck=function(id){
 if("r413:script"===id)return scriptCheck(id);
 if("r413:init"===id)return initCheck(id);
 return G.apply(this,arguments);
}}
{const AA=applyAction;applyAction=function(d){
 if(!d||"string"!=typeof d.act||!/^a413/.test(d.act))return AA.apply(this,arguments);
 try{
  if("a413xr"===d.act)amzXr(clamp(Math.round(N(d.b)),0,30),clamp(Math.round(N(d.rk)),0,3));
  else if("a413grant"===d.act){const k="lg"===d.k?"lg":"ch",n="ch"===k?"The Centaur’s Heart":"Transformed (Being)";
   has(st,n)||st.vf.push({n,kind:"V",free:!0});XP().m413iok=-1;
   toast("ch"===k?"The Centaur’s Heart: horses, and horses alone, ignore her Gift, a limited Inoffensive to Animals (RM p. 31).":`Transformed (Being): she becomes a being of the Magic Realm; Magic Might ${Math.max(0,...AMZ().vow.concat(AMZ().con).map(([q])=>AMZ().art(st,q)))} (her highest Art). She no longer ages or advances, casts no more spells, and her spells become powers (RM p. 31; RoP:M p. 47).`,"ok");
   persist();renderAll()}
 }catch(z){console.error(z)}
}}

/* ---------------------------------------------------------------- the Amazon pane in Hedge magic */
function amzNotes(){
 const L=[];
 has(st,"Harnessed Magic")&&L.push("Harnessed Magic is Major for her: she can end one of her long-lasting incantations early (RM p. 18; DE p. 85).");
 has(st,"Magical Animal Companion")&&L.push("Magical Animal Companion: rites are made permanent with magical animals, so settle whether it waits to be sacrificed or is a true friend that other sorceresses will hear of (RM p. 18).");
 has(st,"The Centaur’s Heart")&&L.push("The Centaur’s Heart: horses are not troubled by her Gift (RM p. 31).");
 has(st,"Symbolic Understanding")&&L.push("Symbolic Understanding: in the Seasons tab, each season of teaching or contemplation in a Vowel adds 1 experience to the other two (RM p. 19).");
 has(st,"Martial Connection to Magic")&&L.push("Martial Connection to Magic: in the Seasons tab, 2 or more experience in a Martial Ability adds 1 to Finesse, and 2 or more in Finesse adds 1 to a Martial Ability (RM p. 18).");
 return L.length?`<ul class="rnotes">${L.map(s=>`<li>${H(s)}</li>`).join("")}</ul>`:"";
}
function amzPane(){
 const a=id=>{const t=getCheck(id);return t?row(id,t.title,t.formula,t.blocked?"—":scoreText(t),t):""},ok=N(XP().m413iok);
 return`<div class="pane-h"><h3>Amazon mysteries</h3><p class="note">Two Initiations remain from before Viea’s codification. Each takes a season in her temple, with herself as mystagogue (RM pp. 30–31).</p></div>
 <div class="card"><div class="fields">${pkSel("m413ini","Initiation",[["ch","The Centaur’s Heart (Target Level 18)"],["lg","The Living Goddess (Target Level 30)"]])}${pkNum("m413isb","Proposed Script Bonus")}${pkSel("m413irisk","Risk Modifier",[[0,"0"],[1,"+1"],[2,"+2"],[3,"+3"]])}</div>
 <div class="acts">${a("r413:script")}${a("r413:init")}</div>
 <p class="note">${ok>=0?`Script checked: Amazon Script Bonus ${ok}.`:"No script checked yet."} The Centaur’s Heart lets horses ignore her Gift. The Living Goddess makes her a magic human, Transformed (Being), with Magic Might equal to her highest Art (RM p. 31).</p>${amzNotes()}</div>`;
}
{const T=tabHedge;tabHedge=function(){
 let h=T.apply(this,arguments);
 try{amzOn(st)&&(h+=amzPane())}catch(z){console.error(z)}
 return h;
}}
