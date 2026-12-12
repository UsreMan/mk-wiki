(function () {
  const M = window.MKW = window.MKW || {};
  const C = M.const;
  function render() {
    const c = document.getElementById('cameoContainer');
    if (!c) return;
    c.innerHTML = '';
    if (!M.state.cameoData.length) { c.innerHTML = '<p style="color:var(--text-muted);font-size:0.88rem;">Пока нет Камео</p>'; return; }
    M.state.cameoData.forEach(k => {
      const row = document.createElement('div');
      row.className = 'gear-row';
      row.innerHTML = `
        <div class="gear-avatar-slot" onclick="MKW.images.triggerUpload('${k.id}')">
          <img data-img-id="${k.id}" data-folder="cameo" src="assets/cameo/${k.img || (k.id + '.png')}" alt="">
        </div>
        <span class="gear-name">${M.utils.esc(k.name)}</span>
        <span class="badge ${C.TIER_CLASS[k.tier]}">${C.TIER_LABEL[k.tier]}</span>
        <input type="number" min="1" max="60" value="${k.lvl}" style="width:60px;background:var(--bg-main);border:1px solid var(--border-color);color:var(--text-main);padding:3px 6px;border-radius:5px;font-size:0.82rem;text-align:center;" onchange="MKW.cameo.update('${k.id}','lvl',this.value)">
        <select onchange="MKW.cameo.update('${k.id}','fus',this.value)">
          ${C.FUSIONS.map(f => `<option value="${f}" ${f === k.fus ? 'selected' : ''}>${f}</option>`).join('')}
        </select>
        <button class="del-btn" onclick="MKW.cameo.del('${k.id}')">×</button>`;
      c.appendChild(row);
    });
    M.images.hydrate();
  }
  async function update(id, f, v) {
    const it = M.state.cameoData.find(x => x.id === id);
    if (!it) return;
    it[f] = f === 'lvl' ? (parseInt(v) || 1) : v;
    await M.state.saveMeta();
    M.ui.toast('Обновлён');
  }
  async function del(id) {
    if (!confirm('Удалить Камео?')) return;
    M.state.cameoData = M.state.cameoData.filter(x => x.id !== id);
    await M.state.saveMeta();
    render();
  }
  M.cameo = { render, update, del };
})();