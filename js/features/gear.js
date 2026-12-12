(function () {
  const M = window.MKW = window.MKW || {};
  const C = M.const;

  function render() {
    const c = document.getElementById('gearContainer');
    if (!c) return;
    c.innerHTML = '';
    const groups = { epic: [], rare: [], uncommon: [], common: [] };
    M.state.gearData.forEach(g => { if (groups[g.rarity]) groups[g.rarity].push(g); });
    Object.keys(groups).forEach(rarity => {
      const list = groups[rarity];
      if (!list.length) return;
      const block = document.createElement('div');
      block.style.marginBottom = '14px';
      block.innerHTML = `<h3 style="font-size:0.95rem;margin-bottom:8px;color:#fff;"><span class="badge ${C.RARITY_CLASS[rarity]}">${C.RARITY_LABEL[rarity]}</span> (${list.length})</h3>`;
      const rows = document.createElement('div');
      list.forEach(g => {
        const isOpen = g.fus === 'X';
        const imgUrl = M.images.getCachedUrl(g.id, 'equipment');
        const row = document.createElement('div');
        row.className = 'gear-row';
        row.innerHTML = `
          <div class="gear-avatar-slot" title="Загрузить фото" onclick="MKW.images.triggerUpload('${g.id}')">
            <img data-img-id="${g.id}" data-folder="equipment" src="${imgUrl}" alt="">
          </div>
          <span class="gear-name">${M.utils.esc(g.name)}</span>
          <span class="gear-type">${C.TYPE_LABEL[g.type] || '—'}</span>
          <select onchange="MKW.gear.update('${g.id}', this.value)">
            ${C.FUSIONS.map(f => `<option value="${f}" ${f === g.fus ? 'selected' : ''}>${f}</option>`).join('')}
          </select>
          <span class="perk-badge ${isOpen ? 'open' : 'closed'}">${isOpen ? '🔓 Открыт' : '🔒 Закрыт'}</span>
          <button class="del-btn" title="Удалить" onclick="MKW.gear.del('${g.id}')">×</button>`;
        rows.appendChild(row);
      });
      block.appendChild(rows);
      c.appendChild(block);
    });
    M.images.hydrate();
  }

  async function update(id, fus) {
    const item = M.state.gearData.find(x => x.id === id);
    if (!item) return;
    item.fus = fus;
    await M.db.put('gear', item);
    render();
    if (M.prompts?.syncMainPrompt) M.prompts.syncMainPrompt();
    M.ui.toast('Обновлено');
  }

  async function del(id) {
    if (!confirm('Удалить снаряжение?')) return;
    M.state.gearData = M.state.gearData.filter(x => x.id !== id);
    try { await M.db.delete('gear', id); } catch (e) {}
    await M.images.removeImage(id);
    render();
    if (M.prompts?.syncMainPrompt) M.prompts.syncMainPrompt();
    M.ui.toast('Удалено');
  }

  M.gear = { render, update, del };
})();