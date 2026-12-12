(function () {
  const M = window.MKW = window.MKW || {};
  const userCache = new Map();
  let activeId = null;

  function getUrl(id, folder) {
    if (userCache.has(id)) return userCache.get(id).url;
    let fileName = id + '.png';
    if (M.state) {
      if (folder === 'characters') {
        const ch = M.state.rosterData.find(c => c.id === id);
        if (ch && ch.img) fileName = ch.img;
      } else if (folder === 'equipment') {
        const g = M.state.gearData.find(x => x.id === id);
        if (g && g.img) fileName = g.img;
      } else if (folder === 'cameo') {
        const k = M.state.cameoData.find(x => x.id === id);
        if (k && k.img) fileName = k.img;
      }
    }
    return `assets/${folder}/${fileName}`;
  }

  function getCachedUrl(id, folder) { return getUrl(id, folder); }

  function getOnError(id, folder) {
    const ph = makePlaceholder(id, folder);
    return `this.onerror=null; this.src='${ph.replace(/'/g, "\\'")}'`;
  }

  function makePlaceholder(id, folder) {
    let letter = '?', color = '#64748b';
    const st = M.state;
    if (folder === 'characters' && st) {
      const ch = st.rosterData.find(c => c.id === id);
      if (ch) { letter = (ch.name.match(/[A-Za-zА-Яа-яЁё]/) || ['?'])[0]; color = M.const.TIER_COLOR[ch.tier] || '#64748b'; }
    } else if (folder === 'equipment' && st) {
      const g = st.gearData.find(x => x.id === id);
      if (g) { letter = M.const.TYPE_ICON[g.type] || '?'; color = M.const.RARITY_COLOR[g.rarity] || '#64748b'; }
    } else if (folder === 'cameo') { letter = '🎭'; color = '#38bdf8'; }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 54 70"><rect width="54" height="70" fill="${color}22"/><rect x="0.5" y="0.5" width="53" height="69" fill="none" stroke="${color}" stroke-width="1" rx="6"/><text x="27" y="44" text-anchor="middle" fill="${color}" font-size="22" font-family="sans-serif" font-weight="bold">${letter}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function compressImage(file, maxW = 120, maxH = 160, q = 0.72) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement('canvas');
          let w = img.width, h = img.height;
          if (w > maxW || h > maxH) { const r = Math.min(maxW/w, maxH/h); w = Math.round(w*r); h = Math.round(h*r); }
          c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          c.toBlob(b => b ? resolve(b) : reject(new Error('toBlob failed')), 'image/jpeg', q);
        };
        img.onerror = () => reject(new Error('img failed'));
        img.src = ev.target.result;
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  async function setImage(id, file) {
    const blob = await compressImage(file);
    const old = userCache.get(id);
    if (old) URL.revokeObjectURL(old.url);
    const url = URL.createObjectURL(blob);
    userCache.set(id, { blob, url });
    await M.db.put('images', blob, id);
    updateStorageInfo();
    document.querySelectorAll(`img[data-img-id="${id}"]`).forEach(img => { img.src = url; });
  }

  function triggerUpload(id) { activeId = id; document.getElementById('hiddenImageInput').click(); }
  function triggerMassImport() { document.getElementById('massImportInput').click(); }
  async function doMassImport(files) { alert('Массовый импорт отключен, так как все файлы уже на месте'); }

  function updateStorageInfo() {
    const el = document.getElementById('storageInfo');
    if (el) el.textContent = `📷 Свои фото: ${userCache.size} · 📖 Гайдов: ${M.state.guidesData.length}`;
    const b = document.getElementById('importBanner');
    if (b) b.classList.toggle('show', false);
  }

  // Заглушка, которую вызывают другие модули
  function hydrate() {
    // Так как мы используем прямые пути к файлам, гидратация не требуется
  }

  const hi = document.getElementById('hiddenImageInput');
  if (hi) hi.addEventListener('change', async function (e) {
    const f = e.target.files[0];
    if (!f || !activeId) return;
    try { await setImage(activeId, f); M.ui.toast('Фото сохранено'); }
    catch (err) { alert('Ошибка: ' + err.message); }
    e.target.value = ''; activeId = null;
  });

  M.images = { 
    userCache, getUrl, getCachedUrl, getOnError, makePlaceholder, 
    setImage, triggerUpload, triggerMassImport, doMassImport, 
    updateStorageInfo, hydrate, compressImage
  };
})();