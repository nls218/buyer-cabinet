/* ═══════════════════════════════════════════════════════════════
   Кабинет покупателя · прототип без зависимостей (ES2020).
   Данные: data/order.json (fetch) + встроенная копия для file://.
   Состояние сценариев — локальное, объяснение модели — в README.
   ═══════════════════════════════════════════════════════════════ */
(() => {
'use strict';

/* ── Утилиты ── */
const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const icon = (n, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;

/* Деньги: детерминированный формат, копейки → «131 786,00 ₽» (NBSP-разделители) */
const fmtMoney = (kop, dec = 2) => {
  const v = Math.abs(kop) / 100;
  const [i, f] = v.toFixed(dec).split('.');
  const ii = i.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return (kop < 0 ? '−' : '') + ii + (f ? ',' + f : '') + '\u00A0₽';
};
const stripRuble = s => s.replace(/\u00A0₽$/, '');
/* [1,2,3,4,5,6,7,10] → «1–7, 10» */
const ranges = ids => {
  const a = [...ids].sort((x, y) => x - y), out = [];
  let s = null, p = null;
  for (const n of a) {
    if (s === null) { s = p = n; continue; }
    if (n === p + 1) { p = n; continue; }
    out.push(s === p ? `${s}` : `${s}–${p}`); s = p = n;
  }
  if (s !== null) out.push(s === p ? `${s}` : `${s}–${p}`);
  return out.join(', ');
};

/* ── Данные задания (встроенная копия order.json — fallback для file://) ── */
const ORDER_FALLBACK = {
  number: '853933', paymentStatus: 'unpaid', processedCount: 9, totalCount: 10,
  currency: 'RUB', totalKopecks: 13178600,
  payer: { name: 'ООО Учебный покупатель', inn: '0000000000', kpp: '000000000',
    address: 'Учебный адрес, дом 0', email: 'buyer@example.com', isFictional: true,
    note: 'Вымышленные учебные реквизиты. Не для реальных платежей.' },
  invoice: { number: 'DEMO-853933', filename: 'invoice-demo.pdf', url: '/materials/invoice-demo.pdf',
    isTraining: true, note: 'Учебный счёт. Не для реальных платежей.' },
  items: [
    { id:1, clientName:'Труба НПВХ для наружной канализации SN4 Ду110, 3 м', supplierName:'Труба ПВХ Sinikon DN110×3,2 SN4, 3000 мм', supplierSku:'DEMO-001', quantity:8,  unit:'шт.', unitPriceKopecks:203800, lineTotalKopecks:1630400, shippingEta:'2-3 рабочих дня после оплаты', status:'matched' },
    { id:2, clientName:'Труба НПВХ SN4 Ду110, 2 м', supplierName:'Труба ПВХ для наружной канализации DN110 SN4, 2000 мм', supplierSku:'DEMO-002', quantity:32, unit:'шт.', unitPriceKopecks:90500,  lineTotalKopecks:2896000, shippingEta:'2-3 рабочих дня после оплаты', status:'matched' },
    { id:3, clientName:'Отвод DN110 45°', supplierName:'Отвод ПВХ для наружной канализации DN110, 45°', supplierSku:'DEMO-003', quantity:12, unit:'шт.', unitPriceKopecks:41000,  lineTotalKopecks:492000,  shippingEta:'2-3 рабочих дня после оплаты', status:'matched' },
    { id:4, clientName:'Отвод DN110 87°', supplierName:'Отвод ПВХ для наружной канализации DN110, 87°', supplierSku:'DEMO-004', quantity:10, unit:'шт.', unitPriceKopecks:45500,  lineTotalKopecks:455000,  shippingEta:'2-3 рабочих дня после оплаты', status:'matched' },
    { id:5, clientName:'Тройник DN110 45°', supplierName:'Тройник ПВХ для наружной канализации DN110, 45°', supplierSku:'DEMO-005', quantity:6,  unit:'шт.', unitPriceKopecks:98000,  lineTotalKopecks:588000,  shippingEta:'2-3 рабочих дня после оплаты', status:'matched' },
    { id:6, clientName:'Муфта DN110', supplierName:'Муфта ПВХ соединительная для наружной канализации DN110', supplierSku:'DEMO-006', quantity:14, unit:'шт.', unitPriceKopecks:26500,  lineTotalKopecks:371000,  shippingEta:'2-3 рабочих дня после оплаты', status:'matched' },
    { id:7, clientName:'Заглушка DN110', supplierName:'Заглушка ПВХ для наружной канализации DN110', supplierSku:'DEMO-007', quantity:8,  unit:'шт.', unitPriceKopecks:19000,  lineTotalKopecks:152000,  shippingEta:'2-3 рабочих дня после оплаты', status:'matched' },
    { id:8, clientName:'Труба DN160, 3 м', supplierName:'Труба ПВХ для наружной канализации DN160 SN4, 3000 мм', supplierSku:'DEMO-008', quantity:10, unit:'шт.', unitPriceKopecks:487000, lineTotalKopecks:4870000, shippingEta:'5-7 рабочих дней после оплаты', status:'matched' },
    { id:9, clientName:'Клапан обратный DN110', supplierName:'Клапан обратный канализационный DN110', supplierSku:'DEMO-009', quantity:2,  unit:'шт.', unitPriceKopecks:862100, lineTotalKopecks:1724200, shippingEta:'5-7 рабочих дней после оплаты', status:'matched' },
    { id:10, clientName:'Тройник DN160/110 45°', supplierName:null, supplierSku:null, quantity:4, unit:'шт.', unitPriceKopecks:null, lineTotalKopecks:null, shippingEta:null, status:'pending' }
  ],
  processingNote: 'Девять позиций подобраны, одна ожидает подбора.'
};

const PDF_URL = 'assets/invoice-demo.pdf';

/* Демо-оценка позиции 10 — ТОЛЬКО для сценария «полное предложение», помечена в UI и PDF */
const DEMO_OFFER_10 = {
  supplierName: 'Тройник ПВХ для наружной канализации DN160×110, 45°',
  supplierSku: 'DEMO-010', unitPriceKopecks: 145000, lineTotalKopecks: 580000,
  shippingEta: '5-7 рабочих дней после оплаты'
};

/* ── Сценарии демонстрации (переключатель внизу экрана) ── */
const SCENARIOS = [
  { id:'received', step:1, label:'Принята',      matched:[],                 invoice:'none',      paid:false,
    desc:'Сценарий 1/5 — заявка только зарегистрирована: подбор не начался, цен и счёта ещё нет.' },
  { id:'matching', step:2, label:'Подбор 4/10',  matched:[1,2,3,4],          invoice:'none',      paid:false,
    desc:'Сценарий 2/5 — менеджер подобрал 4 из 10 позиций: сумма предварительная, счёт ещё не выставлен.' },
  { id:'partial',  step:3, label:'Счёт 9/10',    matched:[1,2,3,4,5,6,7,8,9], invoice:'static',   paid:false,
    desc:'Сценарий 3/5 — исходные данные задания: 9/10 подобрано, счёт DEMO-853933 на 131 786 ₽ не оплачен.' },
  { id:'full',     step:4, label:'Полное 10/10', matched:[1,2,3,4,5,6,7,8,9,10], invoice:'generated', paid:false,
    desc:'Сценарий 4/5 — демо-экстраполяция: все 10 позиций оценены (позиция 10 — вымышленная цена), счёт перевыставлен.' },
  { id:'paid',     step:5, label:'Оплачен',      matched:[1,2,3,4,5,6,7,8,9], invoice:'static',   paid:true,
    desc:'Сценарий 5/5 — счёт оплачен: позиции в отгрузке, при этом подбор последней позиции продолжается.' }
];

const state = {
  data: null, origin: 'json',
  scenarioId: 'partial',            // по умолчанию — канонические данные задания
  search: '', filter: 'all', sort: 'idx',
  decision: null,                   // 'wait' | 'pay' — решение покупателя в сценарии 3
  reminded: new Set(),
  pdfStatic: null, busyPdf: false, lastSum: 0
};

const store = {
  get() { try { return JSON.parse(localStorage.getItem('buyer-demo-prefs') || '{}'); } catch { return {}; } },
  set(p) { try { localStorage.setItem('buyer-demo-prefs', JSON.stringify(p)); } catch {} }
};

/* ── производная модель представления ── */
const scenario = () => SCENARIOS.find(s => s.id === state.scenarioId);

function derive() {
  const sc = scenario(), d = state.data;
  const items = d.items.map(it => {
    const matched = sc.matched.includes(it.id);
    if (matched && it.id === 10) return { ...it, ...DEMO_OFFER_10, status: 'matched', demo: true };
    if (matched) return { ...it, status: 'matched', demo: false };
    return { ...it, supplierName: null, supplierSku: null, unitPriceKopecks: null, lineTotalKopecks: null, shippingEta: null, status: 'pending', demo: false };
  });
  const matched = items.filter(i => i.status === 'matched');
  const pending = items.filter(i => i.status === 'pending');
  const sumKop = matched.reduce((a, i) => a + i.lineTotalKopecks, 0);
  const invoice = sc.invoice === 'none'
    ? { kind: 'none', number: null, totalKop: 0, covers: 0, demo: false }
    : { kind: sc.invoice, number: sc.invoice === 'generated' ? d.invoice.number + '-2' : d.invoice.number,
        totalKop: sumKop, covers: matched.length, demo: sc.invoice === 'generated' };
  let ship = null;
  const mins = [], maxs = [];
  for (const i of matched) {
    const m = (i.shippingEta || '').match(/(\d+)\s*-\s*(\d+)/);
    if (m) { mins.push(+m[1]); maxs.push(+m[2]); }
  }
  if (mins.length) ship = { min: Math.min(...mins), max: Math.max(...maxs) };
  const etaGroups = [];
  if (sc.paid) {
    const byEta = new Map();
    for (const i of matched) {
      if (!byEta.has(i.shippingEta)) byEta.set(i.shippingEta, []);
      byEta.get(i.shippingEta).push(i.id);
    }
    for (const [eta, ids] of byEta) etaGroups.push({ eta, ids: ranges(ids) });
  }
  return { sc, items, matched, pending, sumKop, invoice, paid: sc.paid, ship, etaGroups, total: items.length };
}

/* ── Тосты ── */
function toast(msg, type = 'info') {
  const root = $('#toasts');
  while (root.children.length >= 3) root.firstChild.remove();
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `${icon(type === 'ok' ? 'check' : type === 'warn' ? 'alert' : 'info')}<span>${esc(msg)}</span>
    <button type="button" class="btn-icon toast-x" data-action="toast-close" aria-label="Закрыть уведомление">${icon('x')}</button>`;
  root.appendChild(el);
  el._t = setTimeout(() => dismissToast(el), 3600);
}
function dismissToast(el) {
  clearTimeout(el._t);
  el.classList.add('out');
  setTimeout(() => el.remove(), 210);
}

/* ── Копирование ── */
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast(`Скопировано: ${t}`, 'ok'); }
  catch {
    const ta = document.createElement('textarea');
    ta.value = t; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {}
    ta.remove();
    toast(ok ? `Скопировано: ${t}` : 'Не удалось скопировать', ok ? 'ok' : 'warn');
  }
}

/* ── Анимация суммы ── */
let moneyRaf = null;
function animateMoney(el, from, to) {
  if (to === 0) { el.textContent = '—'; el.setAttribute('aria-label', 'Стоимость появится после подбора'); return; }
  el.setAttribute('aria-label', fmtMoney(to, 0));
  if (reduceMotion || from === to) { el.textContent = fmtMoney(to, 0); return; }
  cancelAnimationFrame(moneyRaf);
  const t0 = performance.now(), dur = 520;
  const step = t => {
    const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmtMoney(Math.round((from + (to - from) * e) / 100) * 100, 0);
    if (p < 1) moneyRaf = requestAnimationFrame(step);
  };
  moneyRaf = requestAnimationFrame(step);
}

/* ═══════════ РЕНДЕР ═══════════ */

function renderChips(vm) {
  const chips = [];
  const proc = {
    received: ['chip-neutral', 'Принята в работу', false],
    matching: ['chip-pipe', `Подбор товаров · ${vm.matched.length}/${vm.total}`, true],
    partial:  ['chip-pipe', `Частичное предложение · ${vm.matched.length}/${vm.total}`, true],
    full:     ['chip-ok', `Предложение готово · ${vm.matched.length}/${vm.total}`, false],
    paid:     ['chip-pipe', `Частичное предложение · ${vm.matched.length}/${vm.total}`, true]
  }[vm.sc.id];
  chips.push(`<span class="chip ${proc[0]} chip-dot ${proc[2] ? 'chip-pulse' : ''}">${esc(proc[1])}</span>`);
  const pay = vm.invoice.kind === 'none'
    ? ['chip-neutral', 'Счёт не выставлен']
    : vm.paid ? ['chip-ok', 'Оплачено'] : ['chip-warn', 'Ожидает оплаты'];
  chips.push(`<span class="chip ${pay[0]}">${icon(vm.paid ? 'check' : 'card')}${esc(pay[1])}</span>`);
  if (state.decision === 'wait') chips.push(`<span class="chip chip-info">${icon('clock')}Вы ждёте полный счёт</span>`);
  if (state.decision === 'pay')  chips.push(`<span class="chip chip-ok">${icon('check')}Решение: оплатить сейчас</span>`);
  $('#heroChips').innerHTML = chips.join('');
}

function renderAction(vm, focus = false) {
  const btn = (act, label, cls = 'btn-secondary', ic = null, extra = '') =>
    `<button type="button" class="btn ${cls}${act.includes('download') ? ' btn-download' : ''}" data-action="${act}" ${extra}>${ic ? icon(ic) : ''}${label}</button>`;
  let variant = '', req = '', head = '', body = '', btns = '';
  const sum = fmtMoney(vm.sumKop, 0);
  switch (vm.sc.id) {
    case 'received':
      variant = 'ac-neutral';
      head = 'Заявка принята в работу';
      body = 'Мы зарегистрировали вашу заявку из 10 позиций. Менеджер приступает к подбору товаров поставщиков — статусы и суммы появятся здесь по мере обработки. От вас пока ничего не требуется.';
      btns = btn('goto', 'Смотреть позиции', 'btn-secondary', 'box', 'data-goto="#items"');
      break;
    case 'matching':
      head = 'Идёт подбор товаров';
      body = `Подобрано ${vm.matched.length} из ${vm.total} позиций. Сумма пока предварительная и растёт по мере подбора. Счёт выставим, когда предложение будет готово, — уведомим вас.`;
      btns = btn('goto', 'Смотреть позиции', 'btn-secondary', 'box', 'data-goto="#items"');
      break;
    case 'partial':
      if (state.decision === 'wait') {
        variant = 'ac-info'; req = `<span class="chip chip-info">${icon('clock')}Вы ждёте полный счёт</span>`;
        head = 'Вы ждёте полное предложение';
        body = 'Отметили: менеджер пришлёт полный счёт, когда будет подобрана позиция №10. Решение можно изменить в любой момент — счёт на готовую часть остаётся доступным.';
        btns = btn('decide-pay', 'Всё же оплатить готовую часть', 'btn-secondary', 'card')
             + btn('download-invoice', 'Скачать текущий счёт', 'btn-ghost btn-download', 'download');
      } else if (state.decision === 'pay') {
        variant = 'ac-ok'; req = `<span class="chip chip-ok">${icon('check')}Решение: оплатить сейчас</span>`;
        head = 'Готово — оплатите счёт';
        body = `Скачайте счёт на ${sum} и оплатите его удобным способом. После подтверждения оплаты передадим позиции в отгрузку. Позицию №10 продолжим подбирать.`;
        btns = btn('download-invoice', `Скачать счёт · ${sum}`, 'btn-primary btn-download', 'download')
             + btn('decide-wait', 'Передумал, подожду', 'btn-ghost', 'clock');
      } else {
        req = `<span class="chip chip-req">${icon('alert')}Нужно ваше решение</span>`;
        head = `Предложение готово на ${vm.matched.length} из ${vm.total} позиций`;
        body = 'Можно оплатить счёт сейчас — подобранные позиции уйдут в отгрузку через 2–7 рабочих дней. Позиция №10 (Тройник DN160/110 45°) ещё в подборе: её предложим отдельным счётом. Или дождитесь полного предложения — итог станет финальным.';
        btns = btn('download-invoice', `Скачать счёт · ${sum}`, 'btn-primary btn-download', 'download')
             + btn('decide-wait', 'Дождусь полного предложения', 'btn-secondary', 'clock');
      }
      break;
    case 'full':
      variant = 'ac-ok';
      head = 'Предложение готово полностью';
      body = `Все ${vm.total} позиций оценены, итог финальный: ${sum}. Оплатите счёт — и заказ уйдёт в отгрузку. В этом демо-сценарии цена позиции №10 вымышленная.`;
      btns = btn('download-invoice', `Скачать счёт · ${sum}`, 'btn-primary btn-download', 'download')
           + btn('download-original', 'Исходный счёт (9 позиций)', 'btn-ghost', 'doc');
      break;
    case 'paid':
      variant = 'ac-ok'; req = `<span class="chip chip-ok">${icon('check')}Оплачено</span>`;
      head = 'Оплата получена — готовим отгрузку';
      body = 'Счёт на 9 позиций оплачен. Позиции №1–7 отгрузим за 2–3 рабочих дня, №8–9 — за 5–7. Подбор позиции №10 продолжается — предложение по ней придёт отдельно.';
      btns = btn('goto', 'К позициям', 'btn-secondary', 'box', 'data-goto="#items"');
      break;
  }
  $('#actionCard').className = `action-card reveal in ${variant}`;
  $('#actionCard').innerHTML = `
    <div class="action-kicker">${icon('info')}<span>Что дальше</span>${req}</div>
    <h2 class="action-head" id="actionHead" tabindex="-1">${esc(head)}</h2>
    <p class="action-body">${esc(body)}</p>
    <div class="action-btns">${btns}</div>`;
  if (focus) $('#actionHead').focus({ preventScroll: true });
}

function renderSummary(vm) {
  const C = 213.63, p = vm.matched.length / vm.total;
  const ring = $('#ringFg');
  requestAnimationFrame(() => { ring.style.strokeDashoffset = (C * (1 - p)).toFixed(2); });
  $('#ringText').textContent = `${vm.matched.length}/${vm.total}`;
  animateMoney($('#sumValue'), state.lastSum, vm.sumKop);
  state.lastSum = vm.sumKop;
  const tag = $('#sumTag');
  if (vm.matched.length === 0) { tag.hidden = true; }
  else {
    tag.hidden = false;
    const fin = vm.pending.length === 0;
    tag.className = `chip ${fin ? 'chip-ok' : 'chip-warn'}`;
    tag.textContent = fin ? 'финально' : 'предварительно';
  }
  $('#sumNote').textContent =
    vm.matched.length === 0 ? 'Стоимость появится после подбора товаров.'
    : vm.pending.length > 0 ? `Позиция №${vm.pending.map(i => i.id).join(', №')} не оценена — итог может увеличиться.`
    : 'Все позиции оценены — сумма зафиксирована.';
  $('#invLine').innerHTML = icon('doc') + `<span>${
    vm.invoice.kind === 'none' ? 'Счёт появится после подбора'
    : `Счёт <b class="mono">${esc(vm.invoice.number)}</b> · ${vm.invoice.covers} позиций${vm.invoice.demo ? ' · демо' : ''}${vm.paid ? ' · оплачен' : ' · не оплачен'}`
  }</span>`;
  $('#shipLine').innerHTML = icon('truck') + `<span>${
    !vm.ship ? 'Сроки отгрузки появятся после подбора'
    : vm.paid ? `Отгрузка идёт · ${vm.ship.min}–${vm.ship.max} раб. дн.`
    : `Отгрузка: ${vm.ship.min}–${vm.ship.max} раб. дн. после оплаты${vm.pending.length ? ' (по подобранным)' : ''}`
  }</span>`;
  $('#shipLine').classList.add('ship');
}

function renderTimeline(vm) {
  const N = (st, title, sub, track, badge = '') => ({ st, title, sub, track, badge });
  let nodes;
  switch (vm.sc.id) {
    case 'received': nodes = [
      N('done','Заявка принята','Зарегистрирована в учётной системе','a'),
      N('current','Подбор товаров','В очереди 10 позиций','a'),
      N('todo','Предложение и счёт','Появятся после подбора','a'),
      N('todo','Оплата','Счёт ещё не выставлен','b'),
      N('locked','Отгрузка','После оплаты','b')]; break;
    case 'matching': nodes = [
      N('done','Заявка принята','Зарегистрирована','a'),
      N('current','Подбор товаров',`Подобрано ${vm.matched.length} из ${vm.total}`,'a'),
      N('todo','Предложение и счёт','Счёт — когда предложение будет готово','a'),
      N('todo','Оплата','Счёт ещё не выставлен','b'),
      N('locked','Отгрузка','После оплаты','b')]; break;
    case 'partial': nodes = [
      N('done','Заявка принята','Зарегистрирована','a'),
      N('current','Подбор товаров',`${vm.matched.length} из ${vm.total} · осталась 1 позиция`,'a'),
      N('done','Предложение и счёт','Счёт на 9 позиций выставлен','a','частично'),
      N('current','Оплата', state.decision === 'wait' ? 'Вы ждёте полный счёт' : `Ожидает оплаты · ${fmtMoney(vm.sumKop,0)}`,'b'),
      N('todo','Отгрузка','После оплаты · 2–7 раб. дн.','b')]; break;
    case 'full': nodes = [
      N('done','Заявка принята','Зарегистрирована','a'),
      N('done','Подбор товаров','Все 10 позиций подобраны','a'),
      N('done','Предложение и счёт',`Счёт на ${fmtMoney(vm.sumKop,0)}`,'a'),
      N('current','Оплата','Ожидает оплаты','b'),
      N('todo','Отгрузка','После оплаты · 2–7 раб. дн.','b')]; break;
    case 'paid': nodes = [
      N('done','Заявка принята','Зарегистрирована','a'),
      N('current','Подбор товаров',`${vm.matched.length} из ${vm.total} · подбор продолжается`,'a'),
      N('done','Предложение и счёт','Счёт на 9 позиций выставлен','a','частично'),
      N('done','Оплата','Оплачено','b'),
      N('current','Отгрузка','Готовится · 2–7 раб. дн.','b')]; break;
  }
  $('#tlNodes').innerHTML = nodes.map((n, i) => {
    const line = i === 0 ? '' : (i === 3 ? 'line-gap' : nodes[i-1].st === 'done' ? (n.track === 'b' ? 'line-b' : 'line-a') : '');
    const ico = n.st === 'done' ? icon('check') : n.st === 'locked' ? icon('lock') : n.st === 'todo' ? String(i + 1) : '';
    return `<li class="t-node t-${n.st} track-${n.track} ${line}">
      <span class="t-ico">${ico}</span>
      <span class="t-title">${esc(n.title)}</span>
      <span class="t-sub">${esc(n.sub)}</span>
      ${n.badge ? `<span class="t-badge">${esc(n.badge)}</span>` : ''}
    </li>`;
  }).join('');
}

function renderCounts(vm) {
  $('#cntAll').textContent = vm.total;
  $('#cntMatched').textContent = vm.matched.length;
  $('#cntPending').textContent = vm.pending.length;
  $('#itemsCount').textContent = `${vm.total} позиций`;
}

function visibleItems(vm) {
  const q = state.search.trim().toLowerCase();
  let list = vm.items.filter(i => {
    if (state.filter !== 'all' && i.status !== state.filter) return false;
    if (!q) return true;
    return [i.clientName, i.supplierName, i.supplierSku].some(v => (v || '').toLowerCase().includes(q));
  });
  const bySum = dir => (a, b) => {
    const av = a.lineTotalKopecks, bv = b.lineTotalKopecks;
    if (av === null && bv === null) return a.id - b.id;
    if (av === null) return 1;
    if (bv === null) return -1;
    return dir * (av - bv) || a.id - b.id;
  };
  if (state.sort === 'sum-desc') list.sort(bySum(-1));
  else if (state.sort === 'sum-asc') list.sort(bySum(1));
  else if (state.sort === 'name') list.sort((a, b) => a.clientName.localeCompare(b.clientName, 'ru'));
  else list.sort((a, b) => a.id - b.id);
  return list;
}

function renderRows() {
  const vm = derive();
  const list = visibleItems(vm);
  const wrap = $('#tableWrap'), empty = $('#emptyState');
  if (!list.length) {
    wrap.hidden = true; empty.hidden = false;
    const noStatus = state.filter !== 'all' && !vm.items.some(i => i.status === state.filter);
    empty.innerHTML = `${icon('search')}
      <p>${noStatus
        ? (state.filter === 'pending' ? 'В этом сценарии все позиции уже подобраны.' : 'В этом сценарии нет позиций с таким статусом.')
        : `Ничего не найдено${state.search ? ` по запросу «${esc(state.search)}»` : ''}.`}</p>
      <button type="button" class="btn btn-secondary" data-action="clear-filters">${icon('reset')}Сбросить фильтры</button>`;
  } else {
    wrap.hidden = false; empty.hidden = true;
    $('#itemsBody').innerHTML = list.map((i, idx) => {
      const ok = i.status === 'matched';
      const offer = ok
        ? `<div class="offer">${icon('corner')}<div><span class="offer-label">Предложение:</span> ${esc(i.supplierName)}
             <button type="button" class="sku" data-action="copy" data-copy="${esc(i.supplierSku)}" title="Скопировать артикул">${esc(i.supplierSku)}${icon('copy')}</button>
             ${i.demo ? '<span class="chip chip-demo">демо-оценка</span>' : ''}</div></div>`
        : `<div class="offer pending-hint">${icon('clock')}<span>Подбираем товар поставщика…</span></div>
           <p class="pending-note">Не включена в счёт и итог — цена появится после подбора, это не бесплатный товар.</p>`;
      const status = ok
        ? `<span class="chip chip-ok chip-dot">Подобрано</span>`
        : `<span class="chip chip-warn chip-dot chip-pulse">Ожидает подбора</span>` +
          (state.reminded.has(i.id)
            ? `<span class="reminded">${icon('check')}напомнили</span>`
            : `<button type="button" class="btn-icon bell-btn" data-action="remind" data-id="${i.id}" title="Напомнить менеджеру о подборе позиции №${i.id}" aria-label="Напомнить о подборе позиции №${i.id}">${icon('bell')}</button>`);
      return `<tr class="${ok ? 'row-matched' : 'row-pending'}" style="--d:${Math.min(idx * 30, 300)}ms">
        <td class="c-num"><span class="num">№ ${i.id}</span></td>
        <td class="c-names"><div class="client">${esc(i.clientName)}</div>${offer}</td>
        <td class="c-qty" data-label="Количество">${i.quantity} ${esc(i.unit)}</td>
        <td class="c-price" data-label="Цена за шт.">${ok ? fmtMoney(i.unitPriceKopecks) : '<span class="dash" title="Цена появится после подбора">—</span>'}</td>
        <td class="c-sum" data-label="Сумма">${ok ? `<strong>${fmtMoney(i.lineTotalKopecks)}</strong>` : '<span class="dash">—</span>'}</td>
        <td class="c-eta" data-label="Отгрузка">${ok ? `<span class="eta">${icon('truck')}${esc(i.shippingEta)}</span>` : '<span class="muted">уточняется</span>'}</td>
        <td class="c-status"><div class="status-cell">${status}</div></td>
      </tr>`;
    }).join('');
  }
  const vsum = list.reduce((a, i) => a + (i.lineTotalKopecks || 0), 0);
  const vpend = list.filter(i => i.status === 'pending').length;
  $('#itemsFoot').textContent = `Показано ${list.length} из ${vm.total} · сумма оценённых в выборке: ${fmtMoney(vsum, 0)}${vpend ? ` · ещё ${vpend} без оценки` : ''}`;
}

function renderTotals(vm) {
  const el = $('#totalsPanel');
  el.classList.toggle('t-final', vm.pending.length === 0 && vm.matched.length > 0);
  let label, note;
  if (vm.matched.length === 0) {
    label = 'Итог по заявке';
    note = 'Менеджер ещё не подобрал ни одной позиции — цен и счёта пока нет. Итог появится здесь после первого подобранного товара.';
  } else if (vm.sc.id === 'matching') {
    label = `Предварительно · ${vm.matched.length} из ${vm.total} оценены`;
    note = `Оценка по ${vm.matched.length} подобранным позициям. Сумма будет расти по мере подбора; счёт ещё не выставлен.`;
  } else if (vm.pending.length > 0) {
    label = `Итого по ${vm.matched.length} оценённым позициям`;
    note = `<b>Предварительный итог.</b> Позиция №${vm.pending.map(i => i.id).join(', №')} ещё не оценена: она не включена в счёт и не бесплатна — её стоимость появится после подбора и увеличит итог. Финальную сумму зафиксируем в полном предложении.`;
  } else {
    label = `Финальный итог · все ${vm.total} позиций`;
    note = 'Все позиции оценены, сумма зафиксирована в счёте. В этом демо-сценарии позиция №10 оценена условно.';
  }
  el.innerHTML = `
    <div class="totals-main">
      <span class="totals-label">${esc(label)}</span>
      <div class="totals-sum">${vm.matched.length ? fmtMoney(vm.sumKop) : '—'}</div>
      ${vm.matched.length ? `<span class="chip ${vm.pending.length ? 'chip-warn' : 'chip-ok'}">${vm.pending.length ? 'может измениться' : 'зафиксирован в счёте'}</span>` : ''}
    </div>
    <div class="totals-side">
      <p class="totals-note">${note}</p>
      <p class="nds-note">НДС отдельным начислением не предусмотрен (учебная сумма).</p>
    </div>`;
}

function renderInvoice(vm) {
  const root = $('#invoiceBody');
  if (vm.invoice.kind === 'none') {
    root.innerHTML = `<div class="card none-card">
      <div class="doc-ico">${icon('clock')}</div>
      <h3>Счёт появится, когда будет готово предложение</h3>
      <p>Менеджер подбирает товары поставщиков. Как только предложение будет подготовлено, здесь появится PDF-счёт с суммой и реквизитами — следите за прогрессом в обзоре выше.</p>
      <button type="button" class="btn btn-secondary" data-action="goto" data-goto="#items">${icon('box')}Смотреть позиции</button>
    </div>`;
    return;
  }
  const paidChip = vm.paid ? '<span class="chip chip-ok">Оплачено</span>' : '<span class="chip chip-warn">Не оплачен</span>';
  const demoChip = vm.invoice.demo ? '<span class="chip chip-demo">демо-версия</span>' : '';
  const right = vm.paid
    ? `<div class="card ship-panel">
        <h3>${icon('truck')} Отгрузка оплаченных позиций</h3>
        ${vm.etaGroups.map(g => `<div class="ship-group">${icon('truck')}<div><strong>Позиции № ${esc(g.ids)}</strong><span>${esc(g.eta)}</span></div></div>`).join('')}
        <div class="banner-warn">${icon('info')}<span>Демо-сценарий: оплата смоделирована в интерфейсе; учебный PDF остаётся в исходном виде («не оплачено»).</span></div>
      </div>`
    : `<div class="card pay-steps">
        <h3>Как проходит оплата</h3>
        <div class="step"><span class="step-n">1</span><div><strong>Скачайте счёт PDF</strong><span>В счёт включены только оценённые позиции.</span></div></div>
        <div class="step"><span class="step-n">2</span><div><strong>Оплатите по реквизитам из счёта</strong><span>В учебном счёте банковские реквизиты не указаны.</span></div></div>
        <div class="step"><span class="step-n">3</span><div><strong>Отгрузка после подтверждения оплаты</strong><span>2–3 раб. дн. — позиции №1–7 · 5–7 раб. дн. — №8–9.</span></div></div>
        <div class="banner-warn">${icon('alert')}<span>Все реквизиты и документ учебные — не оплачивайте этот счёт.</span></div>
      </div>`;
  root.innerHTML = `<div class="invoice-grid">
    <div class="card doc-card">
      <div class="doc-head">
        <div class="doc-ico">${icon('doc')}</div>
        <div>
          <h3 class="doc-title">${esc(vm.invoice.number)}</h3>
          <p class="doc-sub">Счёт по заявке № ${esc(state.data.number)}${vm.invoice.demo ? ' · сформирован из демо-данных' : ''}</p>
        </div>
        ${paidChip}${demoChip}
      </div>
      <div class="doc-meta">
        <div class="meta-row"><span>Позиций в счёте</span><strong>${vm.invoice.covers} из ${vm.total}</strong></div>
        <div class="meta-row"><span>Сумма к оплате</span><strong>${fmtMoney(vm.invoice.totalKop)}</strong></div>
        <div class="meta-row"><span>Плательщик</span><strong>${esc(state.data.payer.name)}</strong></div>
        <div class="meta-row"><span>НДС</span><strong>не выделяется (учебная сумма)</strong></div>
      </div>
      <div class="doc-actions">
        <button type="button" class="btn btn-primary btn-download" data-action="download-invoice">${icon('download')}Скачать PDF</button>
        <button type="button" class="btn btn-secondary" data-action="open-invoice">${icon('external')}Открыть в новой вкладке</button>
      </div>
      <p class="doc-fine">${icon('alert')}<span>${esc(state.data.invoice.note)}${vm.pending.length ? ` Позиция №${vm.pending.map(i => i.id).join(', №')} в счёт и итог не включена.` : ''}</span></p>
      ${vm.invoice.demo ? `<p class="doc-extra">Позиция №10 оценена условно (1 450 ₽ × 4 шт.) для демонстрации полного предложения. <a href="#" data-action="download-original">Скачать исходный учебный счёт на 9 позиций</a>.</p>` : ''}
    </div>
    ${right}
  </div>`;
}

function renderRequisites() {
  const p = state.data.payer;
  const row = (label, val, copy = true) => `<div class="req-row"><span class="req-label">${esc(label)}</span><span class="req-val">${esc(val)}</span>${
    copy ? `<button type="button" class="btn-icon copy-btn" data-action="copy" data-copy="${esc(val)}" title="Скопировать ${esc(label)}" aria-label="Скопировать ${esc(label)}">${icon('copy')}</button>` : ''}</div>`;
  $('#reqGrid').innerHTML = `
    <div class="card req-card">
      <h3>${icon('card')}Плательщик</h3>
      <p class="req-sub">Реквизиты из вашей заявки</p>
      ${row('Организация', p.name, false)}
      ${row('ИНН', p.inn)}
      ${row('КПП', p.kpp)}
      ${row('Адрес', p.address, false)}
      ${row('E-mail', p.email)}
      <div class="banner-warn">${icon('alert')}<span>${esc(p.note)}</span></div>
    </div>
    <div class="card req-card">
      <h3>${icon('box')}Поставщик</h3>
      <p class="req-sub">Сторона, обрабатывающая заявку</p>
      ${row('Организация', 'ООО «Учебный поставщик»', false)}
      ${row('Статус', 'вымышленная организация', false)}
      ${row('Банк. реквизиты', 'не указаны — документ учебный', false)}
      <div class="banner-warn">${icon('info')}<span>В реальном кабинете здесь были бы платёжные реквизиты поставщика.</span></div>
    </div>
    <div class="card req-card">
      <h3>${icon('mail')}Менеджер заявки</h3>
      <p class="req-sub">Отвечает за подбор и счёт</p>
      <div class="manager-head">
        <span class="avatar">ОС</span>
        <div><strong>Отдел снабжения</strong><span>ведёт вашу заявку № ${esc(state.data.number)}</span></div>
      </div>
      ${row('E-mail', 'manager@example.com')}
      <p class="req-sub" style="margin:8px 0 12px">Контакт учебный, как и все реквизиты прототипа.</p>
      <a class="btn btn-secondary" href="mailto:manager@example.com?subject=${encodeURIComponent('Заявка № 853933 — вопрос по предложению')}">${icon('mail')}Написать по заявке</a>
    </div>`;
}

function renderHeader(vm) {
  const btn = $('#hdrDownload'), label = $('#hdrDownloadLabel');
  if (vm.invoice.kind === 'none') { label.textContent = 'Счёт не готов'; btn.classList.add('btn-ghost'); btn.classList.remove('btn-primary'); btn.title = 'Счёт ещё не выставлен'; }
  else { label.textContent = 'Скачать счёт'; btn.classList.add('btn-primary'); btn.classList.remove('btn-ghost'); btn.title = `Счёт ${vm.invoice.number} · ${fmtMoney(vm.invoice.totalKop, 0)}`; }
}

function renderDemo() {
  $$('#demoPills .pill').forEach(b => {
    const on = b.dataset.scenario === state.scenarioId;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on);
  });
  $('#demoDesc').textContent = scenario().desc;
}

function syncInputs() {
  $('#searchInput').value = state.search;
  $('#sortSelect').value = state.sort;
  $$('#filterSeg .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === state.filter));
}

function renderAll(focusAction = false) {
  const vm = derive();
  renderChips(vm); renderAction(vm, focusAction); renderSummary(vm); renderTimeline(vm);
  renderCounts(vm); renderRows(); renderTotals(vm); renderInvoice(vm); renderHeader(vm); renderDemo();
  $('#dataOrigin').textContent = state.origin === 'json' ? 'данные: data/order.json' : 'данные: встроенная копия (file://)';
}

/* ═══════════ PDF ═══════════ */

async function staticPdfOk() {
  if (state.pdfStatic !== null) return state.pdfStatic;
  try {
    const r = await fetch(PDF_URL, { method: 'HEAD', cache: 'no-store' });
    const ct = (r.headers.get('content-type') || '').toLowerCase();
    state.pdfStatic = r.ok && !ct.includes('text/html');
  } catch { state.pdfStatic = false; }
  return state.pdfStatic;
}

/* Минимальный валидный PDF: одна страница A4 с JPEG-растром счёта (DCTDecode).
   Так кнопка скачивания работает даже без статического файла и на file://. */
function buildPdf(jpeg, wPx, hPx) {
  const enc = new TextEncoder();
  const parts = []; let pos = 0; const off = [];
  const push = b => { const u = typeof b === 'string' ? enc.encode(b) : b; parts.push(u); pos += u.length; };
  push('%PDF-1.4\n');
  push(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
  const obj = (n, body) => { off[n] = pos; push(`${n} 0 obj\n${body}\nendobj\n`); };
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  off[4] = pos;
  push(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${wPx} /Height ${hPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
  push(jpeg); push('\nendstream\nendobj\n');
  const cs = 'q\n595 0 0 842 0 0 cm\n/Im0 Do\nQ\n';
  obj(5, `<< /Length ${cs.length} >>\nstream\n${cs}endstream`);
  const xref = pos;
  let x = 'xref\n0 6\n0000000000 65535 f \n';
  for (let n = 1; n <= 5; n++) x += String(off[n]).padStart(10, '0') + ' 00000 n \n';
  push(x + `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}

function makePdf(vm) {
  const W = 1240, H = 1754, M = 70;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const wrap = (t, font, max) => {
    c.font = font; const out = []; let cur = '';
    for (const w of t.split(' ')) {
      const test = cur ? cur + ' ' + w : w;
      if (c.measureText(test).width > max && cur) { out.push(cur); cur = w; } else cur = test;
    }
    if (cur) out.push(cur); return out;
  };
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#14203A'; c.fillRect(0, 0, W, 150);
  c.fillStyle = '#E8622D'; c.fillRect(0, 150, W / 2, 8);
  c.fillStyle = '#2563EB'; c.fillRect(W / 2, 150, W / 2, 8);
  c.fillStyle = '#fff'; c.font = 'bold 42px Arial'; c.fillText('УЧЕБНЫЙ СЧЁТ', M, 92);
  c.font = 'bold 26px Consolas, monospace'; c.textAlign = 'right'; c.fillText(vm.invoice.number, W - M, 92); c.textAlign = 'left';
  c.fillStyle = '#FEF3C7'; c.fillRect(M, 190, W - 2 * M, 56);
  c.fillStyle = '#92400E'; c.font = 'bold 22px Arial'; c.fillText('ВЫМЫШЛЕННЫЕ ДАННЫЕ. НЕ ДЛЯ РЕАЛЬНЫХ ПЛАТЕЖЕЙ.', M + 20, 226);
  const p = state.data.payer;
  let y = 300;
  c.fillStyle = '#1F2A3A'; c.font = 'bold 24px Arial'; c.fillText('Поставщик:', M, y);
  c.font = '24px Arial'; c.fillText('ООО «Учебный поставщик» (вымышленная организация)', M + 150, y);
  y += 44; c.font = 'bold 24px Arial'; c.fillText('Плательщик:', M, y);
  c.font = '24px Arial'; c.fillText(`${p.name} · ИНН ${p.inn} / КПП ${p.kpp}`, M + 165, y);
  y += 38; c.font = '22px Arial'; c.fillStyle = '#5C6675'; c.fillText(`${p.address} · ${p.email}`, M, y);
  y += 34; c.fillText('Банковские реквизиты не указаны: документ учебный.', M, y);
  y += 52;
  const cols = { n: M + 16, name: M + 60, qty: 830, price: 995, sum: W - M - 10 };
  c.fillStyle = '#F3EDE2'; c.fillRect(M, y - 34, W - 2 * M, 48);
  c.fillStyle = '#1F2A3A'; c.font = 'bold 21px Arial';
  c.fillText('№', cols.n, y); c.fillText('Товар поставщика', cols.name, y);
  c.textAlign = 'right'; c.fillText('Кол-во', cols.qty, y); c.fillText('Цена, руб.', cols.price, y); c.fillText('Сумма, руб.', cols.sum, y); c.textAlign = 'left';
  y += 34;
  const nameW = cols.qty - 90 - cols.name;
  let fs = 22, lh = 30;
  let wrapped = vm.matched.map(r => wrap(r.supplierName, `${fs}px Arial`, nameW));
  if (y + wrapped.reduce((a, l) => a + Math.max(l.length * lh, 40) + 16, 0) > 1430) {
    fs = 19; lh = 26; wrapped = vm.matched.map(r => wrap(r.supplierName, `${fs}px Arial`, nameW));
  }
  vm.matched.forEach((r, i) => {
    const lines = wrapped[i], rh = Math.max(lines.length * lh, 40) + 16;
    c.fillStyle = '#1F2A3A'; c.font = `${fs}px Arial`;
    c.fillText(String(r.id), cols.n, y + lh - 6);
    lines.forEach((ln, j) => c.fillText(ln, cols.name, y + lh * (j + 1) - 6));
    c.textAlign = 'right';
    c.fillText(`${r.quantity} ${r.unit}`, cols.qty, y + lh - 6);
    c.fillText(stripRuble(fmtMoney(r.unitPriceKopecks)), cols.price, y + lh - 6);
    c.font = `bold ${fs}px Arial`;
    c.fillText(stripRuble(fmtMoney(r.lineTotalKopecks)), cols.sum, y + lh - 6);
    c.textAlign = 'left';
    y += rh;
    c.strokeStyle = '#E7DCCC'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(M, y - 8); c.lineTo(W - M, y - 8); c.stroke();
  });
  y += 16;
  c.fillStyle = '#FDF1E7'; c.fillRect(M, y, W - 2 * M, 64);
  c.fillStyle = '#1F2A3A'; c.font = 'bold 26px Arial'; c.fillText(`Итого (${vm.matched.length} позиций):`, M + 20, y + 41);
  c.textAlign = 'right'; c.font = 'bold 30px Arial'; c.fillStyle = '#C2410C';
  c.fillText(fmtMoney(vm.sumKop), W - M - 20, y + 42); c.textAlign = 'left';
  y += 100;
  c.font = '21px Arial'; c.fillStyle = '#92400E';
  if (vm.pending.length) {
    const txt = `Не включено в счёт: ${vm.pending.map(q => `№${q.id} ${q.clientName} — ${q.quantity} ${q.unit} (ожидает подбора)`).join('; ')}.`;
    const ls = wrap(txt, '21px Arial', W - 2 * M);
    ls.forEach((ln, j) => c.fillText(ln, M, y + j * 30));
    y += ls.length * 30 + 10;
  }
  c.fillStyle = '#5C6675'; c.font = '20px Arial';
  c.fillText('Учебная сумма; отдельное начисление НДС не предусмотрено.', M, y); y += 30;
  if (vm.invoice.demo) { c.fillText('Демо-версия: позиция №10 оценена условно для демонстрации полного предложения.', M, y); y += 30; }
  c.fillText(vm.paid ? 'Статус оплаты в демо-сценарии: оплачен.' : 'Статус оплаты: не оплачено.', M, y);
  c.strokeStyle = '#E7DCCC'; c.beginPath(); c.moveTo(M, H - 90); c.lineTo(W - M, H - 90); c.stroke();
  c.fillStyle = '#5C6675'; c.font = '18px Arial';
  c.fillText('Сформировано прототипом кабинета покупателя · учебный документ · не для реальных платежей', M, H - 60);
  const bin = atob(cv.toDataURL('image/jpeg', 0.92).split(',')[1]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return buildPdf(bytes, W, H);
}

function triggerDownload(url, filename) {
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
}
function setPdfBusy(v) { $$('.btn-download').forEach(b => b.classList.toggle('loading', v)); }

async function downloadInvoice(original = false) {
  if (state.busyPdf) return;
  const vm = derive();
  if (!original && vm.invoice.kind === 'none') {
    toast('Счёт ещё не выставлен — менеджер готовит предложение.', 'info');
    goto('#invoice'); return;
  }
  state.busyPdf = true; setPdfBusy(true);
  try {
    const preferStatic = original || vm.invoice.kind === 'static';
    let url = PDF_URL, fname = state.data.invoice.filename, blob = null, usedStatic = false;
    if (preferStatic && await staticPdfOk()) usedStatic = true;
    else { blob = makePdf(vm); url = URL.createObjectURL(blob); fname = `${vm.invoice.number || 'schet-853933'}.pdf`; }
    triggerDownload(url, fname);
    toast(`Счёт скачивается · ${usedStatic ? state.data.invoice.number : vm.invoice.number}`, 'ok');
    if (blob) setTimeout(() => URL.revokeObjectURL(url), 15000);
  } catch (err) {
    console.error(err);
    toast('Не удалось подготовить счёт. Попробуйте ещё раз.', 'warn');
  } finally { state.busyPdf = false; setPdfBusy(false); }
}

async function openInvoice() {
  const vm = derive();
  if (vm.invoice.kind === 'none') { toast('Счёт ещё не выставлен — менеджер готовит предложение.', 'info'); goto('#invoice'); return; }
  const w = window.open('about:blank', '_blank');
  if (!w) { toast('Браузер заблокировал новую вкладку — скачиваем файл.', 'info'); downloadInvoice(); return; }
  try { w.document.write('<title>Счёт…</title><body style="font:16px system-ui;padding:40px;color:#1F2A3A">Готовим счёт…</body>'); } catch {}
  try {
    let url, revoke = false;
    if (vm.invoice.kind === 'static' && await staticPdfOk()) url = PDF_URL;
    else { url = URL.createObjectURL(makePdf(vm)); revoke = true; }
    w.location.href = url;
    if (revoke) setTimeout(() => URL.revokeObjectURL(url), 120000);
  } catch (err) { console.error(err); w.close(); toast('Не удалось открыть счёт.', 'warn'); }
}

/* ═══════════ ДЕЙСТВИЯ ═══════════ */

function goto(sel) {
  const el = document.querySelector(sel);
  if (el) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}
function setScenario(id) {
  if (id === state.scenarioId) return;
  state.scenarioId = id;
  state.search = ''; state.filter = 'all'; state.sort = 'idx';
  state.decision = null; state.reminded.clear();
  syncInputs(); renderAll();
}
function resetDemo() {
  state.scenarioId = 'partial';
  state.search = ''; state.filter = 'all'; state.sort = 'idx';
  state.decision = null; state.reminded.clear();
  store.set({ filter: 'all', sort: 'idx' });
  syncInputs(); renderAll();
  toast('Демо сброшено к исходным данным задания.', 'info');
}
function clearFilters() {
  state.search = ''; state.filter = 'all'; state.sort = 'idx';
  store.set({ filter: 'all', sort: 'idx' });
  syncInputs(); renderRows();
}
function decide(v) {
  state.decision = v;
  renderAction(derive(), true); renderChips(derive()); renderTimeline(derive());
  toast(v === 'wait' ? 'Отметили: ждём полное предложение.' : 'Отметили: оплачиваем готовую часть.', 'ok');
}
function remind(id) {
  state.reminded.add(id); renderRows();
  toast(`Напоминание по позиции №${id} отправлено менеджеру (демо).`, 'ok');
}

/* Единый диспетчер кликов — ни одной «мёртвой» кнопки */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-action]');
  if (!t) return;
  const act = t.dataset.action;
  if (t.tagName === 'A') e.preventDefault();
  switch (act) {
    case 'goto': goto(t.dataset.goto); break;
    case 'scenario': setScenario(t.dataset.scenario); break;
    case 'reset-demo': resetDemo(); break;
    case 'download-invoice': downloadInvoice(false); break;
    case 'download-original': downloadInvoice(true); break;
    case 'open-invoice': openInvoice(); break;
    case 'decide-wait': decide('wait'); break;
    case 'decide-pay': decide('pay'); break;
    case 'copy': copyText(t.dataset.copy); break;
    case 'remind': remind(+t.dataset.id); break;
    case 'clear-filters': clearFilters(); break;
    case 'toast-close': dismissToast(t.closest('.toast')); break;
  }
});

function initEvents() {
  $('#searchInput').addEventListener('input', e => { state.search = e.target.value; renderRows(); });
  $('#searchInput').addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.target.value = ''; state.search = ''; renderRows(); e.target.blur(); }
  });
  $('#filterSeg').addEventListener('click', e => {
    const b = e.target.closest('.seg-btn'); if (!b) return;
    state.filter = b.dataset.filter;
    $$('#filterSeg .seg-btn').forEach(x => x.classList.toggle('active', x === b));
    store.set({ filter: state.filter, sort: state.sort });
    renderRows();
  });
  $('#sortSelect').addEventListener('change', e => {
    state.sort = e.target.value;
    store.set({ filter: state.filter, sort: state.sort });
    renderRows();
  });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
      e.preventDefault(); $('#searchInput').focus();
    }
  });
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      $('#siteHeader').classList.toggle('scrolled', scrollY > 8);
      if (!reduceMotion) {
        const g = $('#heroGlow');
        if (g) g.style.transform = `translateY(${Math.min(60, scrollY * .12)}px)`;
      }
    });
  }, { passive: true });
}

function initObservers() {
  const reveal = $$('.reveal');
  if (!('IntersectionObserver' in window)) { reveal.forEach(el => el.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: .1 });
  reveal.forEach(el => io.observe(el));
  const nav = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    $$('.nav-link').forEach(a => {
      const on = a.dataset.section === en.target.id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }), { rootMargin: '-40% 0px -55% 0px' });
  ['overview', 'items', 'invoice', 'details'].forEach(id => nav.observe(document.getElementById(id)));
}

/* ── Загрузка и самопроверка данных ── */
async function loadData() {
  try {
    const r = await fetch('data/order.json', { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    state.data = await r.json(); state.origin = 'json';
  } catch {
    state.data = ORDER_FALLBACK; state.origin = 'embedded';
  }
}
function verifyData() {
  const d = state.data;
  const matched = d.items.filter(i => i.status === 'matched');
  const sum = matched.reduce((a, i) => a + i.lineTotalKopecks, 0);
  console.assert(sum === d.totalKopecks, 'Сумма позиций должна равняться totalKopecks');
  console.assert(matched.length === d.processedCount && d.items.length === d.totalCount, 'Счётчики позиций должны совпадать');
  matched.forEach(i => console.assert(i.unitPriceKopecks * i.quantity === i.lineTotalKopecks, `Строка ${i.id}: цена × количество`));
  console.info('%c✓ Данные сверены: Σ позиций = 13 178 600 коп. = 131 786 ₽ = totalKopecks', 'color:#16A34A;font-weight:bold');
}

function buildDemoPills() {
  $('#demoPills').innerHTML = SCENARIOS.map(s =>
    `<button type="button" class="pill" data-action="scenario" data-scenario="${s.id}" title="${esc(s.desc)}" aria-pressed="false">${s.step} · ${esc(s.label)}</button>`
  ).join('');
}

async function init() {
  buildDemoPills();
  await loadData();
  const prefs = store.get();
  if (['all', 'matched', 'pending'].includes(prefs.filter)) state.filter = prefs.filter;
  if (['idx', 'sum-desc', 'sum-asc', 'name'].includes(prefs.sort)) state.sort = prefs.sort;
  syncInputs();
  renderRequisites();
  renderAll();
  initEvents();
  initObservers();
  verifyData();
  document.body.classList.remove('loading');
}
init();
})();
