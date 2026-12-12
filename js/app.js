(async function () {
  const M = window.MKW;
  try {
    await M.db.open();
    await M.state.seedIfEmpty();
    await M.state.load();
    const cd = M.state.currData;
    ['souls','coins','dk','rubies','keys'].forEach(k => {
      const el = document.getElementById('cur_' + k);
      if (el) el.value = cd[k] || '';
    });
    const opts = M.const.FUSIONS.map(f => `<option value="${f}">${f}</option>`).join('');
    ['newCharFus','newGearFus','newCameoFus'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = opts;
    });
    if (M.roster && M.roster.render) M.roster.render();
    if (M.gear && M.gear.render) M.gear.render();
    if (M.cards && M.cards.render) M.cards.render();
    if (M.cameo && M.cameo.render) M.cameo.render();
    if (M.materials && M.materials.render) M.materials.render();
    if (M.imagemap && M.imagemap.render) M.imagemap.render();
    if (M.talents && M.talents.render) M.talents.render();
    if (M.guides && M.guides.render) M.guides.render();
    if (M.prompts && M.prompts.syncMainPrompt) M.prompts.syncMainPrompt();
    if (M.images && M.images.updateStorageInfo) M.images.updateStorageInfo();
    console.log('[app] ready');
  } catch (e) {
    console.error('[app] fatal:', e);
    alert('Ошибка инициализации: ' + (e.message || e));
  }
})();