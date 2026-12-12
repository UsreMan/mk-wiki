(function () {
  const M = window.MKW = window.MKW || {};
  function render() {
    const c = document.getElementById('materialsContainer');
    if (!c) return;
    c.innerHTML = '';
    if (!M.state.materialsData || !M.state.materialsData.length) {
      c.innerHTML = '<p style="color:var(--text-muted);font-size:0.88rem;">Пока нет материалов</p>';
      return;
    }
    M.state.materialsData.forEach(m => {
      const div = document.createElement('div');
      div.style.cssText = 'text-align:center; font-size:0.75rem; color:var(--text-main);';
      div.innerHTML = `
        <img src="assets/materials/${m.img}" style="width:100%; aspect-ratio: 1; border-radius:8px; object-fit:cover; border:1px solid var(--border-color); margin-bottom:4px;" onerror="this.style.display='none'">
        <div>${M.utils.esc(m.name)}</div>`;
      c.appendChild(div);
    });
  }
  M.materials = { render };
})();