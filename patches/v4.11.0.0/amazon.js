/* ================================================================
   v4.11.0.0  Amazonian sorcery
   Rival Magic (RM) pp. 17-43: the sorceress, her eight Arts, incantations and rites,
   casting, aiming, resisting, rites, the temple, the scepter, the Sacred Sickness,
   magical defences and the published spells and guidelines.
   The Definitive Edition (DE) governs where it speaks (requisites p. 311; Flaws it defines).
   ================================================================ */
const N=v=>num(v),H=v=>esc(String(v==null?"":v));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cut=(v,n)=>"string"==typeof v?v.slice(0,n):"";
const inPlay=()=>"play"===MODE;
const magn=l=>Math.max(1,Math.ceil(N(l)/5));
const plural=(n,w)=>`${n} ${w}${1===n?"":"s"}`;

/* ---------------------------------------------------------------- the Arts (RM pp. 22-23) */
const VOW=[["Al","Alala","to open"],["Ma","Ma’at","to measure"],["Pa","Papaios","to close"]];
/* Consonant, name, sphere, base Range, base Duration (RM p. 23) */
const CON=[["Ap","Api","the earth and the day","Cousin","Hour"],["Ka","Kardia","the heart","Sister","Day"],["Nu","Nux","the sky and the night","Seen Stranger","Hour"],["So","Soma","the body","Seen Stranger","Momentary"],["Zo","Zoi","the spirits","Cousin","Hour"]];
const ARTZ=VOW.concat(CON);
const AN=Object.create(null);ARTZ.forEach(a=>{AN[a[0]]=a[1]});
const isV=k=>VOW.some(a=>a[0]===k),isC=k=>CON.some(a=>a[0]===k),isA=k=>isV(k)||isC(k);
const conOf=k=>CON.find(a=>a[0]===k)||CON[0];
/* Ranges and Durations, lowest to highest (RM p. 23); aiming Ease Factors (RM p. 26) */
const RNG=["Personal","Sister","Cousin","Seen Stranger","Unseen Stranger"],RNG_EF=[0,3,6,9,15];
const DUR=["Momentary","Exchange","Hour","Day","Month"];
/* magical defence each Consonant gives (RM p. 31) */
const DEF={Ap:"Immovable Object against earth spells that hold or bind her",Nu:"Immovable Object against air spells that hold or bind her",So:"Magical Fortitude: a Soak bonus against magical harm to her body",Zo:"Accelerated Expiry against spells on her magical potential",Ka:"Accelerated Expiry against spells on her Personality Traits and mind"};

/* ---------------------------------------------------------------- published spells (RM pp. 32-43)
   [name, Vowel, Consonant, level, Range, Duration, Target note, rite, requisite, base as printed, page]
   Levels are as printed; where the printed sum differs, the printed level stands. */
const SP=[
 ["The Aid of Goitosyros","Al","Ap",4,"Seen Stranger","Hour","Ind",0,"","Base 2, +1 Seen Stranger, +1 Size",32],
 ["The Mouth of Hades","Al","Ap",5,"Cousin","Hour","Ind",0,"","Base 5",33],
 ["Summon the Guardian of the Land Bridge","Al","Ap",25,"Unseen Stranger","Hour","Ind",0,"","Base 15, +2 Unseen Stranger",33],
 ["The Fortress Unmade","Al","Ap",30,"Cousin","Hour","Ind (1 plethron)",0,"","Base 5, +4 Size, +1 stone",33],
 ["Find our Enemies","Ma","Ap",5,"Cousin","Hour","Ind",0,"","Base 3, +2 Size",33],
 ["Sense the Potent Fodder","Ma","Ap",5,"Cousin","Hour","Ind",0,"","Base 5",33],
 ["Surveying the Distant Realm","Ma","Ap",5,"Cousin","Hour","Ind",0,"","Base 5",33],
 ["Command the Guardian of the Land Bridge","Ma","Ap",20,"Seen Stranger","Hour","Ind",0,"","Base 15, +1 Seen Stranger",33],
 ["Rob Them of Goitosyros’ Gift","Pa","Ap",5,"Seen Stranger","Hour","Ind",0,"","Base 3, +1 Seen Stranger, +1 Size",33],
 ["The Moat’s Mortal End","Pa","Ap",10,"Cousin","Hour","Ind",0,"","Base 5, +1 Size",33],
 ["The Hut Made Safe","Pa","Ap",30,"Unseen Stranger","Day","Ind",0,"","Base 10, +2 Unseen Stranger, +1 Day, +1 Size",34],
 ["Athena’s Breath","Al","Ka",10,"Sister","Day","Ind",0,"","Base 10",34],
 ["The Invalid’s Call to Arms","Al","Ka",15,"Sister","Day","Ind",0,"","Base 5, +2 for additional bonuses",35],
 ["Recalling her Ancestors","Al","Ka",15,"Sister","Day","Ind",0,"","Base 15",35],
 ["Sense the Stench of Sickness","Ma","Ka",25,"Unseen Stranger","Day","Ind",0,"","Base 10, +3 Unseen Stranger",35],
 ["The Faulty Strike","Pa","Ka",15,"Seen Stranger","Day","Ind",0,"","Base 5, +2 Seen Stranger",35],
 ["Fear Our Wrath","Pa","Ka",20,"Seen Stranger","Day","Ind",0,"","Base 10, +2 Seen Stranger",35],
 ["Mire the Fleeing Army","Al","Nu",4,"Seen Stranger","Hour","Ind",0,"","Base 4",36],
 ["Mask Argimpasa’s Warriors","Al","Nu",5,"Cousin","Hour","Ind",0,"","Base 4, +1 Cousin",36],
 ["Clipping the Sacrifice’s Wings","Al","Nu",10,"Seen Stranger","Hour","Ind",0,"","Base 10",36],
 ["The Wrath of the Sky-God","Al","Nu",20,"Seen Stranger","Hour","Ind",0,"","Base 20",36],
 ["Foresee the Oncoming Storm","Ma","Nu",3,"Seen Stranger","Hour","Ind",0,"","Base 3",37],
 ["Sense the Potential of the Sky Sacrifice","Ma","Nu",5,"Seen Stranger","Hour","Ind",0,"","Base 5",37],
 ["Weigh the Sky Sacrifice","Ma","Nu",10,"Seen Stranger","Hour","Ind",0,"","Base 10",37],
 ["Cleansing the Sky’s Face","Pa","Nu",20,"Cousin","Day","Ind",0,"","Base 5, +1 Day, +2 Size",37],
 ["Hestria’s Guidance","Al","So",5,"Cousin","Hour","Ind",0,"","Base 2, +1 Cousin, +2 Hour",38],
 ["The Blade of Menhit","Al","So",10,"Seen Stranger","Momentary","Ind",0,"","Base 10",38],
 ["Piecing the Titan’s Eye","Al","So",25,"Seen Stranger","Momentary","Ind (Size +2 to +4)",0,"","Base 20, +1 Size",38],
 ["The Discerning Eye","Ma","So",5,"Sister","Momentary","Ind",0,"","Base 3, +2 Sister",38],
 ["The Distant Eye","Ma","So",20,"Sister","Exchange","Ind",0,"","Base 5, +2 Sister, +1 Exchange",38],
 ["The Iron Gag","Pa","So",3,"Cousin","Exchange","Ind",0,"","Base 1, +1 Cousin, +1 Exchange",39],
 ["The Soothing Balm of Antiope","Pa","So",20,"Cousin","Month","Ind",0,"","Base 2, +1 Cousin, +4 Month",39],
 ["The Shield-Sister Made Whole","Pa","So",45,"Sister","Month","Ind",1,"Ka","Base 15, +2 Sister, +4 Month",39],
 ["Summon the Slain Sister","Al","Zo",5,"Cousin","Hour","Ind",0,"","Base 5",40],
 ["Contact the Fallen Amazon","Al","Zo",15,"Unseen Stranger","Hour","Ind",0,"","Base 5, +2 Unseen Stranger",40],
 ["The Presence of a Meddling Sorceress","Ma","Zo",2,"Cousin","Hour","Ind",0,"","Base 2",41],
 ["View the Steadfast Protector","Ma","Zo",3,"Cousin","Hour","Ind",0,"","Base 3",41],
 ["Order the Slain Servant","Ma","Zo",5,"Cousin","Hour","Ind",0,"","Base 5",41],
 ["Measure the Thread of Life","Ma","Zo",10,"Cousin","Hour","Ind",1,"Ka","Base 10",41],
 ["Spot the Taint of Bonisagus","Ma","Zo",10,"Seen Stranger","Hour","Ind",0,"","Base 5, +1 Seen Stranger",41],
 ["Persuade the Reluctant Mistress","Ma","Zo",30,"Cousin","Month","Ind",0,"","Base 20, +2 Month",42],
 ["Salting the Spirit’s Grave","Pa","Zo",10,"Seen Stranger","Hour","Ind",0,"","Base 5, +1 Seen Stranger",42],
 ["Gag the Sons of Bonisagus","Pa","Zo",20,"Seen Stranger","Hour","Ind",0,"","Base 15, +1 Seen Stranger",43],
 ["Extend the Servant’s Service","Pa","Zo",35,"Personal","Month","Ind",1,"So","Base 5, +2 for additional bonuses, +2 Personal, +2 Month",43]
];
/* ---------------------------------------------------------------- guidelines (RM pp. 32-42), in brief
   [Vowel, Consonant, level ("Gen" = general), guideline, page] */
const GD=[
 ["Al","Ap","Gen","Summon an earth elemental of Might equal to the base level (first summoning at Unseen Stranger)",32],
 ["Al","Ap",2,"Greatly increase the sunlight in an area",32],["Al","Ap",3,"Create sunlight in an area that has none",32],
 ["Al","Ap",4,"Subtly open earth: a tremor, or a natural change that would come with time",32],["Al","Ap",5,"Violently open earth",32],
 ["Ma","Ap","Gen","Control an earth elemental of Might equal to the base level (Seen Stranger)",32],
 ["Ma","Ap",3,"Vague mundane properties of an area of earth",32],["Ma","Ap",4,"Detailed mundane properties of an area of earth",32],
 ["Ma","Ap",5,"Vague magical properties of earth or an earth product: an aura, raw vis present",32],
 ["Ma","Ap",10,"Detailed magical properties: a regio, an aura’s strength, pawns of raw vis",32],
 ["Pa","Ap","Gen","Destroy Might equal to the base level in an elemental or melancholic magic animal; or bar creatures of that Might from an area",34],
 ["Pa","Ap",2,"Greatly decrease the sunlight in an area",34],["Pa","Ap",3,"Cancel sunlight in an area",34],
 ["Pa","Ap",4,"Subtly close earth",34],["Pa","Ap",5,"Violently close earth",34],
 ["Al","Ka",5,"Raise a Personality Trait by 1; lower a sick person’s penalties by 1 (+1 a further magnitude)",34],
 ["Al","Ka",10,"Create a Personality Trait at 1, or raise one by 2 (to +2 at most); regain a short-term Fatigue level",34],
 ["Al","Ka",15,"Create a Personality Trait at 2, or raise one by 3 (to +3 at most); regain a long-term Fatigue level",34],
 ["Al","Ka",20,"Create a Personality Trait at +3",34],
 ["Ma","Ka","Gen","Name the disease spirit possessing someone; the base level must equal or exceed its Might",35],
 ["Ma","Ka",2,"Sense a strong Personality Trait (+3 or more, –3 or less)",35],
 ["Ma","Ka",3,"Sense a moderate Personality Trait (±2); sense how exhausted a person is",35],
 ["Ma","Ka",4,"Sense a weak Personality Trait (±1)",35],
 ["Pa","Ka",5,"Lower a Personality Trait by 1; cost the target a short-term Fatigue level",35],
 ["Pa","Ka",10,"Lower a Personality Trait by 2; cost two short-term Fatigue levels",35],
 ["Pa","Ka",15,"Lower a Personality Trait by 3 (the most); cost a long-term Fatigue level",35],
 ["Al","Nu","Gen","Summon an air elemental of Might up to the base level",36],
 ["Al","Nu",2,"Deepen the darkness in an area",36],
 ["Al","Nu",3,"Complete darkness in a lit area; a mild weather phenomenon that behaves normally",36],
 ["Al","Nu",4,"A severe weather phenomenon; make a mild one severe; a mild one that behaves unnaturally",36],
 ["Al","Nu",5,"A very severe phenomenon; make a severe one very severe; a severe one that behaves unnaturally",36],
 ["Al","Nu",10,"A very severe weather phenomenon that behaves unnaturally (damage equals the base level, +5 a further magnitude)",36],
 ["Ma","Nu","Gen","Command an air elemental of Might up to the base level",36],
 ["Ma","Nu",3,"Vague mundane properties of an area of sky",36],["Ma","Nu",4,"Detailed mundane properties of an area of sky",36],
 ["Ma","Nu",5,"Vague magical properties of an area of sky: an aura, raw vis present",36],
 ["Ma","Nu",10,"Detailed magical properties of an area of sky: a regio, an aura’s strength, pawns of raw vis",36],
 ["Pa","Nu","Gen","Dismiss or damage an air elemental of Might up to the base level",37],
 ["Pa","Nu",3,"End a mild weather phenomenon that behaves normally",37],
 ["Pa","Nu",4,"End a severe phenomenon; make a severe one mild; end a mild one that behaves unnaturally",37],
 ["Pa","Nu",5,"End a very severe phenomenon; make it severe; end a severe one that behaves unnaturally",37],
 ["Pa","Nu",10,"End a very severe phenomenon that behaves unnaturally",37],
 ["Al","So",1,"Force a body to open a natural orifice",38],
 ["Al","So",2,"+3 to a birthing woman’s recovery rolls (+3 a further magnitude)",38],
 ["Al","So",3,"Cause a target pain",38],["Al","So",5,"Cause a Light wound",38],["Al","So",10,"Cause a Medium wound",38],
 ["Al","So",15,"Cause a Heavy wound; destroy a minor sense",38],["Al","So",20,"Kill a person outright; destroy a major sense",38],
 ["Ma","So",3,"Learn a target’s health and well-being",38],["Ma","So",5,"View a human target",38],
 ["Ma","So",10,"Learn everything about a human target (whether Gifted needs a Zoi requisite, so a rite)",38],
 ["Pa","So",1,"Force a body to close a natural orifice",38],
 ["Pa","So",2,"+3 to a wounded person’s recovery rolls (+3 a further magnitude)",38],
 ["Pa","So",10,"Heal a Light wound (Kardia requisite)",38],["Pa","So",15,"Heal a Medium wound (Kardia requisite)",38],
 ["Pa","So",20,"Heal a Heavy wound (Kardia requisite)",38],
 ["Al","Zo","Gen","Summon a spirit of Might equal to the base level; the Range follows her bond with it",39],
 ["Ma","Zo","Gen","Control a spirit of Might equal to the base level (it must penetrate)",40],
 ["Ma","Zo",2,"Detect an active Amazonian spell on a target",40],["Ma","Zo",3,"See an invisible spirit",40],
 ["Ma","Zo",4,"Detect the identifying mark of an active Amazonian spell",40],
 ["Ma","Zo",5,"Tell whether someone is Gifted or has supernatural abilities",40],
 ["Ma","Zo",10,"Learn a person’s natural lifespan (Kardia requisite)",40],
 ["Pa","Zo","Gen","Banish an incorporeal entity of Might equal to the base level to its realm; or reduce a ghost’s Might by the base level",42],
 ["Pa","Zo",5,"+1 to Aging rolls, +1 a further magnitude (Soma requisite)",42],
 ["Pa","Zo",15,"Suppress a wizard’s Gift for the Duration",42],["Pa","Zo",30,"Destroy a wizard’s Gift",42]
];
const SIZE_NOTE={Ap:"Base Individual: ten cubic paces of earth or 100 of air; +1 magnitude for stone, +2 for metal; each Size magnitude multiplies by ten (RM p. 32).",
 Nu:"Base Individual: 100 cubic paces of sky (RM p. 36).",So:"Base Individual: a human of Size –1 to +1; any other Size, larger or smaller, adds magnitudes (RM pp. 25, 37).",
 Ka:"Base Individual: one person of Size –1 to +1 (RM p. 25).",Zo:"Base Individual: one spirit of Size –1 to +1 (RM p. 25)."};

/* ---------------------------------------------------------------- Virtues, Flaws, Abilities (RM pp. 17-19) */
[["Martial Connection to Magic","V","Ma","Supernatural",18],["Strong Magic","V","Ma","Supernatural",18],["Proven Raider","V","Mi","General",18],
 /* the Amazon form of Skilled Parens; the book prints no size, so it keeps Skilled Parens’ (DE p. 108): our reading */
 ["Skilled Mistress","V","Mi","Hermetic",18],
 /* the Amazon form of Poor Formulaic Magic, a Major Flaw for a sorceress */
 ["Poor Incantation Magic","F","Ma","Hermetic",18],["Magic Aura Temple","F","Mi","Story",19]
].forEach(r=>{VF_BY[r[0]]||(VF_BY[r[0]]={n:r[0],kind:r[1],sz:r[2],type:r[3],p:r[4],src:"RM"})});
if(!ABIL_INFO["Amazonian Cult Lore"]){ABILITIES.push(["Amazonian Cult Lore","Arcane","","RM",17]);ABIL_INFO["Amazonian Cult Lore"]={cat:"Arcane",param:"",src:"RM",p:17}}
/* "Amazonian Chant is available to Amazon sorceress characters without the need for a further Virtue" (RM p. 17) */
{const g=ABIL_GRANTS["Amazon Sorceress"]||(ABIL_GRANTS["Amazon Sorceress"]={cats:["Martial","Arcane"]});g.abil=(g.abil||[]).concat(["Amazonian Chant","Amazonian Cult Lore"].filter(a=>!(g.abil||[]).includes(a)))}
/* Proven Raider: 50 experience points for Martial Abilities at creation (RM p. 18) */
BONUS_OK["Proven Raider"]=a=>"Martial"===abilCat(a);
{const BP=bonusPools;bonusPools=function(e){let a=BP.apply(this,arguments);
 try{has(e,"Proven Raider")&&!a.some(x=>0===String(x[0]).indexOf("Proven Raider"))&&(a=a.concat([["Proven Raider (Martial Abilities; RM p. 18)",50]]))}catch(z){console.error(z)}
 return a}}
/* Hermetic Flaws and Virtues that are Major for an Amazon sorceress (RM p. 18) */
const AMZ_MAJOR=["Clumsy Magic","Harnessed Magic","Unpredictable Magic","Short-Lived Magic"];
{const VS=vfSize;vfSize=function(e){const s=VS.apply(this,arguments);try{if(e&&AMZ_MAJOR.includes(e.n)&&!e.custom&&amzOn(st))return"Ma"}catch(z){}return s}}

/* the Abilities, Virtues and Flaws an Amazon may not have (RM pp. 17-18) */
const BAN_ABIL=a=>["Code of Hermes","Magic Theory","Parma Magica","Order of Hermes Lore"].includes(a.n)||"Organization Lore"===a.n&&!/amazon/i.test(a.prm||"")||"Dead Language"===a.n;
const BAN_VF=/^(Gentle Gift|Mythic Blood.*|Affinity with \(Art\)|Cautious Sorcerer|Cyclic Magic.*|Enduring Magic|Fast Caster|Life Boost|Puissant \(Art\)|Side Effect|Special Circumstances|Blatant Gift|Deficient Technique|Magic Addiction|Necessary Condition|Painful Magic|Restriction|Careless Sorcerer|Deficient Form|Deleterious Circumstances|Disorientating Magic|Infamous Master|Susceptibility to \w+ Power|Warped Magic|Weird Magic)$/;
const AMZ_STATUS=["Amazon","Amazon Sorceress","Amazonian Slave"];
const amzOn=e=>!!e&&"magus"!==e.type&&has(e,"Amazon Sorceress");
const isAmazon=e=>!!e&&(has(e,"Amazon")||has(e,"Amazon Sorceress"));
window.amAmazonOn=()=>amzOn(st);

/* ---------------------------------------------------------------- the saved record */
function san(s){
 if(!s||"object"!=typeof s)return s;
 const a=s.amz&&"object"==typeof s.amz&&!Array.isArray(s.amz)?s.amz:{},ia=a.arts&&"object"==typeof a.arts&&!Array.isArray(a.arts)?a.arts:{},sc=a.sc&&"object"==typeof a.sc&&!Array.isArray(a.sc)?a.sc:{};
 const arts={};ARTZ.forEach(([k])=>{arts[k]=clamp(Math.round(N(Object.prototype.hasOwnProperty.call(ia,k)?ia[k]:0)),0,99999)});
 const temple=Array.isArray(s.vf)&&s.vf.some(v=>v&&"Magic Aura Temple"===v.n)?3:1;
 s.amz={arts,
  spells:(Array.isArray(a.spells)?a.spells:[]).filter(x=>x&&"object"==typeof x&&!Array.isArray(x)).slice(0,200).map(x=>({
   n:cut(x.n,160),v:isV(x.v)?x.v:"Al",c:isC(x.c)?x.c:"Ap",lvl:clamp(Math.round(N(x.lvl)),0,200),
   r:RNG.includes(x.r)?x.r:"Cousin",d:DUR.includes(x.d)?x.d:"Hour",rite:!0===x.rite,req:isA(x.req)?x.req:"",
   notes:cut(x.notes,2000),ref:cut(x.ref,40),bi:Number.isInteger(x.bi)&&x.bi>=0&&x.bi<SP.length?x.bi:-1})),
  sc:{c:isC(sc.c)?sc.c:"",xp:clamp(Math.round(N(sc.xp)),0,99999)},
  aura:null==a.aura||""===a.aura||!isFinite(Number(a.aura))?temple:clamp(Math.round(N(a.aura)),0,10),
  over:clamp(Math.round(N(a.over)),0,999),succ:clamp(Math.round(N(a.succ)),0,999)};
 return s;
}
{const m=migrate;migrate=function(){return san(m.apply(this,arguments))};const b=blankState;blankState=function(){return san(b.apply(this,arguments))};san(st)}
Object.assign(XDEF,{a411sp:"",a411v:"Al",a411c:"So",a411lvl:5,a411r:"Seen Stranger",a411d:"Momentary",a411rite:!1,a411req:"",a411asst:0,a411def:0,a411sick:2});

/* ---------------------------------------------------------------- scores and totals */
const A=e=>(e||st).amz||san(e||st).amz;
const artSc=(e,k)=>artFromXp(N(A(e).arts[k])).score;
const scepSc=e=>{const s=A(e).sc;return s.c?Math.min(artFromXp(s.xp).score,artSc(e,s.c)):0};
const ab=(e,n)=>ablScore(e,n);
const spellLevels=e=>A(e).spells.reduce((t,s)=>t+N(s.lvl),0);
const artXp=e=>ARTZ.reduce((t,[k])=>t+N(A(e).arts[k]),0);
function amzCost(e){return{xp:artXp(e)+spellLevels(e),arts:artXp(e),levels:spellLevels(e)}}
window.amAmazonCost=()=>amzCost(st);
/* Temple Total: Intelligence + Vowel + Consonant + Amazonian Spellcraft + aura (RM p. 27); the scepter adds its score in its Consonant (RM p. 28) */
function templeTotal(e,v,c,aura){const sc=A(e).sc;return charEff(e).Int+artSc(e,v)+artSc(e,c)+ab(e,"Amazonian Spellcraft")+N(aura)+(sc.c===c?scepSc(e):0)}
const rStep=(r,c)=>Math.abs(RNG.indexOf(r)-RNG.indexOf(conOf(c)[3])),dStep=(d,c)=>Math.abs(DUR.indexOf(d)-DUR.indexOf(conOf(c)[4]));
const resistBase=e=>has(e,"Strong Magic")?9:has(e,"Frail Magic")?3:6;
const durText=(d,ch)=>"Momentary"===d?"Momentary":`${d} × Amazonian Chant ${ch} = ${ch} ${d.toLowerCase()}${1===ch?"":"s"}`;

/* ---------------------------------------------------------------- experience at creation (RM p. 17) */
const AP_KEY="Amazonian apprenticeship",PO_KEY="Amazonian sorcery after apprenticeship";
const okAmz=a=>!BAN_ABIL(a);
BONUS_OK[AP_KEY]=okAmz;BONUS_OK[PO_KEY]=okAmz;
{const B=budget;budget=function(e){
 const b=B.apply(this,arguments);
 try{
  if(!amzOn(e))return b;
  const at=clamp(N(e.ages.apprentAt),5,60),post=Math.max(0,N(e.ages.post));
  const pools=b.pools.map(p=>{const m=/^Later life \((\d+) yr . (\d+)\)$/.exec(p[0]);if(!m)return p;const y=Math.max(0,at-5);return[`Later life (${y} yr × ${m[2]})`,y*N(m[2])]});
  pools.push([`${AP_KEY} (Abilities, Amazon Arts and spell levels; RM p. 17)`,240+(has(e,"Skilled Mistress")?60:0)]);
  post&&pools.push([`${PO_KEY} (${post} yr × 30; RM p. 17)`,30*post]);
  const c=amzCost(e),r=Object.assign({},b);
  r.pools=pools;r.xpAvail=pools.reduce((t,p)=>t+p[1],0);r.spent=b.spent+c.xp;r.left=r.xpAvail-r.spent;r.amz=c;
  return r;
 }catch(z){console.error(z);return b}
}}
{const S=stageReport;stageReport=function(e){
 const r=S.apply(this,arguments);
 try{
  if(!amzOn(e))return r;
  let o=amzCost(e).xp;
  for(const id of["b:"+AP_KEY,"b:"+PO_KEY]){const p=r.pools.find(x=>x.id===id);if(!p)continue;const a=Math.min(o,Math.max(0,p.amt-p.used-p.arts));p.arts+=a;o-=a;p.left=p.amt-p.used-p.arts;p.amzArts=1}
  r.amzShort=o;
 }catch(z){console.error(z)}
 return r;
}}
{const SC=stageCard;stageCard=function(t,a){
 let h=SC.apply(this,arguments);
 try{if(t&&("b:"+AP_KEY===t.id||"b:"+PO_KEY===t.id)){const i=h.lastIndexOf("</div>");i>0&&(h=h.slice(0,i)+`<p class="stg-arts">Amazon Arts and spell levels draw <b data-o="stg.arts.${a}"></b> XP here (from the Amazonian sorcery block in Hedge Magic).</p>`+h.slice(i))}}catch(z){console.error(z)}
 return h;
}}

/* ---------------------------------------------------------------- creation checks */
{const K=checks;checks=function(e){
 const a=K.apply(this,arguments);
 try{
  if(isAmazon(e)){
   const bad=e.abil.filter(x=>x.n&&BAN_ABIL(x)&&(N(x.xp)>0||N(x.free)>0)).map(x=>abilLabel(x)||x.n);
   a.push({ok:!bad.length,t:`No Abilities of other societies: Code of Hermes, Magic Theory, Parma Magica, Order of Hermes or other Organization Lores, Dead Languages${bad.length?` (${bad.join(", ")})`:""} (RM p. 17)`,g:"xp"});
   const ss=e.vf.filter(v=>v&&v.n&&isType(v,"Social Status")&&!AMZ_STATUS.includes(v.n)).map(v=>v.n);
   a.push({ok:!ss.length,t:`Only the Amazon Social Status Virtues and Flaws${ss.length?` (not ${ss.join(", ")})`:""} (RM p. 18)`,g:"vf"});
  }
  if(amzOn(e)){
   const c=A(e);
   a.push({ok:has(e,"The Gift"),t:"An Amazon sorceress must have The Gift (RM p. 19)",g:"vf"});
   const bv=e.vf.filter(v=>v&&v.n&&BAN_VF.test(v.n)).map(v=>v.n);
   a.push({ok:!bv.length,t:`None of the Hermetic Virtues and Flaws Amazon magic cannot use${bv.length?` (${bv.join(", ")})`:""} (RM pp. 17–18)`,g:"vf"});
   const lo=[["Amazonian Chant",3],["Amazonian Spellcraft",1],["Amazonian Cult Lore",1]].filter(([n,s])=>ab(e,n)<s);
   a.push({ok:!lo.length,t:`At least Amazonian Chant 3, Amazonian Spellcraft 1 and Amazonian Cult Lore 1${lo.length?` (short: ${lo.map(x=>x[0]).join(", ")})`:""} (RM p. 17)`,g:"xp"});
   const lv=spellLevels(e);
   a.push({ok:lv>=60,t:`At least 60 experience points on spells: ${lv} level${1===lv?"":"s"} now (RM p. 17)`,g:"xp"});
   const hi=c.spells.filter(s=>N(s.lvl)>templeTotal(e,s.v,s.c,1)).map(s=>`${s.n||"unnamed"} ${s.v}${s.c} ${N(s.lvl)} > ${templeTotal(e,s.v,s.c,1)}`);
   a.push({ok:!hi.length,t:`No spell above its Temple Total, taken in a Magic aura of 1${hi.length?` (${hi.join("; ")})`:""} (RM p. 17)`,g:"xp"});
   const rq=c.spells.filter(s=>s.rite?!s.req||"Month"!==s.d:!!s.req).map(s=>s.n||"unnamed");
   a.push({ok:!rq.length,t:`Incantations take no requisite; a rite has one and lasts a Month${rq.length?` (${rq.join(", ")})`:""} (RM pp. 25–26)`,g:"xp"});
   c.sc.c&&a.push({ok:artFromXp(c.sc.xp).score<=artSc(e,c.sc.c),t:`The scepter’s ${AN[c.sc.c]} score is at most the sorceress’s (RM p. 28)`,g:"xp"});
   const need=N(e.ages.apprentAt)+15+N(e.ages.post);
   a.push({ok:N(e.ages.age)>=need,t:`Age at least ${need}: apprenticed at ${N(e.ages.apprentAt)}, fifteen years with her mistress${N(e.ages.post)?`, ${N(e.ages.post)} after`:""} (RM p. 17)`,g:"xp"});
  }
 }catch(z){console.error(z)}
 return a;
}}

/* ---------------------------------------------------------------- Build: the Amazonian sorcery block */
const optList=(L,v)=>L.map(([k,l])=>`<option value="${H(k)}"${String(k)===String(v)?" selected":""}>${H(l)}</option>`).join("");
let GDF="";
function buildBlock(){
 const e=st,c=A(e),cost=amzCost(e),ch=ab(e,"Amazonian Chant");
 const arts=ARTZ.map(([k,n,s])=>{const sc=artSc(e,k);return`<tr><td><b>${H(n)}</b> <small>${H(k)}, ${H(s)}</small></td><td class="n">${nin("",`amz.arts.${k}`,{min:0,max:99999,rr:1})}</td><td class="n">${sc}</td><td>${isC(k)&&sc?`+${Math.ceil(sc/5)}: ${H(DEF[k])}`:""}</td></tr>`}).join("");
 const VO=VOW.map(a=>[a[0],a[1]]),CO=CON.map(a=>[a[0],a[1]]),RO=RNG.map(r=>[r,r]),DO=DUR.map(d=>[d,d]),RQ=[["","None"]].concat(ARTZ.map(a=>[a[0],a[1]]));
 const rows=c.spells.map((s,i)=>{const k=`amz.spells.${i}`,b=s.bi>=0?SP[s.bi]:null,tt=templeTotal(e,s.v,s.c,1),st2=rStep(s.r,s.c)+dStep(s.d,s.c),cn=conOf(s.c);
  return`<div class="am49-eff amz-sp"><div class="fields">${txt("Name",k+".n")}${sel("Vowel",k+".v",VO)}${sel("Consonant",k+".c",CO)}${nin("Level",k+".lvl",{min:0,max:200,rr:1})}${sel("Range",k+".r",RO)}${sel("Duration",k+".d",DO)}<label class="chk"><input type="checkbox" id="${idOf(k+".rite")}" data-k="${k}.rite" data-rr${s.rite?" checked":""}>Rite</label>${sel("Requisite",k+".req",RQ)}
   <button class="xbtn" type="button" data-act="amz-rm" data-i="${i}" aria-label="Remove ${H(s.n||"this spell")}">×</button></div>
   <p class="note">${H(s.v)}${H(s.c)} ${N(s.lvl)}${s.rite?", rite":""}. ${H(cn[1])}’s base is ${H(cn[3])}, ${H(cn[4])}: this Range and Duration add ${plural(st2,"magnitude")} (each step up or down adds one; RM p. 24). Temple Total at creation ${tt}${N(s.lvl)>tt?" — <b>too low to have learned it</b>":""}.${b?` <span class="am49-ref">RM p. ${b[10]}: ${H(b[9])}${"Ind"!==b[6]?`; T: ${H(b[6])}`:""}</span>`:s.ref?` <span class="am49-ref">${H(s.ref)}</span>`:""}</p>
   ${area("Notes",k+".notes",{rows:1,ph:"What it does; variations"})}</div>`}).join("");
 const gl=GD.filter(g=>!GDF||g[0]+g[1]===GDF);
 const vcs=[...new Set(GD.map(g=>g[0]+g[1]))];
 return`<div class="am49-trad amz" id="amz-build"><h3>Amazonian sorcery</h3>
 <p class="note">Rival Magic pp. 17–43. Eight Arts: three Vowels (Techniques) and five Consonants (Forms). Spells are sung in Amazonian Chant, aimed like a spear, and can be resisted by anyone they touch. Incantations take no requisite; rites need one, last a Month and are made permanent by sacrificing a creature with Might.</p>
 <div class="fields">${nin("Taken as an apprentice at age","ages.apprentAt",{min:5,max:60,rr:1})}${nin("Years since her apprenticeship","ages.post",{min:0,max:200,rr:1})}${nin("Temple aura (Magic)","amz.aura",{min:0,max:10,rr:1})}</div>
 <p class="note">Apprenticeship: ${240+(has(e,"Skilled Mistress")?60:0)} XP${has(e,"Skilled Mistress")?" (Skilled Mistress +60)":""} for Abilities, Arts and spells, plus 30 a year after it; before it, later life runs to the age she was apprenticed. Arts ${cost.arts} XP and ${cost.levels} spell level${1===cost.levels?"":"s"} spent here (at least 60 levels; RM p. 17). Arts cost as Hermetic Arts; they rise only by teaching, by a spirit, or by contemplation (Source Quality ${4+N(c.aura)} in this temple; RM p. 27). The temple starts in a Magic aura of ${has(e,"Magic Aura Temple")?"3 (Magic Aura Temple)":"1"} (RM p. 19).</p>
 <div class="tbl-wrap"><table class="lt amz-arts"><thead><tr><th>Art</th><th class="n">XP</th><th class="n">Score</th><th>Magical defence (Art ÷ 5, rounded up; RM p. 31)</th></tr></thead><tbody>${arts}</tbody></table></div>
 <h4>Scepter</h4>
 <div class="fields">${sel("Attuned to",`amz.sc.c`,[["","No scepter"]].concat(CO))}${c.sc.c?nin("Scepter experience",`amz.sc.xp`,{min:0,max:99999,rr:1}):""}</div>
 <p class="note">${c.sc.c?`Scepter ${H(AN[c.sc.c])} ${scepSc(e)}: added to incantations, Temple Totals and aiming in ${H(AN[c.sc.c])}. Each season she teaches it Communication + Amazonian Cult Lore = ${charEff(e).Com+ab(e,"Amazonian Cult Lore")} experience; its score never exceeds hers. Making it cost her a Minor Flaw (a self-inflicted wound); its destruction wounds her for a stress die + its score (RM p. 28).`:"A season’s work; binding it to her spirit costs a Minor Flaw she chooses with the troupe (RM p. 28)."}</p>
 <h4>Incantations and rites</h4>
 ${rows||'<p class="note">No spells recorded yet.</p>'}
 <div class="addrow"><select data-amzadd aria-label="Add a spell from Rival Magic"><option value="">Add from Rival Magic…</option>${SP.map((s,i)=>`<option value="${i}">${H(s[0])} — ${s[1]}${s[2]} ${s[3]}${s[7]?" rite":""}, p. ${s[10]}</option>`).join("")}</select>
 <button class="btn small" type="button" data-act="amz-add">Add your own</button></div>
 <details class="tog am49-g"><summary>Amazonian guidelines (RM pp. 32–42)</summary><label class="f am49-gf"><span>Arts</span><select data-amzguide><option value="">All</option>${optList(vcs.map(v=>[v,AN[v.slice(0,2)]+" "+AN[v.slice(2)]]),GDF)}</select></label>
  <p class="note">Base Ranges and Durations: Api Cousin, Hour; Kardia Sister, Day; Nux Seen Stranger, Hour; Soma Seen Stranger, Momentary; Zoi Cousin, Hour (RM p. 23). ${Object.values(SIZE_NOTE).join(" ")}</p>
  <table class="lt am49-gt"><thead><tr><th>Arts</th><th>Level</th><th>Guideline</th></tr></thead><tbody>${gl.map(g=>`<tr><td>${g[0]}${g[1]}</td><td>${"Gen"===g[2]?"General":g[2]}</td><td>${H(g[3])} <span class="am49-ref">p. ${g[4]}</span></td></tr>`).join("")}</tbody></table></details>
 <h4>Sacred Sickness</h4>
 <div class="fields">${nin("Warping Points from episodes overcome","amz.over",{min:0,max:999,rr:1})}${nin("Warping Points from episodes succumbed to","amz.succ",{min:0,max:999,rr:1})}</div>
 <p class="note">Two or more Warping Points at once bring on a seizure. At Warping Score 10 she dies; her spirit is friendly to her sisters if the points from Sicknesses she overcame outnumber the rest (${c.over>c.succ?"friendly so far":c.succ>c.over?"hostile so far":"undecided so far"}; RM p. 29).</p>
 </div>`;
}
ACT["amz-add"]=()=>{st.amz.spells.push({n:"",v:"Al",c:"So",lvl:5,r:"Seen Stranger",d:"Momentary",rite:!1,req:"",notes:"",ref:"",bi:-1});san(st)};
ACT["amz-rm"]=b=>{st.amz.spells.splice(+b.dataset.i,1)};
document.addEventListener("change",ev=>{
 const s=ev.target;if(!s||inPlay()||!s.matches)return;
 if(s.matches("select[data-amzadd]")){const r=SP[+s.value];if(!r)return;
  st.amz.spells.push({n:r[0],v:r[1],c:r[2],lvl:r[3],r:r[4],d:r[5],rite:!!r[7],req:r[8],notes:"",ref:`RM p. ${r[10]}`,bi:+s.value});
  san(st);st.example=!1;renderAll();toast(`Added ${r[0]}.`)}
 else if(s.matches("select[data-amzguide]")){GDF=/^(Al|Ma|Pa)(Ap|Ka|Nu|So|Zo)$/.test(s.value)?s.value:"";renderAll();const n=document.querySelector("select[data-amzguide]");n&&(n.closest("details").open=!0,n.focus())}
});
{const W=sSpells;sSpells=function(){
 const out=W.apply(this,arguments);
 try{
  if(!amzOn(st))return out;
  const blk=buildBlock(),i=String(out).indexOf('id="s-hedge-known"');
  if(i>=0){const j=out.indexOf("</section>",i);if(j>0)return out.slice(0,j)+blk+out.slice(j)}
  return out+section(7,"s-hedge-known","Hedge Magic: Known Effects","The Arts, spells and workings of the character’s magical tradition. Each one can be used from the Play tab.",blk);
 }catch(z){console.error(z);return out}
}}

/* ---------------------------------------------------------------- Play: casting (RM pp. 25-27) */
function curSpell(){
 const x=XP(),k=String(x.a411sp),L=A().spells;
 if("u"!==k&&L.length){const s=L[""===k?0:+k]||L[0];return Object.assign({known:!0},s)}
 return{n:"An unlisted spell",v:isV(x.a411v)?x.a411v:"Al",c:isC(x.a411c)?x.a411c:"So",lvl:clamp(N(x.a411lvl),0,200),r:RNG.includes(x.a411r)?x.a411r:"Seen Stranger",d:DUR.includes(x.a411d)?x.a411d:"Momentary",rite:!!x.a411rite,req:isA(x.a411req)?x.a411req:"",known:!1};
}
function castCheck(id){
 const s=curSpell(),e=st,c=charEff(e),x=XP(),au=auraFor("Magic"),bb=baseBotch(),cp=condPen(),mg=magn(s.lvl),ch=ab(e,"Amazonian Chant"),cl=ab(e,"Amazonian Cult Lore");
 let vv=artSc(e,s.v),cc=artSc(e,s.c);const score=[{l:"Communication",v:c.Com,ref:"RM p. 25"}],req=s.rite&&s.req?s.req:"";
 if(req&&isV(req)&&artSc(e,req)<vv){vv=artSc(e,req);score.push({l:`${AN[s.v]}, limited by the requisite ${AN[req]}`,v:vv,ref:"RM p. 25; DE p. 311"})}else score.push({l:AN[s.v],v:vv,ref:"RM p. 25"});
 if(req&&isC(req)&&artSc(e,req)<cc){cc=artSc(e,req);score.push({l:`${AN[s.c]}, limited by the requisite ${AN[req]}`,v:cc,ref:"RM p. 25; DE p. 311"})}else score.push({l:AN[s.c],v:cc,ref:"RM p. 25"});
 const post=au.lines.slice();
 !s.rite&&A(e).sc.c===s.c&&scepSc(e)&&post.push({l:`Scepter (${AN[s.c]})`,v:scepSc(e),ref:"RM p. 28"});
 !s.rite&&has(e,"Poor Incantation Magic")&&post.push({l:"Poor Incantation Magic",v:-5,ref:"RM p. 18; DE p. 141"});
 N(P().misc)&&post.push({l:"Storyguide modifier",v:N(P().misc),ref:"p. 7"});
 const pl=post.concat(cp.lines);
 const asst=Math.max(0,N(x.a411asst)),lore=cl+asst;
 const blocked=cp.blocked||(ch<1?"Spells are sung in Amazonian Chant: she needs a score in it (RM pp. 17, 30).":s.rite&&lore<mg?`A rite of magnitude ${mg} needs Amazonian Cult Lore ${mg} among the sorceresses singing it: ${cl}${asst?` + ${asst} from assistants`:""} (RM p. 25).`:"");
 const fin=ab(e,"Finesse")+(!s.rite&&A(e).sc.c===s.c?scepSc(e):0)-(has(e,"Clumsy Magic")?3:0),pen=ab(e,"Penetration"),ri=RNG.indexOf(s.r),ef=RNG_EF[ri<0?3:ri],def=Math.max(0,N(x.a411def)),res=resistBase(e)+mg+ch;
 const nb=s.rite?mg+Math.max(0,N(P().aura.lvl)):bb.nb+au.botch,nbLines=s.rite?[{l:`One per magnitude of the rite (${mg}) plus the aura (${Math.max(0,N(P().aura.lvl))})`,v:mg+Math.max(0,N(P().aura.lvl)),ref:"RM p. 25"}]:bb.lines.concat(au.botchLines||[]);
 const lt=Math.ceil(mg/2);
 return mkCheck({id,title:`Cast ${s.n||"a spell"}`,sub:`${s.v}${s.c} ${N(s.lvl)}${s.rite?" rite":""} · R: ${s.r}, D: ${s.d}`,formula:"Communication + Vowel + Consonant + aura + stress die",
  score,post:pl,die:"stress",nb,nbLines,ef:N(s.lvl),efLabel:"Spell level",kind:"generic",conf:!0,blocked,
  notes:[{l:"Aiming",t:`Casting Total – level + Finesse ${fin}${has(e,"Clumsy Magic")?" (Clumsy Magic –3; an aiming roll of 0 botches, DE p. 122)":""}. Outside combat it hits at ${ef} for Range ${s.r}${ri===0?" (automatic)":""}; in combat it must beat the target’s Defense total${def?` (${def})`:""} (RM p. 26).`},
   {l:"Resisting",t:`Anyone it hits may resist: Stamina + stress die against ${res} (${resistBase(e)}${has(e,"Strong Magic")?", Strong Magic":has(e,"Frail Magic")?", Frail Magic":""} + magnitude ${mg} + Amazonian Chant ${ch}). Magi add their Form bonus; earth and sky resist by their density (RM pp. 18–19, 26).`},
   {l:"Magic Resistance",t:`Penetration = Casting Total – level + Penetration ${pen}; a spell aimed at a resistant target must penetrate first (RM p. 26).`},
   {l:"Duration",t:`${durText(s.d,ch)} (RM p. 23).${has(e,"Short-Lived Magic")?" Short-Lived Magic: roll a simple die; 1–3 count Chant 1 lower, 4–6 two lower, 7–9 three lower, 10 one Duration step shorter; never below Momentary (RM p. 18).":""}`}].concat(s.rite?[{l:"Rite",t:`Sacrifice creatures with Might whose vis totals at least ${mg} pawns (creatures of another realm taint it). The sorceress and every assistant lose ${lt} long-term Fatigue level${1===lt?"":"s"} whether it works or not. Its target gains ${mg} Warping Points; a sorceress subtracts her Amazonian Cult Lore, to 1 at least (RM pp. 25–26).`}]:[])
   .concat(has(e,"Unpredictable Magic")?[{l:"Unpredictable Magic",t:"Always roll stress dice, for casting and for aiming (RM p. 18)."}]:[]),
  outcome:(r,t)=>{
   const L=N(s.lvl),ok=r>=L,aim=r-L+fin,pt=r-L+pen,acts=[],bits=[];
   if(t&&t.botch){const w=t.die&&t.die.botches||1;acts.push({l:`Record ${plural(w,"Warping Point")}`,act:"warp",n:w});bits.push(`${plural(w,"Warping Point")}, one per zero${w>=2?"; two or more bring on the Sacred Sickness (roll to overcome it below)":""}. It may strike her, do the opposite, or too much or too little (RM pp. 25, 29).`)}
   if(s.rite){acts.push({l:`Apply −${lt} long-term Fatigue`,act:"fat",n:lt,long:!0});"Personal"===s.r&&ok&&acts.push({l:`Record ${Math.max(1,mg-cl)} Warping Point${Math.max(1,mg-cl)>1?"s":""} (she is its target)`,act:"warp",n:Math.max(1,mg-cl)})}
   if(!ok){!s.rite&&acts.push({l:"Apply −1 Fatigue",act:"fat",n:1});return{cls:"fail",head:s.rite?"The rite fails":"The incantation fails",text:`${fmtN(r)} against level ${L}.${s.rite?" The sacrifice dies for nothing.":" She loses a short-term Fatigue level (RM p. 25)."} ${bits.join(" ")}`.trim(),actions:acts}}
   const hit=0===ri?"it takes effect on her":def?aim>def?`hits (beats Defense ${def})`:`misses (Defense ${def})`:aim>=ef?`hits (Ease Factor ${ef})`:`misses (Ease Factor ${ef})`;
   return{cls:"ok",head:s.rite?"The rite is cast":"The incantation is cast",text:`${fmtN(r)} against level ${L}. Aiming ${fmtN(aim)}: ${hit}. Penetration ${fmtN(pt)}. The target resists against ${res}. ${durText(s.d,ch)}. ${bits.join(" ")}`.trim(),actions:acts};
  }});
}
/* the Sacred Sickness (RM p. 29) */
function sickCheck(id){
 const e=st,c=charEff(e),ws=warpingScore(e),cl=ab(e,"Amazonian Cult Lore");
 return mkCheck({id,title:"Overcome the Sacred Sickness",sub:`The seizure lasts ${ws+1} exchange${ws?"s":""} (Warping Score + 1); she lies helpless throughout`,formula:"Intelligence + stress die against Warping Score + stress die",
  score:[{l:"Intelligence",v:c.Int,ref:"RM p. 29"}],post:[],die:"stress",nb:0,nbLines:[],ef:ws,efLabel:"Warping Score",kind:"generic",conf:!0,cond:!1,
  opp:{label:`Warping Score ${ws} + stress die`,base:ws,die:"stress"},
  notes:[{l:"Afterwards",t:`Roll a simple die less Amazonian Cult Lore ${cl}: that many more Warping Points (none below 0). Overcome: experience in the Arts used, twice the points; 7–10 points also give a Minor Virtue, more than 10 a Major one. Succumbed: the same as losses, a Minor or a Major Flaw (RM p. 29). The buttons roll that die and keep the tally.`}],
  outcome:(r,t)=>{const won=t&&t.opp?r>=t.opp.total:r>=ws;return{cls:won?"ok":"fail",head:won?"She overcomes the Sickness":"She succumbs to the Sickness",text:`${fmtN(r)} against ${t&&t.opp?fmtN(t.opp.total):ws}. Ties count for her (our reading).`,actions:[{l:won?"Overcome: roll the further Warping Points":"Succumbed: roll the further Warping Points",act:"a411sick",res:won?"over":"succ"}]}}});
}
{const G=getCheck;getCheck=function(id){
 if("r411:cast"===id)return amzOn(st)?castCheck(id):null;
 if("r411:sick"===id)return amzOn(st)?sickCheck(id):null;
 return G.apply(this,arguments);
}}
{const AA=applyAction;applyAction=function(d){
 if(!d||"a411sick"!==d.act)return AA.apply(this,arguments);
 try{
  const pts=Math.max(0,N(XP().a411sick)),die=rollDie("simple").value,cl=ab(st,"Amazonian Cult Lore"),more=Math.max(0,die-cl),tot=pts+more,res="succ"===d.res?"succ":"over";
  more&&(st.status.warpPts=warpPoints(st)+more);
  st.amz[res]=clamp(N(st.amz[res])+tot,0,999);
  const tier=tot>10?(res==="over"?"a Major Virtue":"a Major Flaw"):tot>=7?(res==="over"?"a Minor Virtue":"a Minor Flaw"):`${2*tot} experience ${res==="over"?"gained in":"lost from"} the Arts used`;
  toast(`Simple die ${die} – Amazonian Cult Lore ${cl}: ${plural(more,"more Warping Point")} recorded, ${tot} from this episode. ${res==="over"?"Overcome":"Succumbed"}: ${tier} (RM p. 29). Warping Score ${warpingScore(st)}${warpingScore(st)>=10?": at 10 her spirit leaves her body":""}.`,res==="over"?"ok":"bad");
  persist();
 }catch(z){console.error(z)}
}}

/* ---------------------------------------------------------------- Play: the Hedge tab panel */
const pkSel=(k,L,v,lbl)=>`<label class="f"><span>${lbl}</span><select data-pk="x.${k}">${optList(L,v)}</select></label>`;
function amzPanel(){
 const e=st,x=XP(),c=A(e),s=curSpell(),ch=ab(e,"Amazonian Chant"),au=N(c.aura);
 const rowFor=id=>{const k=getCheck(id);return k?row(id,H(k.title),H(k.sub||k.formula),k.blocked?"—":scoreText(k),k):""};
 const spells=c.spells.map((p,i)=>[i,`${p.n||"Unnamed"} (${p.v}${p.c} ${N(p.lvl)}${p.rite?" rite":""})`]).concat([["u","An unlisted incantation or rite…"]]);
 const cur=""===String(x.a411sp)&&c.spells.length?0:x.a411sp;
 const unl=!c.spells.length||"u"===String(x.a411sp);
 const tt=VOW.map(([v,vn])=>`<tr><th>${H(vn)}</th>${CON.map(([k])=>`<td class="n">${templeTotal(e,v,k,au)}</td>`).join("")}</tr>`).join("");
 const lt=templeTotal(e,s.v,s.c,au),L=N(s.lvl),gain=Math.max(0,lt-L);
 return`<div class="pane-h"><h3>Amazonian sorcery</h3><p class="note">${ARTZ.map(([k,n])=>`${H(n)} ${artSc(e,k)}`).join(" · ")}. Amazonian Chant ${ch}, Spellcraft ${ab(e,"Amazonian Spellcraft")}, Cult Lore ${ab(e,"Amazonian Cult Lore")}, Finesse ${ab(e,"Finesse")}, Penetration ${ab(e,"Penetration")}${c.sc.c?`; scepter ${H(AN[c.sc.c])} ${scepSc(e)}`:""}. The aura is the Situation’s (Amazon magic is of the Magic realm; RM p. 22).</p></div>
 <div class="card amz-play"><div class="fields">${pkSel("a411sp",spells,cur,"Spell")}
  ${unl?pkSel("a411v",VOW.map(a=>[a[0],a[1]]),x.a411v,"Vowel")+pkSel("a411c",CON.map(a=>[a[0],a[1]]),x.a411c,"Consonant")+`<label class="f"><span>Level</span>${numIn("x.a411lvl",' min="0" max="200"')}</label>`+pkSel("a411r",RNG.map(r=>[r,r]),x.a411r,"Range")+pkSel("a411d",DUR.map(d=>[d,d]),x.a411d,"Duration")+chk("x.a411rite","Rite")+pkSel("a411req",[["","No requisite"]].concat(ARTZ.map(a=>[a[0],a[1]])),x.a411req,"Requisite"):""}
  ${s.rite?`<label class="f"><span>Assistants’ Amazonian Cult Lore</span>${numIn("x.a411asst",' min="0" max="99"')}</label>`:""}
  <label class="f"><span>Target’s Defense total (in combat; 0 outside it)</span>${numIn("x.a411def",' min="0" max="99"')}</label></div>
  <div class="acts">${rowFor("r411:cast")}</div>
  <ul class="rnotes"><li>Hits outside combat at ${RNG.map((r,i)=>`${r} ${RNG_EF[i]}`).join(", ")} (RM p. 26).</li><li>Resisted at ${resistBase(e)} + magnitude + Amazonian Chant ${ch}; ${durText(s.d,ch)}.</li>${s.known&&s.notes?`<li>${H(s.notes)}</li>`:""}</ul></div>
 <div class="card"><h4>Temple</h4><div class="tbl-wrap"><table class="lt amz-tt"><thead><tr><th>Temple Total, aura ${au}</th>${CON.map(([,n])=>`<th class="n">${H(n)}</th>`).join("")}</tr></thead><tbody>${tt}</tbody></table></div>
  <ul class="rnotes"><li>Intelligence + Vowel + Consonant + Amazonian Spellcraft + aura${c.sc.c?" + the scepter in its Consonant":""} (RM pp. 27–28). Building a temple needs Spellcraft 3, ten days and a roofed room of 100 square feet (RM p. 27).</li>
  <li>Learning ${H(s.n||"this spell")} (${s.v}${s.c} ${L}): Temple Total ${lt} gives ${gain} point${1===gain?"":"s"} a season toward ${L}${lt>=2*L&&L>0?"; learned in one season":gain?`; about ${Math.ceil(L/gain)} seasons`:"; it cannot be learned yet"} (RM p. 27).</li>
  <li>Contemplation: Source Quality ${4+au} (4 + the aura), casting in one Art for a season (RM p. 27).</li>
  <li>Opening a Gifted apprentice: an Alala Zoi Temple Total ${templeTotal(e,"Al","Zo",au)} must be twice the Opening Ease Factor; four times keeps her Supernatural Abilities (RM p. 30).</li>
  <li>Enchanting: a superior item holds incantations up to its material and size points in magnitudes; each needs a Temple Total of twice its level (RM p. 28).</li></ul></div>
 <div class="card"><h4>Sacred Sickness</h4><div class="fields"><label class="f"><span>Warping Points that brought it on</span>${numIn("x.a411sick",' min="0" max="99"')}</label></div>
  <div class="acts">${rowFor("r411:sick")}</div>
  <p class="note">Tally: overcome ${c.over}, succumbed ${c.succ}; Warping Score ${warpingScore(e)} of 10 (RM p. 29).</p></div>`;
}
{const T=tabHedge;tabHedge=function(){
 let base=T.apply(this,arguments);
 try{if(amzOn(st)){/^\s*<p class="note">[^<]*<\/p>\s*$/.test(base)&&(base="");base=amzPanel()+base}}catch(z){console.error(z)}
 return base;
}}
{const HH=hasHedge;hasHedge=function(){try{if(amzOn(st))return!0}catch(z){}return HH.apply(this,arguments)}}
