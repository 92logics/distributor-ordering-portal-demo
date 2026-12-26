
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let toastT;
function toast(msg){ let t = $('#toast'); if(!t){ t = document.createElement('div'); t.id='toast'; t.className='toast'; t.setAttribute('role','status'); document.body.appendChild(t);} t.textContent = msg; t.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>{t.hidden=true;}, 3500); }
function initTabs(){
  const tabs = $$('[role=tab]');
  function show(tab, focus){
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; });
    if (focus) tab.focus();
    if (history.replaceState) history.replaceState(null, '', '#' + tab.getAttribute('aria-controls'));
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', e => {
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); show(tabs[j], true); }
    });
  });
  const h = location.hash.slice(1);
  const start = tabs.find(t => t.getAttribute('aria-controls') === h) || tabs[0];
  if (start) show(start);
}
document.addEventListener('DOMContentLoaded', initTabs);


const prods = [
  {id:'P1', n:'Insulated bottle 500 ml', c:'Drinkware', p:6.4, icon:'🧴', min:50},
  {id:'P2', n:'Ceramic mug 350 ml', c:'Drinkware', p:3.1, icon:'☕', min:72},
  {id:'P3', n:'Cotton tote bag', c:'Bags', p:2.2, icon:'👜', min:100},
  {id:'P4', n:'Drawstring backpack', c:'Bags', p:2.9, icon:'🎒', min:100},
  {id:'P5', n:'Metal ballpoint pen', c:'Writing', p:0.85, icon:'🖊️', min:250},
  {id:'P6', n:'Notebook A5, hardcover', c:'Writing', p:3.6, icon:'📓', min:50},
  {id:'P7', n:'Polo shirt', c:'Apparel', p:9.8, icon:'👕', min:25},
  {id:'P8', n:'Cap, embroidered', c:'Apparel', p:5.5, icon:'🧢', min:50},
];
const DECO = {'Drinkware':['Pad print','Laser engraving'], 'Bags':['Screen print','Heat transfer'], 'Writing':['Pad print','Laser engraving'], 'Apparel':['Embroidery','Screen print']};
let cart = [{id:'P3', deco:'Screen print', q:250}, {id:'P5', deco:'Pad print', q:500}];
const orders = [
  {id:'SO-5521', d:'18 Dec 2026', items:'Cotton tote bag × 500', step:2},
  {id:'SO-5508', d:'09 Dec 2026', items:'Polo shirt × 60, Cap × 100', step:4},
  {id:'SO-5490', d:'01 Dec 2026', items:'Ceramic mug × 144', step:3},
];
const OSTEPS = ['Order received', 'Artwork approved', 'In production', 'Shipped', 'Delivered'];
let osel = 0;
const money = v => '$' + v.toFixed(2);
const prod = id => prods.find(p => p.id===id);
function renderCat(){
  const q = $('#pq').value.trim().toLowerCase(), c = $('#pc').value;
  const list = prods.filter(p => (c==='all'||p.c===c) && (!q || p.n.toLowerCase().includes(q)));
  $('#cat').innerHTML = list.map(p => '<article class="card prod"><div class="thumb" aria-hidden="true">' + p.icon + '</div><h3 style="margin:0">' + esc(p.n) + '</h3><span class="small muted">' + p.c + ' · min. ' + p.min + '</span><span class="price">from ' + money(p.p) + '</span><label for="dq-' + p.id + '" class="small">Decoration</label><select id="dq-' + p.id + '" style="margin-top:0">' + DECO[p.c].map(d => '<option>' + d + '</option>').join('') + '</select><label for="qq-' + p.id + '" class="small">Quantity</label><input id="qq-' + p.id + '" type="number" min="' + p.min + '" step="1" value="' + p.min + '" style="margin-top:0"><button type="button" class="primary small" data-add="' + p.id + '">Add to quote</button></article>').join('') || '<p class="muted">No products match.</p>';
}
function renderCart(){
  $('#cartRows').innerHTML = cart.map((c,k) => { const p = prod(c.id); return '<tr><td>' + esc(p.n) + '</td><td>' + esc(c.deco) + '</td><td><label class="sr-only" for="cq-' + k + '">Quantity for ' + esc(p.n) + '</label><input id="cq-' + k + '" type="number" min="' + p.min + '" value="' + c.q + '" data-cq="' + k + '" style="width:6rem"></td><td>' + money(p.p) + '</td><td>' + money(p.p*c.q) + '</td><td><button type="button" class="small icon-btn" data-rm="' + k + '" aria-label="Remove ' + esc(p.n) + '" title="Remove"><span aria-hidden="true">✕</span></button></td></tr>'; }).join('') || '<tr><td colspan="6" class="muted">Your quote cart is empty. Add products from the catalogue.</td></tr>';
  $('#cartTotal').textContent = 'Estimated total: ' + money(cart.reduce((s,c)=>s+prod(c.id).p*c.q, 0)) + ' (before setup and shipping)';
  renderSugg();
}
const PAIRS = {'Bags':['P6','Pairs well with tote bags for event giveaway packs.'], 'Writing':['P6','Often ordered together as a desk set.'], 'Drinkware':['P3','A tote bag makes a popular bundle with drinkware.'], 'Apparel':['P8','Caps are often added to apparel orders.']};
function renderSugg(){
  const box = $('#sugg');
  if (!cart.length) { box.innerHTML = '<p class="muted">Add a product to see suggestions.</p>'; return; }
  const cats = [...new Set(cart.map(c => prod(c.id).c))];
  const seen = new Set(cart.map(c => c.id));
  const out = [];
  cats.forEach(c => { const [id, why] = PAIRS[c]; if (!seen.has(id) && !out.some(o => o.id===id)) out.push({id, why}); });
  if (!out.length) out.push({id:'P1', why:'A popular add-on for corporate orders.'});
  box.innerHTML = out.map(o => { const p = prod(o.id); return '<div class="thread"><strong>' + p.icon + ' ' + esc(p.n) + '</strong> <span class="small muted">from ' + money(p.p) + '</span><br><span class="small">' + esc(o.why) + '</span><br><button type="button" class="small" data-sadd="' + p.id + '" style="margin-top:.3rem">Add to quote</button></div>'; }).join('');
}
function renderOrders(){
  $('#ordList').innerHTML = orders.map((o,k) => '<li><button type="button" class="pick" data-ord="' + k + '" aria-current="' + (k===osel) + '"><strong>' + o.id + '</strong> · ' + o.d + '<br><span class="small muted">' + esc(o.items) + '</span><br><span class="badge ' + (o.step===4?'b-ok':'b-info') + '">' + OSTEPS[o.step] + '</span></button></li>').join('');
  const o = orders[osel];
  $('#ordTitle').textContent = 'Order status · ' + o.id;
  $('#ordTl').innerHTML = OSTEPS.map((s,k) => '<li class="' + (k < o.step ? 'done' : k === o.step ? 'now' : '') + '"><strong>' + s + '</strong>' + (k === o.step ? ' <span class="small muted">(current)</span>' : '') + '</li>').join('');
}
function add(id, deco, q){ const ex = cart.find(c => c.id===id && c.deco===deco); if (ex) ex.q += q; else cart.push({id, deco, q}); renderCart(); toast(prod(id).n + ' added to quote'); }
document.addEventListener('DOMContentLoaded', () => {
  renderCat(); renderCart(); renderOrders();
  $('#pq').addEventListener('input', renderCat); $('#pc').addEventListener('change', renderCat);
  $('#cat').addEventListener('click', e => { const b = e.target.closest('[data-add]'); if(!b) return; const id = b.dataset.add; const p = prod(id); let q = parseInt($('#qq-' + id).value, 10); if (!(q >= p.min)) { q = p.min; toast('Minimum quantity is ' + p.min); } add(id, $('#dq-' + id).value, q); });
  $('#cartRows').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if(!b) return; cart.splice(+b.dataset.rm, 1); renderCart(); });
  $('#cartRows').addEventListener('change', e => { const k = e.target.dataset.cq; if (k == null) return; const p = prod(cart[+k].id); cart[+k].q = Math.max(p.min, parseInt(e.target.value, 10) || p.min); renderCart(); });
  $('#sugg').addEventListener('click', e => { const b = e.target.closest('[data-sadd]'); if(!b) return; const p = prod(b.dataset.sadd); add(p.id, DECO[p.c][0], p.min); });
  $('#quoteBtn').addEventListener('click', () => { $('#quoteMsg').textContent = cart.length ? 'Quote request prepared for ' + cart.length + ' line(s) (example data, nothing sent).' : 'Add products first.'; });
  $('#ordList').addEventListener('click', e => { const b = e.target.closest('[data-ord]'); if(!b) return; osel = +b.dataset.ord; renderOrders(); $('[data-ord="' + osel + '"]').focus(); });
});
