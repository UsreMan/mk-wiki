(function () {
  const M = window.MKW = window.MKW || {};
  function render() {
    const c = document.getElementById('talentsContainer');
    if (!c) return;
    c.innerHTML = '';
    const branches = [
      { key: 'defense', title: '🛡️ Защита' },
      { key: 'support', title: '➕ Поддержка' },
      { key: 'attack', title: '⚔️ Нападение' }
    ];
    branches.forEach(br => {
      const list = M.state.talentsData[br.key] || [];
      const total = list.reduce((s, t) => s + (t.rank || 0), 0);
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `<h2>${br.title} (${total} оч.)</h2>`;
      const wrap = document.createElement('div');
      list.forEach((t, idx) => {
        const node = document.createElement('div');
        node.className = 'talent-node' + (t.rank === t.max ? ' mastered' : '');
        node.innerHTML = `
          <div class="talent-name">${M.utils.esc(t.name)}${t.desc ? `<small>${M.utils.esc(t.desc)}</small>` : ''}</div>
          <div class="talent-rank-controls">
            <button class="qty-btn" onclick="MKW.talents.change('${br.key}', ${idx}, -1)">−</button>
            <span class="talent-rank-val">${t.rank}/${t.max}</span>
            <button class="qty-btn" onclick="MKW.talents.change('${br.key}', ${idx}, 1)">+</button>
            <button class="del-btn" onclick="MKW.talents.del('${br.key}', ${idx})">×</button>
          </div>`;
        wrap.appendChild(node);
      });
      card.appendChild(wrap);
      const add = document.createElement('button');
      add.className = 'btn-add';
      add.style.marginTop = '8px';
      add.textContent = '➕ Добавить талант';
      add.onclick = () => addTalent(br.key);
      card.appendChild(add);
      c.appendChild(card);
    });
  }
  async function change(b, i, d) {
    const t = M.state.talentsData[b][i];
    if (!t) return;
    t.rank = Math.max(0, Math.min(t.max, (t.rank || 0) + d));
    await M.state.saveMeta();
    render();
  }
  async function addTalent(b) {
    const name = prompt('Название таланта:');
    if (!name) return;
    const desc = prompt('Описание:', '') || '';
    const rank = parseInt(prompt('Ранг (0–5):', '0')) || 0;
    M.state.talentsData[b].push({ name, desc, rank: Math.max(0, Math.min(5, rank)), max: 5 });
    await M.state.saveMeta();
    render();
    M.ui.toast('Талант добавлен');
  }
  async function del(b, i) {
    if (!confirm('Удалить талант?')) return;
    M.state.talentsData[b].splice(i, 1);
    await M.state.saveMeta();
    render();
  }
  M.talents = { render, change, del };
})();