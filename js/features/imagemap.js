(function () {
  const M = window.MKW = window.MKW || {};

  function render() {
    const cChars = document.getElementById('imagemapCharacters');
    const cGear = document.getElementById('imagemapGear');
    if (!cChars || !cGear) return;

    cChars.innerHTML = '';
    cGear.innerHTML = '';

    // Персонажи
    M.state.rosterData.forEach(ch => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex; align-items:center; gap:10px; background:var(--bg-main); padding:8px; border-radius:8px; border:1px solid var(--border-color);';
      row.innerHTML = `
        <img src="assets/characters/${ch.img || ''}" style="width:40px; height:50px; object-fit:cover; border-radius:4px; background:var(--bg-card);" onerror="this.style.display='none'">
        <div style="flex:1; font-weight:bold; font-size:0.9rem;">${M.utils.esc(ch.name)} <span style="font-size:0.75rem; color:var(--text-muted); font-weight:normal;">(ID: ${ch.id})</span></div>
        <input type="text" value="${ch.img || ''}" placeholder="Имя_файла.png" style="width:250px; background:var(--bg-card); border:1px solid var(--border-color); color:#fff; padding:6px; border-radius:4px;" onchange="MKW.imagemap.update('characters', '${ch.id}', this.value)">
      `;
      cChars.appendChild(row);
    });

    // Снаряжение
    M.state.gearData.forEach(g => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex; align-items:center; gap:10px; background:var(--bg-main); padding:8px; border-radius:8px; border:1px solid var(--border-color);';
      row.innerHTML = `
        <img src="assets/equipment/${g.img || ''}" style="width:40px; height:40px; object-fit:cover; border-radius:4px; background:var(--bg-card);" onerror="this.style.display='none'">
        <div style="flex:1; font-weight:bold; font-size:0.9rem;">${M.utils.esc(g.name)} <span style="font-size:0.75rem; color:var(--text-muted); font-weight:normal;">(ID: ${g.id})</span></div>
        <input type="text" value="${g.img || ''}" placeholder="Имя_файла.png" style="width:250px; background:var(--bg-card); border:1px solid var(--border-color); color:#fff; padding:6px; border-radius:4px;" onchange="MKW.imagemap.update('gear', '${g.id}', this.value)">
      `;
      cGear.appendChild(row);
    });
  }

  async function update(type, id, value) {
    if (type === 'characters') {
      const item = M.state.rosterData.find(x => x.id === id);
      if (item) {
        item.img = value.trim();
        await M.db.put('roster', item);
      }
    } else if (type === 'gear') {
      const item = M.state.gearData.find(x => x.id === id);
      if (item) {
        item.img = value.trim();
        await M.db.put('gear', item);
      }
    }
    
    // Перерисовываем вкладку, чтобы сразу увидеть превью
    render(); 
    M.ui.toast('Имя файла сохранено!');
  }

  M.imagemap = { render, update };
})();