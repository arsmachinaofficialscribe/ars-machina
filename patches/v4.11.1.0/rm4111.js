/* ================================================================ v4.11.1.0: Rival Magic corrections and additions
   Pages verified against the printed lines; see docs/SOURCE-VERIFICATION-v4.11.1.0.txt. */

/* "The following Major Supernatural Virtues ... Each one grants a Supernatural Ability at a score of 1" (RM p. 83).
   Hex and Summon Animals are already Definitive Edition Virtues (DE pp. 85, 111); the other seven are new.
   Their grants are added to the 4.10.0.0 grant table by the patch script (book "RM"). */
["Sjonhverfing","Spadomur","Storm’s Eye","Threads of Fate","Valgaldrar","Wildfire","Winter’s Breath"]
 .forEach(n=>{VF_BY[n]||(VF_BY[n]={n,kind:"V",sz:"Ma",type:"Supernatural",p:83,src:"RM"})});

/* the scepter: RM p. 28 says it "only aids the sorceress when she is casting or learning incantations",
   and also that it adds to "any Temple Total that concerns the Consonant" and, finally, to aiming rolls.
   Defaults keep the restrictive sentence for Temple Totals and the printed third addition for aiming. */
window.amOptAdd&&amOptAdd([
 {id:"amzScepTT",grp:"home",def:!1,by:"ours",l:"Amazon scepter: add it to every Temple Total in its Consonant",
  x:"Rival Magic says the scepter only aids casting or learning incantations, and also that it adds to any Temple Total of its Consonant. Recommended (off): it adds to Temple Totals for learning incantations only. On: also for learning rites and for Opening an apprentice.",ref:"RM pp. 28, 30"},
 {id:"amzScepAimOnce",grp:"home",def:!1,by:"ours",l:"Amazon scepter: count it once in aiming",
  x:"Aiming is Casting Total – level + Finesse, and the scepter is already in the casting total; the book then adds it to aiming rolls as well. Recommended (off): it is added again, as printed. On: it counts once, through the casting total.",ref:"RM pp. 26, 28"}
]);
