/* ---------------------------------------------------------------- Rival Magic's two Amazon samples (RM pp. 20-21) */
/* [name, prm, score, specialty, experience by stage] as the DE samples carry them */
const AP="b:Amazonian apprenticeship";
const RMS=[
 {id:"s:polemusa",name:"Polemusa",type:"companion",label:"Polemusa",small:"An Amazon warrior, general of a raiding party",ref:"RM p. 20",
  age:27,chars:{Int:1,Per:0,Pre:0,Com:-1,Str:2,Sta:1,Dex:3,Qik:0},
  vf:[["Amazon","V"],["Improved Characteristics","V"],["Self-Confident","V"],["Tough","V"],["Ability Block","F",{d:"Other languages"}],["Ambitious","F",{sz:"Mi"}],["Oversensitive","F",{sz:"Mi"}]],
  native:["Amazon","Concise statements"],
  abil:[["Athletics","",3,"Running",{child:15,later:15}],["Area Lore","Amazonia",2,"Poliochni",{child:15}],["Bows","",4,"Scythian bow",{later:50}],["Brawl","",3,"Fist",{child:15,later:15}],
   ["Area Lore","Caucasus Mountains",3,"Routes into Georgia",{later:30}],["Chirurgy","",2,"Field dressings",{later:15}],["Hunt","",2,"Tracking",{later:15}],["Leadership","",4,"In combat",{later:50}],
   ["Ride","",3,"Surprise attacks",{later:30}],["Single Weapon","",5,"Labrys and pelta",{later:75}],["Survival","",3,"Mountains",{later:30}],["Swim","",1,"At sea",{later:5}]],
  traits:[["Ambitious",2],["Brave",2],["Insensitive",1]],conf:2,
  weapons:["Labrys","Pelta","Scythian Bow"],armor:["Amazonian Armor","full"],
  notes:"Amazonian armor, Scythian bow and quiver, labrys and pelta, horse (RM p. 20).",
  custom:"Rival Magic prints her Combat: labrys and pelta Init 0, Attack +13, Defense +8, Damage +8; Scythian bow Init –2, Attack +11, Defense +5, Damage +8; Soak +8; Encumbrance 1 (RM p. 20). Mounted, add +3 to Attack and Defense for her Ride specialty and the horse’s height, as the book does."},
 {id:"s:klymene",name:"Klymene",type:"companion",label:"Klymene",small:"An Amazon sorceress just out of her apprenticeship",ref:"RM p. 21",
  age:25,chars:{Int:2,Per:2,Pre:-1,Com:4,Str:-1,Sta:0,Dex:-1,Qik:1},
  vf:[["The Gift","V"],["Amazon Sorceress","V"],["Strong Magic","V"],["Symbolic Understanding","V"],["Affinity with (Art)","V",{d:"Zoi"}],["Improved Characteristics","V"],["Great (Characteristic)","V",{d:"Communication"}],
   ["Short-Lived Magic","F"],["Dark Secret","F",{d:"Secretly helps her brother in Amazonia"}],["Animal Companion","F",{d:"A trained wild boar she rides"}],["Driven","F",{sz:"Mi"}],["Small Frame","F"]],
  native:["Amazon","Songs"],
  appr:10,
  abil:[["Amazonian Chant","",3,"Zoi",{[AP]:30}],["Amazonian Spellcraft","",3,"Learning spells",{[AP]:30}],["Amazonian Cult Lore","",3,"Zoi",{[AP]:30}],["Animal Handling","",1,"Boars",{later:5}],
   ["Athletics","",2,"Running",{child:15}],["Awareness","",2,"Ambushes",{child:15}],["Bows","",3,"Scythian bow",{later:30}],["Brawl","",2,"Dagger",{child:15}],["Finesse","",2,"Api",{later:15}],
   ["Penetration","",1,"Zoi",{later:5}],["Ride","",1,"Shooting",{later:5}],["Swim","",1,"Underwater",{later:5}]],
  traits:[["Determined",3],["Cautious",2]],conf:1,
  weapons:["Dagger","Scythian Bow"],armor:["Amazonian Armor","full"],
  arts:{Al:3,Ma:6,Pa:1,Ap:4,Ka:1,Nu:1,So:6,Zo:6},
  spells:[["Bearding the Bull","Al","Ap",10,"Seen Stranger","Hour","Gives a Light Wound to an animal with a melancholy humor (Base 5, +1 Seen Stranger)."],
   ["Contact the Fallen Amazon Helene","Al","Zo",15,"Cousin","Hour","Summons the spirit Helene, or any Might 5 Amazon spirit she knows. Range and Duration are the Consonant’s own; the book prints none."],
   ["Hippolyta’s Strike","Al","So",5,"Seen Stranger","Momentary","Gives a Light Wound to a human target."],
   "Order the Slain Servant",
   ["Prick the Distressing Spirit","Pa","Zo",5,"Seen Stranger","Hour","Destroys 4 points of Might of a magic spirit (Base 4, +1 Seen Stranger)."],
   "Surveying the Distant Realm",
   ["The Distant Eye","Ma","So",15,"Cousin","Exchange","Her version, at Range: Cousin; the spell list prints it as level 20 at Sister (RM pp. 21, 38)."]],
  notes:"Scythian bow, a dagger and Amazon armor, made to fit her (RM p. 21).",
  custom:"Rival Magic prints her Casting Totals: Bearding the Bull +11, Contact the Fallen Amazon Helene +13, Hippolyta’s Strike +13, Order the Slain Servant +16, Prick the Distressing Spirit +11, Surveying the Distant Realm +14, The Distant Eye +16; Soak +4; Encumbrance 3 (RM p. 21). Her boar is her Animal Companion; it does not mind her Gift. As printed she breaks two creation rules, which the sheet’s checks show: two Story Flaws (Dark Secret, Animal Companion), and Affinity with Zoi, a Virtue Amazon magic cannot use (RM p. 18). Change them to suit your saga."}
];
const RMS_BY=Object.create(null);RMS.forEach(s=>RMS_BY[s.id]=s);
const artXp=s=>s*(s+1)/2;
function rmsMake(id){
 const s=RMS_BY[id];if(!s)return null;const e=blankState(s.type);
 e.info.name=s.name;e.ages.age=s.age;Object.assign(e.chars,s.chars);
 e.vf=s.vf.map(([n,kind,x])=>Object.assign({n,kind},x||{}));
 const nat=e.abil.find(a=>a.native);nat&&(nat.prm=s.native[0],nat.sp=s.native[1]);
 e.abil=e.abil.concat(s.abil.map(([n,prm,sc,sp,xps])=>({n,prm,sp,xp:5*sc*(sc+1)/2,free:0,xps:Object.assign({},xps)})));
 e.traits=s.traits.map(([t,v])=>({t,v}));e.reps=[];
 e.weapons=[{n:"Dodge"},{n:"Fist"}].concat(s.weapons.map(n=>({n})));
 e.inv=[];e.armor={mat:s.armor[0],cov:s.armor[1]};s.appr&&(e.ages.apprentAt=s.appr);
 "function"==typeof invSyncGrants&&invSyncGrants(e);
 if(s.arts&&e.amz){Object.keys(s.arts).forEach(k=>{e.amz.arts[k]=artXp(s.arts[k])});
  e.amz.spells=s.spells.map(x=>"string"==typeof x?AMZ().spell(x):{n:x[0],v:x[1],c:x[2],lvl:x[3],r:x[4],d:x[5],rite:!1,req:"",notes:x[6],ref:"RM p. 21",bi:-1}).filter(Boolean)}
 e.bio.concept=s.small+".";e.bio.notes=`${s.custom}\n\nEquipment: ${s.notes}`;
 return e;
}
/* readied weapons and worn armor are not also carried: the Inventory moves an item out when it is readied or worn,
   so the 4.9.9.8 samples counted their load twice (the Knight: Encumbrance 5, not the book's 2) */
function unCarry(e){
 if(!e||!Array.isArray(e.inv))return e;
 (e.weapons||[]).forEach(w=>{const i=e.inv.findIndex(x=>"weapon"===x.cat&&x.w===w.n&&"carried"===invWhere(x));i>=0&&(invQty(e.inv[i])>1?e.inv[i].qty=invQty(e.inv[i])-1:e.inv.splice(i,1))});
 const a=e.armor;if(a&&a.mat&&"None"!==a.mat){const i=e.inv.findIndex(x=>"armor"===x.cat&&x.mat===a.mat&&"carried"===invWhere(x));i>=0&&e.inv.splice(i,1)}
 return e;
}
if(window.AMSAMPLE){const O=Object.assign({},window.AMSAMPLE);Object.assign(window.AMSAMPLE,{
 is:f=>!!RMS_BY[f]||O.is(f),
 chips(type,from){const ok=RMS.filter(s=>s.type===type);return O.chips(type,from)+ok.map(s=>`<button type="button" data-mn-from="${s.id}" aria-pressed="${from===s.id}"><b>${s.label}</b><small>${s.small} (${s.ref})</small></button>`).join("")},
 note(type,from){const s=RMS_BY[from];return s?s.type===type?`<p class="mn-note">${s.name} is Rival Magic’s sample (${s.ref}), ready to play or change.</p>`:"":O.note(type,from)},
 make(from,type){const s=RMS_BY[from];return s?s.type===type?rmsMake(from):null:unCarry(O.make(from,type))},
 list:()=>O.list().concat(RMS.map(s=>s.id.slice(2)))
})}
window.amRmSample=rmsMake;
