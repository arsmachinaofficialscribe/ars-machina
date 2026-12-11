/* ---------------------------------------------------------------- 4.11.1.0 audit fixes */
/* Horrifying Appearance — Three Heads is a Major Supernatural Flaw (RM p. 83): saved records with the old name are renamed */
{const fixTH=s=>{try{s&&Array.isArray(s.vf)&&s.vf.forEach(v=>{v&&"Appearance — Three Heads"===v.n&&(v.n="Horrifying Appearance — Three Heads",v.kind="F")})}catch(z){}return s};
 const m=migrate;migrate=function(){return fixTH(m.apply(this,arguments))};fixTH(st)}
/* Magic Aura Temple: the temple starts at a Magic aura of 3 (RM p. 19). The Flaw usually arrives after the record was made,
   so the aura is raised once when the Flaw is taken (amz.mat remembers it) and put back to 1 if the Flaw is removed */
function syncTemple(s){try{
 if(!s||!s.amz||"object"!=typeof s.amz)return;
 const f=Array.isArray(s.vf)&&s.vf.some(v=>v&&"Magic Aura Temple"===v.n),a=s.amz;
 if(f&&!a.mat){a.aura<3&&(a.aura=3);a.mat=!0}
 else if(!f&&a.mat){3===a.aura&&(a.aura=1);a.mat=!1}
}catch(z){console.error(z)}}
{const m=migrate;migrate=function(){const s=m.apply(this,arguments);syncTemple(s);return s};
 const R=renderAll;renderAll=function(){syncTemple(st);return R.apply(this,arguments)};syncTemple(st)}
