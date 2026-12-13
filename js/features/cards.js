(function () {
  const M = window.MKW = window.MKW || {};
  function render() {
    const c = document.getElementById('cardsContainer');
    if (!c) return;
    c.innerHTML = '';
    if (!M.state.cardsData.length) { c.innerHTML = '<p style="color:var(--text-muted);font-size:0.88rem;">Пока пусто</p>'; return; }
    M.state.cardsData.forEach(cd => {
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `
        <div style="width:40px;height:40px;flex-shrink:0;border-radius:4px;overflow:hidden;background:var(--bg-card);">
          <img src="assets/upgrades/${cd.img || ''}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none'">
        </div>
        <span class="card-name">${M.utils.esc(cd.name)}</span>
        <button class="qty-btn" onclick="MKW.cards.change('${cd.id}', -1)">−</button>
        <span class="card-count">${cd.count}</span>
        <button class="qty-btn" onclick="MKW.cards.change('${cd.id}', 1)">+</button>
        <button class="del-btn" onclick="MKW.cards.del('${cd.id}')">×</button>`;
      c.appendChild(row);
    });
  }
  async function change(id, d) {
    const it = M.state.cardsData.find(x => x.id === id);
    if (!it) return;
    it.count = Math.max(0, (it.count || 0) + d);
    await M.state.saveMeta();
    render();
  }
  async function del(id) {
    if (!confirm('Удалить карту?')) return;
    M.state.cardsData = M.state.cardsData.filter(x => x.id !== id);
    await M.state.saveMeta();
    render();
  }
  M.cards = { render, change, del };
})();