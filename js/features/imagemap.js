(function () {
  const M = window.MKW = window.MKW || {};

  function render() {
    const sections = [
      { id: 'imagemapCharacters', data: M.state.rosterData, folder: 'characters', type: 'roster', dbStore: 'roster' },
      { id: 'imagemapGear', data: M.state.gearData, folder: 'equipment', type: 'gear', dbStore: 'gear' },
      { id: 'imagemapCameo', data: M.state.cameoData, folder: 'cameo', type: 'cameo', dbStore: 'meta' },
      { id: 'imagemapCards', data: M.state.cardsData, folder: 'upgrades', type: 'cards', dbStore: 'meta' },
      { id: 'imagemapMaterials', data: M.state.materialsData || [], folder: 'materials', type: 'materials', dbStore: 'meta' }
    ];

    sections.forEach(sec => {
      const container = document.getElementById(sec.id);
      if (!container) return;
      container.innerHTML = '';

      if (!sec.data || !sec.data.length) {
        container.innerHTML = '<p style="color:var(--text-muted);font-size:0.88rem;">Нет данных</p>';
        return;
      }

      sec.data.forEach(item => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex; align-items:center; gap:10px; background:var(--bg-main); padding:8px; border-radius:8px; border:1px solid var(--border-color);';
        
        // Для карт и материалов картинки лежат в своих папках
        const imgSrc = `assets/${sec.folder}/${item.img || ''}`;
        
        row.innerHTML = `
          <img src="${imgSrc}" style="width:40px; height:50px; object-fit:cover; border-radius:4px; background:var(--bg-card);" onerror="this.style.display='none'">
          <div style="flex:1; font-weight:bold; font-size:0.9rem;">${M.utils.esc(item.name)} <span style="font-size:0.75rem; color:var(--text-muted); font-weight:normal;">(ID: ${item.id})</span></div>
          <input type="text" value="${item.img || ''}" placeholder="Имя_файла.png" style="width:250px; background:var(--bg-card); border:1px solid var(--border-color); color:#fff; padding:6px; border-radius:4px;" onchange="MKW.imagemap.update('${sec.type}', '${item.id}', this.value, '${sec.dbStore}')">
        `;
        container.appendChild(row);
      });
    });
  }

  async function update(type, id, value, dbStore) {
    const fileName = value.trim();
    let item = null;

    if (type === 'roster') item = M.state.rosterData.find(x => x.id === id);
    else if (type === 'gear') item = M.state.gearData.find(x => x.id === id);
    else if (type === 'cameo') item = M.state.cameoData.find(x => x.id === id);
    else if (type === 'cards') item = M.state.cardsData.find(x => x.id === id);
    else if (type === 'materials') item = M.state.materialsData.find(x => x.id === id);

    if (!item) return;

    item.img = fileName;

    if (dbStore === 'meta') {
      await M.state.saveMeta(); // Сохраняем в meta (для камео, карт, материалов)
    } else {
      await M.db.put(dbStore, item); // Сохраняем в отдельные таблицы (для персов и снаряги)
    }
    
    // Перерисовываем вкладку, чтобы сразу увидеть превью
    render(); 
    M.ui.toast('Имя файла сохранено!');
  }

  M.imagemap = { render, update };
})();