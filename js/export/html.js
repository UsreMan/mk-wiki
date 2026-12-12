(function () {
  const M = window.MKW = window.MKW || {};

  function buildPayload() {
    return {
      version: 'v' + Date.now(),
      roster: M.state.rosterData.map(c => ({ id: c.id, name: c.name, tier: c.tier, lvl: c.lvl, fus: c.fus })),
      gear: M.state.gearData,
      cards: M.state.cardsData,
      cameo: M.state.cameoData,
      talents: M.state.talentsData,
      currency: M.state.currData,
      guides: M.state.guidesData
    };
  }

  async function html() {
    const data = buildPayload();
    document.getElementById('app-data').textContent = JSON.stringify(data).replace(/<\//g, '<\\/');
    const docHtml = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
    M.ui.downloadBlob(new Blob([docHtml], { type: 'text/html;charset=utf-8' }), 'mk_mobile_wiki_2026.html');
    M.ui.toast('HTML скачан');
  }

  M.exporter = M.exporter || {};
  M.exporter.html = html;
  M.exporter.buildPayload = buildPayload;
})();