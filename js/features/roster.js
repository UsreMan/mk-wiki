(function () {
  const M = window.MKW = window.MKW || {};
  const C = M.const;

  function render() {
    const q = (document.getElementById('searchChar').value || '').toLowerCase();
    const tier = document.getElementById('filterTier').value;
    const c = document.getElementById('rosterContainer');
    if (!c) return;
    c.innerHTML = '';
    M.state.rosterData
      .filter(ch => ch.name.toLowerCase().includes(q) && (tier === 'all' || ch.tier === tier))
      .forEach(ch => {
        const badgeClass = C.TIER_CLASS[ch.tier] || 'b-gold';
        const slots = C.TIER_SLOTS[ch.tier] || 3;
        const imgUrl = `assets/characters/${ch.img || (ch.id + '.png')}`;
        const card = document.createElement('div');
        card.className = 'char-card';
        card.innerHTML = `
          <div class="avatar-slot" title="Загрузить фото" onclick="MKW.images.triggerUpload('${ch.id}')">
            <img data-img-id="${ch.id}" data-folder="characters" src="${imgUrl}" alt="">
          </div>
          <div class="char-info">
            <div class="char-name" title="${M.utils.esc(ch.name)}">${M.utils.esc(ch.name)}</div>
            <span class="badge ${badgeClass}">${C.TIER_LABEL[ch.tier]} (${slots})</span>
            <div class="char-controls">
              <label style="font-size:0.75rem;color:var(--text-muted)">Ур:</label>
              <input type="number" min="1" max="60" value="${ch.lvl}" onchange="MKW.roster.update('${ch.id}','lvl',this.value)">
              <label style="font-size:0.75rem;color:var(--text-muted)">Сл:</label>
              <select onchange="MKW.roster.update('${ch.id}','fus',this.value)">
                ${C.FUSIONS.map(f => `<option value="${f}" ${f === ch.fus ? 'selected' : ''}>${f}</option>`).join('')}
              </select>
            </div>
          </div>
          <button class="del-char" title="Удалить" onclick="MKW.roster.del('${ch.id}')">×</button>`;
        c.appendChild(card);
      });
    M.images.hydrate();
  }

  async function update(id, field, val) {
    const item = M.state.rosterData.find(x => x.id === id);
    if (!item) return;
    item[field] = field === 'lvl' ? (parseInt(val) || 1) : val;
    await M.db.put('roster', item);
    if (M.prompts?.syncMainPrompt) M.prompts.syncMainPrompt();
    M.ui.toast('Сохранено');
  }

  async function del(id) {
    if (!confirm('Удалить персонажа?')) return;
    M.state.rosterData = M.state.rosterData.filter(x => x.id !== id);
    try { await M.db.delete('roster', id); } catch (e) {}
    await M.images.removeImage(id);
    render();
    if (M.prompts?.syncMainPrompt) M.prompts.syncMainPrompt();
    M.ui.toast('Удалён');
  }

  function toggleAdd() {
    const f = document.getElementById('addCharForm');
    if (f) f.style.display = f.style.display === 'none' ? 'flex' : 'none';
  }

  async function submitNew() {
    const name = document.getElementById('newCharName').value.trim();
    if (!name) return alert('Введите имя');
    const item = {
      id: 'char_' + Date.now(), name,
      tier: document.getElementById('newCharTier').value,
      lvl: parseInt(document.getElementById('newCharLvl').value) || 1,
      fus: document.getElementById('newCharFus').value
    };
    M.state.rosterData.push(item);
    await M.db.put('roster', item);
    document.getElementById('newCharName').value = '';
    document.getElementById('newCharLvl').value = '1';
    toggleAdd(); render();
    if (M.prompts?.syncMainPrompt) M.prompts.syncMainPrompt();
    M.ui.toast('Добавлен');
  }

  M.roster = { render, update, del, toggleAdd, submitNew };
})();