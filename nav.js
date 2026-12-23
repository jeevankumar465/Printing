// Shared by index.html and merchant.html: back-button navigation and refresh restore
(function () {
  const SHOP = typeof drawSet === 'function', O = {}, STK = [];
  let skip = 0, restoring = false, started = false, LIVE = false, lastBack = 0;
  const same = (x, y) => x && y && x.n === y.n && JSON.stringify(x.a || []) === JSON.stringify(y.a || []) && x.t === y.t;
  const save = d => { try { sessionStorage.setItem('scr', JSON.stringify(d)); } catch (e) {} };
  const ser = a => a.map(v => v && typeof v === 'object' ? (v.id ? { id: v.id } : null) : v);
  const ALIAS = { drawCat: 'catalogScreen' };
  const toast = m => {
    let b = document.getElementById('xt');
    if (!b) { b = document.createElement('div'); b.id = 'xt'; b.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:200;padding:10px 18px;border-radius:99px;background:#111;color:#fff;font-size:14px;box-shadow:0 6px 20px rgba(0,0,0,.35)'; document.body.appendChild(b); }
    b.textContent = m; b.style.display = 'block'; clearTimeout(b.t); b.t = setTimeout(() => b.style.display = 'none', 2000);
  };
  const begin = d => {
    started = true; const hs = history.state;
    if (!hs) { history.replaceState({ g: 1 }, ''); history.pushState(d, ''); }
    else if (same(hs, d)) history.replaceState(d, '');
    else history.pushState(d, '');
  };
  function rec(d) {
    if (restoring) return;
    if (!started) { begin(d); STK.push(d); save(d); return; }
    const cur = STK[STK.length - 1], prev = STK[STK.length - 2];
    if (same(d, cur)) { history.replaceState(d, ''); STK[STK.length - 1] = d; }
    else if (prev && same(d, prev)) { skip++; STK.pop(); history.back(); }   // an in-app Back button
    else { history.pushState(d, ''); STK.push(d); }
    save(d);
  }
  const fetchStamp = async id => { const { data } = await sb.from('stamp_orders').select('*').eq('id', id).single(); return data; };
  const R = SHOP ? {
    draw: (a, d) => { tab = d.t || 'cash'; O.draw(); },
    drawEarn: async () => { tab = 'earn'; await loadEarn(); O.drawEarn(); },
    drawSet: () => { tab = 'set'; O.drawSet(); },
    stampScreen: () => O.stampScreen(),
    stampDetail: async a => { const o = await fetchStamp(a[0].id); if (o) { tab = 'stamp'; O.stampDetail(o); } else O.stampScreen(); },
    catalogScreen: () => O.catalogScreen(),
    prodScreen: async a => { tab = 'cat'; await loadCat(); CAT.p.find(x => x.id === a[0]) ? O.prodScreen(a[0]) : O.drawCat(); },
    importScreen: () => O.catalogScreen(),
    analyticsScreen: () => O.analyticsScreen(), teamScreen: () => O.teamScreen(), activityScreen: () => O.activityScreen(), searchScreen: () => O.searchScreen()
  } : {
    home: () => O.home(), settings: () => O.settings(), stampHome: () => O.stampHome(), stampOrders: () => O.stampOrders(),
    jobView: a => O.jobView(a[0]),
    stampOrder: async a => { const o = await fetchStamp(a[0].id); o ? O.stampOrder(o) : O.stampOrders(); },
    verify: () => (LIVE && S && (S.file || S.row)) ? O.verify() : O.home(),
    stampForm: a => (LIVE && ST && ST.type) ? O.stampForm(a[0]) : O.stampHome()
  };
  async function go(d, cold) {
    restoring = true;
    try {
      if (cold && !started) { begin(d); STK.push(d); }
      await (R[d.n] || (() => 0))(d.a || [], d);
    } finally { restoring = false; save(d); }
  }
  const T = SHOP ? ['draw', 'drawEarn', 'drawSet', 'stampScreen', 'stampDetail', 'catalogScreen', 'drawCat', 'prodScreen', 'analyticsScreen', 'teamScreen', 'activityScreen', 'searchScreen', 'importScreen']
                 : ['home', 'settings', 'jobView', 'stampHome', 'stampOrders', 'stampOrder', 'verify', 'stampForm'];
  T.forEach(n => {
    const f = window[n]; if (typeof f !== 'function') return; O[n] = f;
    window[n] = function (...a) {
      let d;
      if (n === 'draw') d = ['cash', 'queue', 'all'].includes(tab) ? { n: 'draw', a: [], t: tab } : null;
      else d = { n: ALIAS[n] || n, a: ser(a) };
      if (d) { LIVE = (n === 'verify' || n === 'stampForm'); rec(d); }
      return f.apply(this, a);
    };
  });
  addEventListener('popstate', e => {
    if (skip > 0) { skip--; return; }
    const d = e.state; if (!d) return;
    if (d.g) {                                   // reached the first entry: confirm before leaving the app
      if (Date.now() - lastBack < 2000) { history.back(); return; }
      lastBack = Date.now(); toast('Press back again to exit');
      const c = STK[STK.length - 1]; if (c) history.pushState(c, '');
      return;
    }
    STK.pop(); go(d);
  });
  window.navRestore = function () {
    let d = null; try { d = JSON.parse(sessionStorage.getItem('scr')); } catch (e) {}
    if (d && R[d.n]) go(d, true); else if (!SHOP) O.home();
  };
})();
