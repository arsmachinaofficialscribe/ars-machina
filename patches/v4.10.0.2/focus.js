/* The control that has focus survives a redraw that rebuilt it (Play and Build share this; it replaces the two
   copies 4.10.0.1 had). A text or number field is put back in place of its new copy, so it keeps its caret and
   selection; any other control (Play only, after a change that moved focus) gets its new copy focused. */
const TEXTY = function (a) {
  return /^(INPUT|TEXTAREA)$/.test(a.tagName) && !/^(checkbox|radio|button|submit|reset|range|file|color|image|hidden)$/.test(a.type);
};
function keyOf(a) {
  const q = function (n) { return "[" + n + '="' + CSS.escape(a.getAttribute(n)) + '"]'; };
  if (a.hasAttribute("data-pk")) return q("data-pk");
  if (a.hasAttribute("data-k")) return q("data-k");
  if (a.hasAttribute("data-lv")) return q("data-lv") + '[data-lv-k="' + CSS.escape(a.getAttribute("data-lv-k") || "") + '"]';
  if (a.id) return "#" + CSS.escape(a.id);
  const d = [].filter.call(a.attributes, function (x) { return /^data-/.test(x.name) && !/^data-(on|open|sel|state)$/.test(x.name); });
  return d.length ? d.map(function (x) { return "[" + x.name + '="' + CSS.escape(x.value) + '"]'; }).join("") : null;
}
let ANY = 0;   /* > 0 while a redraw follows a change that moved focus elsewhere */
function take(host) {
  const a = document.activeElement;
  if (!a || a === document.body || !host || !host.contains(a)) return null;
  const text = TEXTY(a);
  if (!text && !ANY) return null;
  const q = keyOf(a); if (!q) return null;
  const same = [].filter.call(host.querySelectorAll(q), function (x) { return x.tagName === a.tagName; });
  let s0 = null, s1 = null, sd;
  try { s0 = a.selectionStart; s1 = a.selectionEnd; sd = a.selectionDirection; } catch (z) {}
  return { a: a, q: q, i: Math.max(0, same.indexOf(a)), text: text, s0: s0, s1: s1, sd: sd };
}
function caret(r) {
  if (r.s0 == null || !r.a.setSelectionRange) return;
  try { r.a.setSelectionRange(r.s0, r.s1, r.sd || "none"); } catch (z) {}
}
function give(host, r, scope) {
  if (!r) return;
  /* kept, but moved by the redraw: moving a field blurs it */
  if (r.a.isConnected) {
    if (document.activeElement !== r.a && (scope || host).contains(r.a)) { r.a.focus({ preventScroll: true }); r.text && caret(r); }
    return;
  }
  const a = r.a, L = [].filter.call((scope || host).querySelectorAll(r.q), function (x) {
    if (!r.text) return x.tagName === a.tagName;
    return x.tagName === a.tagName ? x.type === a.type : a.tagName === "TEXTAREA" && x.tagName === "INPUT" && x.type === "text";
  });
  const n = L[r.i] || L[0]; if (!n) return;
  if (!r.text) { n.focus({ preventScroll: true }); return; }
  /* Build makes a growing text box out of a plain text field after each redraw; when the kept field is such a box
     and its new copy is still the plain field, keep what made it a growing box */
  const grow = a.tagName !== n.tagName;
  [].slice.call(a.attributes).forEach(function (x) {
    x.name !== "value" && x.name !== "type" && !n.hasAttribute(x.name) && !(grow && /^(style|rows|data-f975one)$/.test(x.name)) && a.removeAttribute(x.name);
  });
  [].slice.call(n.attributes).forEach(function (x) {
    x.name !== "value" && x.name !== "type" && a.getAttribute(x.name) !== x.value && a.setAttribute(x.name, x.value);
  });
  grow && a.classList.add("f975-grow");
  const v = n.tagName === "TEXTAREA" ? n.value : n.getAttribute("value") || "";
  a.__amSrc = n.__amSrc; a.__amShell = n.__amShell;
  n.replaceWith(a);
  const same = String(a.value) === String(v) || (a.type === "number" && v !== "" && Number(a.value) === Number(v));
  same || (a.value = v);
  a.focus({ preventScroll: true });
  same && document.activeElement === a && a.selectionStart !== r.s0 && caret(r);
}
window.amFocusKeep = { take: take, give: give };

/* Play: a change that fires because focus is moving (Tab, or a click elsewhere) redraws after focus has arrived, and
   the control it arrived on keeps focus (it was rebuilt, so Tab left focus on the page) */
window.amPlayAfterBlur = function () {
  setTimeout(function () { ANY++; try { renderPlay(); } finally { ANY--; } }, 0);
};

/* Play number fields keep to their own limits: the maximum while typing (and a minimum of 0 or below), both when
   the field is left. Long-term Fatigue took 25 for a 0-5 field. */
window.amClampNum = function (t, commit) {
  let v = t.value === "" ? 0 : num(t.value);
  const lo = t.min === "" ? NaN : Number(t.min), hi = t.max === "" ? NaN : Number(t.max);
  if (hi === hi && v > hi) v = hi;
  if (lo === lo && v < lo && (commit || lo <= 0)) v = lo;
  return v;
};

/* Build: the field being typed in survives a redraw of its section (from 4.10.0.1, now through the shared helper) */
{ const WS = window.amWorkSet; if (WS) window.amWorkSet = function () {
  const w = document.getElementById("work"), r = take(w), sec = r && r.a.closest("section.folio"), sid = sec && sec.id;
  const out = WS.apply(this, arguments);
  try { r && give(w, r, sid && document.getElementById(sid)); } catch (z) { console.error(z); }
  return out;
}; }
