/* ================================================================
   v4.11.3.0  Common rules for non-Hermetic magic (Rival Magic pp. 6-12)
   Opening an Opened Gift, the Opening Ease Factor, learning Supernatural Abilities, favored Abilities,
   magical defenses and their rolls, Warping in Magic auras, finding vis, Potent Sorcery,
   Lesser Craft Magic, Known Wizard, and the Hermetic Virtues and Flaws a rival wizard may take.
   The Definitive Edition (DE) governs where it speaks.
   ================================================================ */
const N=v=>num(v),H=v=>esc(String(v==null?"":v));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const plural=(n,w)=>`${n} ${w}${1===n?"":"s"}`;
const opt=k=>!!(window.amOpt&&amOpt(k));
const AMZ=()=>window.amAmz||null;
const amzOn=e=>!!e&&!!AMZ()&&AMZ().on(e);
const musFav=e=>window.amMusFav&&e?amMusFav(e):null;
const musOn=e=>Array.isArray(musFav(e));
/* a Gifted wizard Opened to a Rival Magic tradition */
const rival=e=>!!e&&"magus"!==e.type&&(amzOn(e)||musOn(e));
window.amRivalWiz=rival;
const supCat=n=>"Supernatural"===(ABIL_INFO[n]||{}).cat;
const pkNum=(k,lbl,a)=>`<label class="f"><span>${lbl}</span>${numIn("x."+k,a||' min="0"')}</label>`;
const pkTxt=(k,lbl,ph)=>`<label class="f"><span>${lbl}</span><input type="text" data-pk="x.${k}" value="${H(XP()[k]??"")}"${ph?` placeholder="${H(ph)}"`:""}></label>`;
const pkSel=(k,lbl,L)=>{const v=String(XP()[k]??"");return`<label class="f"><span>${lbl}</span><select data-pk="x.${k}">${L.map(([a,b])=>`<option value="${H(a)}"${String(a)===v?" selected":""}>${H(b)}</option>`).join("")}</select></label>`};
Object.assign(XDEF,{m413osum:0,m413omi:"",m413oma:"",m413oop:!1,m413mag:1,m413vp:1,m413vl:"Magic Lore",m413ps:!1,m413psb:0,
 m413lab:"",m413lch:"Sta",m413llv:5,m413lvp:1,m413lsm:0,m413ini:"ch",m413isb:3,m413irisk:0,m413iok:-1});

/* ---------------------------------------------------------------- Virtues and Flaws (RM pp. 11-12) */
const addVF=(n,kind,sz,type,p)=>{VF_BY[n]||(VF_BY[n]={n,kind,sz,type,p,src:"RM"})};
addVF("Potent Sorcery","V","Ma","Supernatural",11);
addVF("Known Wizard","F","Ma","Story",12);
/* Hedge Magic Revised Edition (p. 12) and Rival Magic (pp. 11-12) print the same two: cite the later book, offer either */
[["Greater Magical Defenses",11],["No Magical Defenses",12]].forEach(([n,p])=>{const v=VF_BY[n];v&&"HMRE"===v.src&&Object.assign(v,{src:"RM",p,alt:["HMRE"]})});
window.vfSrcOn=(e,v)=>srcOn(e,v.src)||(v.alt||[]).some(b=>srcOn(e,b));

/* the Hermetic Virtues and Flaws a non-Hermetic Gifted character may take (RM p. 12); Amazons have their own list (RM p. 18) */
const RM12_V=/^(Gentle Gift|Mythic Blood|Cautious Sorcerer|Cyclic Magic \(Positive\)|Enduring Magic|Free Study|Harnessed Magic|Inoffensive to Animals|Personal Vis Source|Side Effect|Special Circumstances|Study Bonus)$/;
const RM12_F=/^(Blatant Gift|Necessary Condition|Painful Magic|Restriction|Short-Ranged Magic|Study Requirement|Twilight Prone|Waster of Vis|Careless Sorcerer|Cyclic Magic \(Negative\)|Deleterious Circumstances|Disorientating Magic|Susceptibility to (Divine|Faerie|Infernal) Power|Unpredictable Magic|Warped Magic|Weak Magic|Weird Magic)$/;
const isHerm=v=>/Hermetic/.test((VF_BY[v.n]||{}).type||"");
{const K=checks;checks=function(e){
 const a=K.apply(this,arguments);
 try{
  if(count(e,"Potent Sorcery")>1)a.push({ok:!1,t:"Potent Sorcery: only one version, whatever its source (RM p. 11)",g:"vf"});
  if(has(e,"Potent Sorcery")){const sa=e.abil.some(b=>supCat(b.n)&&N(b.xp)+N(b.free)+N(b.pxp)>0)||amzOn(e)||hasHedge();
   a.push({ok:sa,t:"Potent Sorcery needs a Supernatural Ability or a Hedge Art; it never affects Hermetic magic (RM p. 11)",g:"vf"})}
  if(musOn(e)){const bad=e.vf.filter(v=>v&&v.n&&isHerm(v)&&!("V"===v.kind?RM12_V:RM12_F).test(v.n)).map(v=>v.n);
   a.push({ok:!bad.length,t:`Hermetic Virtues and Flaws: only those Rival Magic lists for non-Hermetic wizards${bad.length?` (not ${[...new Set(bad)].join(", ")})`:""} (RM p. 12)`,g:"vf"});
   has(e,"Mythic Blood")&&a.push({ok:!0,t:"Mythic Blood: exchange its Minor Magical Focus for a similar Minor Virtue, such as Special Circumstances (RM p. 12)",g:"vf"})}
 }catch(z){console.error(z)}
 return a;
}}

/* ---------------------------------------------------------------- learning a Supernatural Ability (RM pp. 7, 9) */
/* the DE's penalty (p. 383) is replaced for a Gift Opened to a rival tradition: 15, or the sum of Supernatural Abilities and Arts if higher;
   a favored Ability is learned with no penalty from the others */
window.amSupLearn=(e,row,tgt,parts,isMagus)=>{
 try{
  if(isMagus||!rival(e))return;
  const name=row?row.n:String(tgt||"").slice(3).replace(/:.*$/,"");
  const i=parts.findIndex(x=>"Other Supernatural Abilities"===x.l);i>=0&&parts.splice(i,1);
  const fav=musFav(e)||[];
  if(fav.includes(name)){parts.push(opt("rmFavMin15")?{l:"Favored Ability: the Opened Gift’s 15",v:-15,ref:"RM pp. 7, 9"}:{l:"Favored Ability: no penalty for the other Supernatural Abilities",v:0,ref:"RM pp. 9, 82"});return}
  const sup=e.abil.filter(a=>a!==row&&supCat(a.n)).reduce((t,a)=>t+ablCalc(e,a).score,0),arts=amzOn(e)?AMZ().sum(e):0,s=sup+arts;
  parts.push({l:`Gift Opened: 15 or the sum of Supernatural Abilities${amzOn(e)?" and Arts":""} (${s})`,v:-Math.max(15,s),ref:"RM pp. 7, 9"});
 }catch(z){console.error(z)}
};

/* ---------------------------------------------------------------- the Opening Ease Factor (RM pp. 6-7, 30, 93) */
const numList=s=>String(s||"").split(/[,;\s]+/).filter(Boolean).map(v=>clamp(Math.round(N(v)),0,99)).slice(0,40);
function openEF(sum,mi,ma,op){
 const b=clamp(Math.round(N(sum)),0,999),a=numList(mi).map(v=>Math.max(2,v)),c=numList(ma).map(v=>Math.max(6,v));
 const tot=b+a.reduce((x,y)=>x+y,0)+c.reduce((x,y)=>x+y,0);
 return{tot,b,mi:a,ma:c,op:!!op,ef:2*tot+(op?12:0)};
}
window.amOpenEF=()=>{const x=XP();return openEF(x.m413osum,x.m413omi,x.m413oma,!0===x.m413oop||"true"===x.m413oop)};
window.amOpenEFof=openEF;
const efText=o=>`Twice ${o.tot}${o.mi.length?` (Minor-Virtue scores counted at least 2: ${o.mi.join(", ")})`:""}${o.ma.length?` (Major-Virtue scores counted at least 6: ${o.ma.join(", ")})`:""}${o.op?", +12 for a Gift already Opened":""} = ${o.ef}`;
function openCard(){
 const o=amOpenEF();
 return`<div class="card"><h4>Opening the Gift</h4><p class="note">Opening Ease Factor = twice the apprentice’s Supernatural Ability and Art scores, +12 if another tradition (the Order included) already Opened the Gift. A score from a Minor Virtue counts at least 2, from a Major Virtue at least 6 (RM p. 6).</p>
 <div class="fields">${pkNum("m413osum","Scores not from Virtues (sum)")}${pkTxt("m413omi","Scores from Minor Virtues","e.g. 1, 3")}${pkTxt("m413oma","Scores from Major Virtues","e.g. 2")}${chk("x.m413oop","Gift already Opened by another tradition (+12)")}</div>
 <p class="note"><b>Opening Ease Factor ${o.ef}</b>: ${H(efText(o))}. ${o.ef?`An Opening Total of ${o.ef} opens the Gift; above ${2*o.ef} the apprentice keeps those scores, otherwise they are lost with their Virtues and Flaws (RM p. 7). An Amazon needs an Alala Zoi Temple Total of ${2*o.ef}, and ${4*o.ef} to keep them (RM p. 30).`:"No scores: the Gift opens at the end of the season (RM p. 6)."} A master below 2 in any of the tradition’s Arts or Supernatural Abilities gives a Flaw for each, such as a Deficient Art (RM p. 7).</p></div>`;
}

/* ---------------------------------------------------------------- the Gift among wizards (RM pp. 7-8, 30) */
function giftCard(){
 const bl=has(st,"Blatant Gift"),ld=ablScore(st,"Leadership");
 return`<div class="card"><h4>The Gift among wizards</h4><ul class="rnotes">
 <li>Alliances with another Gifted wizard: ${bl?"–6 (Blatant Gift)":"–3"} to any situation roll that involves loyalty (RM p. 7).</li>
 <li>Supporters who get used to the Gift: about Leadership × 2 = ${2*ld}; ${bl?"45 years (fifteen, tripled for the Blatant Gift)":"fifteen years of everyday dealings"}, fewer for a friendly wizard who rewards them well (RM pp. 7–8).</li>
 <li>Teaching between Gifted wizards: –3 for each Gift; a master and apprentice who work at it get used to each other${amzOn(st)?" (an Amazon pair: –3, –2 after five years, –1 after ten, none at the end of the fifteen years, RM p. 30)":""} (RM pp. 8, 27).</li>
 <li>Every Gifted wizard’s magic leaves a sigil that identifies the caster (RM p. 8).</li></ul></div>`;
}

/* ---------------------------------------------------------------- finding vis (RM pp. 10-11) */
const loreOpts=()=>{const L=[["Magic Lore","Magic Lore"]];st.abil.forEach(a=>{a.n&&/(Theory|Spellcraft)$/.test(a.n)&&!L.some(x=>x[0]===a.n)&&L.push([a.n,a.n])});return L};
const loreOf=()=>{const L=loreOpts(),v=XP().m413vl;return L.some(x=>x[0]===v)?v:"Magic Lore"};
function visCheck(id){
 const c=charEff(st),cp=condPen(),bb=baseBotch(),k=id.slice(5),lo=loreOf(),pw=clamp(Math.round(N(XP().m413vp)),0,99);
 const D={vsens:["Sensing vis","Perception + Magic Sensitivity",[["Perception",c.Per],["Magic Sensitivity",ablScore(st,"Magic Sensitivity")]],Math.max(0,12-pw),`12 – ${plural(pw,"pawn")}`,"The object holds vis, or it does not."],
  vobj:["Which objects hold vis",`Perception + ${lo}`,[["Perception",c.Per],[lo,ablScore(st,lo)]],12,"12","The objects most likely to hold vis are found; whether they do is learned only by using it."],
  vwhere:["Where vis may be found",`Intelligence + ${lo}`,[["Intelligence",c.Int],[lo,ablScore(st,lo)]],15,"15","He works out what is likely to hold vis (the first fruit of the season, say); finding it is a matter of trial and error, perhaps a story."]}[k];
 if(!D)return null;
 return mkCheck({id,title:D[0],sub:"Rival Magic pp. 10–11",formula:`${D[1]} + die`,score:D[2].map(([l,v])=>({l,v:N(v),ref:"RM pp. 10–11"})),post:cp.lines,die:stressDie(),nb:bb.nb,nbLines:bb.lines,ef:D[3],efLabel:D[4],kind:"generic",conf:!0,
  blocked:"vsens"===k&&!ablScore(st,"Magic Sensitivity")?"Needs the Magic Sensitivity Ability (RM p. 10; DE p. 66).":cp.blocked,
  outcome:r=>r>=D[3]?{cls:"ok",head:"Found",text:D[5]}:{cls:"fail",head:"Nothing",text:`${fmtN(r)} against ${D[3]}.`}});
}
function visCard(){
 const a=id=>{const t=getCheck(id);return t?row(id,t.title,t.formula,t.blocked?"—":scoreText(t),t):""};
 return`<div class="card"><h4>Finding vis</h4><div class="fields">${pkNum("m413vp","Pawns in the object (sensing)")}${pkSel("m413vl","Theory or Lore",loreOpts())}</div>
 <div class="acts">${["r413:vsens","r413:vobj","r413:vwhere"].map(a).join("")}</div>
 <p class="note">Magic Sensitivity tells whether an object holds vis (Ease Factor 12 – its pawns). Without it, (tradition) Theory or Magic Lore picks the likely objects (12) or reasons where vis is to be found (15) (RM pp. 10–11).</p></div>`;
}

/* ---------------------------------------------------------------- magical defense rolls (RM pp. 9-10) */
const DEF_ROLL={immov:["Immovable Object","Str","Strength + defense – magnitude + simple die vs 9","Each round the effect controls him (usually a Rego effect in its specialty)."],
 form:["Strength of Form","Sta","Stamina + defense + simple die vs 9","To return to his natural form against a change of form (usually a Muto effect in its specialty)."],
 veil:["Veil of Secrecy","Per","Perception + defense + simple die vs 6 + magnitude","Against an effect in its specialty that learns about him: on a success it learns less, but always something useful."]};
function bestDef(kind){const d=hedgeDefenses();if(!d||d.none)return null;let b=null;(d.list||[]).forEach(x=>{if(new RegExp("^"+kind,"i").test(String(x[1]))&&(!b||x[2]>b[2]))b=x});return b}
function defCheck(id){
 const k=id.slice(5),D=DEF_ROLL[k];if(!D)return null;
 const c=charEff(st),cp=condPen(),b=bestDef(D[0]),mg=clamp(Math.round(N(XP().m413mag)),0,30),chN={Str:"Strength",Sta:"Stamina",Per:"Perception"}[D[1]];
 const score=[{l:chN,v:N(c[D[1]]),ref:"RM p. 10"},{l:b?`${D[0]} (${b[0]})`:D[0],v:b?b[2]:0,ref:"RM pp. 9–10"}];
 "immov"===k&&score.push({l:`Magnitude ${mg}`,v:-mg,ref:"RM p. 10"});
 const ef="veil"===k?6+mg:9;
 return mkCheck({id,title:D[0],sub:D[3],formula:D[2],score,post:cp.lines,die:"simple",nb:0,ef,efLabel:"veil"===k?`6 + magnitude ${mg}`:"9",kind:"generic",conf:!0,
  blocked:b?cp.blocked:`No ${D[0]} defense from the tradition’s Arts or Abilities (RM p. 9).`,
  notes:[{l:"Rule",t:"Not against Personal effects; it works even unconscious, and on friendly effects too. Only the best defense counts (RM p. 9)."}],
  outcome:r=>r>=ef?{cls:"ok",head:"immov"===k?"He shrugs it off this round":"form"===k?"Back to his own form":"The spell learns less",text:`${fmtN(r)} against ${ef}.`}:{cls:"fail",head:"No effect",text:`${fmtN(r)} against ${ef}.`}});
}
function defRollCard(){
 const d=hedgeDefenses();if(!d||d.none||!(d.list||[]).length)return"";
 const a=id=>{const t=getCheck(id);return t&&!t.blocked?row(id,t.title,t.formula,scoreText(t),t):""};
 const acts=["r413:immov","r413:form","r413:veil"].map(a).join("");
 const best=["Accelerated Expiry","Alacritous Fortune","Confounding Magics","Magical Fortitude"].map(n=>[n,bestDef(n)]).filter(x=>x[1]);
 return`<div class="card"><h4>Defense rolls</h4><div class="fields">${pkNum("m413mag","Magnitude of the effect")}</div>${acts?`<div class="acts">${acts}</div>`:""}
 ${best.length?`<p class="note">${best.map(([n,b])=>`${n} ${sgnN(b[2])} (${H(b[0])})`).join("; ")}: applied by the storyguide as the panel above describes.</p>`:""}</div>`;
}

/* ---------------------------------------------------------------- Potent Sorcery (RM p. 11) */
const psApplies=id=>{
 if(!has(st,"Potent Sorcery"))return!1;
 if("r412:ut"===id||"r411:cast"===id)return!0;
 const m=/^abil:(\d+)$/.exec(String(id||""));if(!m)return!1;const a=st.abil[+m[1]];return!!a&&supCat(a.n);
};
{const R=rollMods;rollMods=function(e){
 let h=R.apply(this,arguments);
 try{const id=P().sel||e&&e.id||"";
  if(e&&!e.blocked&&psApplies(id)){const f=`<fieldset><legend>Potent Sorcery</legend>${chk("x.m413ps","Within the Virtue’s focus (+3)")}<label class="f"><span>Shape or Material bonus (inside the focus only)</span>${numIn("x.m413psb",' min="0"')}</label></fieldset>`;
   h=h&&h.includes('<div class="mods">')?h.replace('<div class="mods">','<div class="mods">'+f):`<details class="tog rmods"><summary>Optional modifiers for this roll</summary><div class="mods">${f}</div></details>`}
 }catch(z){console.error(z)}
 return h;
}}

/* ---------------------------------------------------------------- Lesser Craft Magic (RM pp. 11-12) */
function lcmCheck(id){
 const x=XP(),c=charEff(st),sup=st.abil.filter(a=>a.n&&supCat(a.n)),nm=sup.some(a=>a.n===x.m413lab)?x.m413lab:sup[0]?sup[0].n:"",A=nm?ablScore(st,nm):0,ch=CHARS.some(([k])=>k===x.m413lch)?x.m413lch:"Sta";
 const lv=clamp(Math.round(N(x.m413llv)),0,999),pw=clamp(Math.round(N(x.m413lvp)),0,99),sm=clamp(Math.round(N(x.m413lsm)),0,99),smU=Math.min(sm,A),au=auraFor("Magic",!0);
 const post=au.lines.slice();smU&&post.push({l:`Shape and Material bonus${sm>A?` (${sm}, at most the Ability ${A})`:""}`,v:smU,ref:"RM p. 11"});
 const why=!has(st,"Lesser Craft Magic")?"Needs the Lesser Craft Magic Virtue (RM p. 11).":!nm?"Needs a Supernatural Ability to instill (RM p. 11).":lv>5*pw?`An effect of level ${lv} needs ${Math.ceil(lv/5)} pawns of vis in the material, not ${pw} (RM p. 11).`:pw>A?`At most ${A} pawns a season (the ${nm} score) (RM p. 12).`:"";
 return mkCheck({id,title:"Lesser Craft Magic",sub:`Instilling ${nm||"a Supernatural Ability"} in an object with ${plural(pw,"pawn")} of vis`,formula:"Characteristic + Supernatural Ability + aura + Shape and Material (no die)",
  score:[{l:(CHARS.find(([k])=>k===ch)||[ch,ch])[1],v:N(c[ch]),ref:"RM p. 11"},{l:nm||"Supernatural Ability",v:A,ref:"RM p. 11"}],post,die:"none",nb:0,ef:lv,efLabel:"The effect’s level",kind:"generic",conf:!1,blocked:why,
  notes:[{l:"Level",t:"The Ability’s Ease Factor is the base; each step of Range, Duration or Target adds 5 levels, and uses per day and Penetration add as for lesser enchantments (RM p. 11; DE p. 96)."},
   {l:"Botch",t:"If the power normally takes a stress die, roll one for a botch only. The work takes the craft’s usual time (RM pp. 11–12). A Muspelli cannot instill an utiseta (RM p. 12)."}],
  outcome:r=>r>=lv?{cls:"ok",head:"The item is made",text:`${fmtN(r)} against level ${lv}: the Casting Total only has to equal the level (RM p. 11).`}:{cls:"fail",head:"Beyond his skill",text:`${fmtN(r)} against level ${lv}.`}});
}
function lcmCard(){
 if(!has(st,"Lesser Craft Magic"))return"";
 const sup=st.abil.filter(a=>a.n&&supCat(a.n)).map(a=>[a.n,a.n]),t=getCheck("r413:lcm");
 return`<div class="card"><h4>Lesser Craft Magic</h4><div class="fields">${sup.length?pkSel("m413lab","Supernatural Ability",sup):""}${pkSel("m413lch","Characteristic",CHARS.map(([k,n])=>[k,n]))}${pkNum("m413llv","Effect level")}${pkNum("m413lvp","Pawns of vis in the material")}${pkNum("m413lsm","Shape and Material bonus")}</div>
 <div class="acts">${t?row("r413:lcm",t.title,t.formula,t.blocked?"—":scoreText(t),t):""}</div>
 <p class="note">For a Virtue that only affects himself (Tough, say), use a Craft total, base level 5 at Personal, Momentary, Individual (RM p. 11).</p></div>`;
}

/* ---------------------------------------------------------------- checks and the Hedge magic tab */
{const G=getCheck;getCheck=function(id){
 const s=String(id||"");
 if(/^r413:v(sens|obj|where)$/.test(s))return visCheck(s);
 if(/^r413:(immov|form|veil)$/.test(s))return hasHedge()?defCheck(s):null;
 if("r413:lcm"===s)return lcmCheck(s);
 const c=G.apply(this,arguments);
 try{if(c&&psApplies(s)&&XP().m413ps){const b=clamp(Math.round(N(XP().m413psb)),0,99);c.post=(c.post||[]).concat([{l:b?`Potent Sorcery: 3 + Shape or Material ${b}`:"Potent Sorcery",v:3+b,ref:"RM p. 11"}])}}catch(z){console.error(z)}
 return c;
}}
function rivalPane(){
 return`<div class="pane-h"><h3>Rival magic</h3><p class="note">Rules every Rival Magic tradition shares unless its chapter says otherwise (RM pp. 6–12).${has(st,"Potent Sorcery")?" Potent Sorcery: tick it under a Supernatural Ability roll’s optional modifiers when the focus applies (RM p. 11).":""}</p></div>${openCard()}${giftCard()}${visCard()}${lcmCard()}`;
}
{const T=tabHedge;tabHedge=function(){
 let h=T.apply(this,arguments);
 try{const r=defRollCard();r&&(h+=r);rival(st)&&(h+=rivalPane())}catch(z){console.error(z)}
 return h;
}}
window.amOptAdd&&amOptAdd([
 {id:"rmFavMin15",grp:"home",def:!1,by:"ours",l:"Rival Magic: a favored Ability still costs the Opened Gift’s 15",x:"A Gift Opened to a rival tradition subtracts at least 15 from the Source Quality when learning a new Supernatural Ability (RM p. 7). Favored Abilities do not subtract the other Supernatural Abilities (RM pp. 9, 82); by default they cost nothing. With this on, they still subtract 15.",ref:"RM pp. 7, 9"}]);
