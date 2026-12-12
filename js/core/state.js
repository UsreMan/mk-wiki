(function () {
  const M = window.MKW = window.MKW || {};
  const C = M.const;
  const state = {
    rosterData: [], gearData: [], cardsData: [], cameoData: [],
    talentsData: { defense: [], support: [], attack: [] },
    currData: {}, guidesData: [], materialsData: [], _lastIdbGuidesError: null
  };
  async function seedIfEmpty() {
    const APP = JSON.parse(document.getElementById('app-data').textContent);
    const rk = await M.db.getAllKeys('roster');
    if (rk.length === 0 && APP.roster && APP.roster.length) {
      await M.db.put('meta', { key: 'app', value: {
        version: APP.version || 'v',
        currency: APP.currency || {},
        talents: APP.talents || { defense: [], support: [], attack: [] },
        cards: APP.cards || [], cameo: APP.cameo || []
      }});
      for (const c of APP.roster) await M.db.put('roster', c);
      for (const g of (APP.gear || [])) await M.db.put('gear', g);
    }
    const gk = await M.db.getAllKeys('guides');
    if (gk.length === 0 && APP.guides && APP.guides.length) {
      for (const g of APP.guides) { try { await M.db.put('guides', g); } catch (e) {} }
    }
  }
  async function loadGuides() {
    let ig = [], lg = [];
    state._lastIdbGuidesError = null;
    try { ig = await M.db.getAll('guides'); } catch (e) { state._lastIdbGuidesError = e; }
    try {
      const raw = localStorage.getItem(C.LS_GUIDES_KEY);
      if (raw) lg = JSON.parse(raw);
      if (!Array.isArray(lg)) lg = [];
    } catch (e) {}
    const byId = new Map();
    for (const g of ig) if (g && g.id) byId.set(g.id, g);
    for (const g of lg) {
      if (!g || !g.id) continue;
      const ex = byId.get(g.id);
      if (!ex || (g.updatedAt || '') > (ex.updatedAt || '')) byId.set(g.id, g);
    }
    state.guidesData = Array.from(byId.values());
  }
  async function load() {
    const meta = await M.db.get('meta', 'app');
    if (meta && meta.value) {
      state.currData = meta.value.currency || {};
      state.talentsData = meta.value.talents || { defense: [], support: [], attack: [] };
      state.cardsData = meta.value.cards || [];
      state.cameoData = meta.value.cameo || [];
      state.materialsData = meta.value.materials || [];
    }
    state.rosterData = await M.db.getAll('roster');
    state.gearData = await M.db.getAll('gear');
    const imageIds = await M.db.getAllKeys('images');
    for (const id of imageIds) {
      const blob = await M.db.get('images', id);
      if (blob && M.images && M.images.userCache) {
        M.images.userCache.set(id, { blob, url: URL.createObjectURL(blob) });
      }
    }
    await loadGuides();
  }
  async function saveMeta() {
    await M.db.put('meta', { key: 'app', value: {
      version: 'modular', currency: state.currData, talents: state.talentsData,
      cards: state.cardsData, cameo: state.cameoData
    }});
    if (M.prompts && M.prompts.syncMainPrompt) M.prompts.syncMainPrompt();
    if (M.images && M.images.updateStorageInfo) M.images.updateStorageInfo();
  }
  async function saveCurrency() {
    state.currData = {
      souls: document.getElementById('cur_souls').value,
      coins: document.getElementById('cur_coins').value,
      dk: document.getElementById('cur_dk').value,
      rubies: document.getElementById('cur_rubies').value,
      keys: document.getElementById('cur_keys').value
    };
    await saveMeta();
  }
  async function reset() {
    if (!confirm('Сбросить ВСЕ данные к базовым?')) return;
    await M.db.clear('meta'); await M.db.clear('roster');
    await M.db.clear('gear'); await M.db.clear('images'); await M.db.clear('guides');
    localStorage.removeItem(C.LS_GUIDES_KEY);
    location.reload();
  }
  M.state = state;
  Object.assign(M.state, { seedIfEmpty, load, loadGuides, saveMeta, saveCurrency, reset });
})();