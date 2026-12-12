(function () {
  const M = window.MKW = window.MKW || {};
  const userCache = new Map();
  const assetCache = new Map();
  const pending = new Set();
  let manifest = null;
  let activeId = null;

  async function loadManifest() {
    if (manifest !== null) return manifest;
    try {
      const res = await fetch('assets/manifest.json', { cache: 'no-cache' });
      if (!res.ok) { manifest = false; return false; }
      manifest = await res.json();
      return manifest;
    } catch (e) { manifest = false; return false; }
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

  function getCachedUrl(id, folder) {
    if (userCache.has(id)) return userCache.get(id).url;
    if (assetCache.has(id)) return assetCache.get(id).url;
    return makePlaceholder(id, folder);
  }

  async function fetchAsset(id, folder) {
    if (userCache.has(id)) return userCache.get(id).url;
    if (assetCache.has(id)) return assetCache.get(id).url;
    if (pending.has(id)) return null;
    const m = await loadManifest();
    if (!m || !m[folder] || !m[folder].includes(id)) return null;
    pending.add(id);
    try {
      const res = await fetch(`assets/${folder}/${id}.jpg`);
      if (!res.ok) { pending.delete(id); return null; }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      assetCache.set(id, { blob, url });
      pending.delete(id);
      return url;
    } catch (e) { pending.delete(id); return null; }
  }

  async function getUrl(id, folder) {
    if (userCache.has(id)) return userCache.get(id).url;
    
    let fileName = id + '.png'; // Запасной вариант (по ID)
    
    if (M.state) {
      if (folder === 'characters') {
        const ch = M.state.rosterData.find(c => c.id === id);
        if (ch && ch.img) fileName = ch.img;
      } else if (folder === 'equipment') {
        const g = M.state.gearData.find(x => x.id === id);
        if (g && g.img) fileName = g.img;
      }
    }
    return `assets/${folder}/${fileName}`;
  }
    return s;
  }

  async function hydrate() {
    document.querySelectorAll('img[data-img-id]').forEach(async (img) => {
      const id = img.dataset.imgId, folder = img.dataset.folder;
      if (!id || !folder) return;
      const url = await getUrl(id, folder);
      if (img.src !== url) img.src = url;
    });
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

  async function removeImage(id) {
    const old = userCache.get(id);
    if (old) URL.revokeObjectURL(old.url);
    userCache.delete(id);
    try { await M.db.delete('images', id); } catch (e) {}
    updateStorageInfo();
  }

  function triggerUpload(id) { activeId = id; document.getElementById('hiddenImageInput').click(); }
  function triggerMassImport() { document.getElementById('massImportInput').click(); }

  async function doMassImport(files) {
    const byId = new Map();
    for (const c of M.state.rosterData) byId.set(c.id, 'characters');
    for (const g of M.state.gearData) byId.set(g.id, 'equipment');
    for (const k of M.state.cameoData) byId.set(k.id, 'cameo');
    const byName = new Map();
    for (const c of M.state.rosterData) byName.set(M.utils.normalize(c.name), c.id);
    for (const g of M.state.gearData) byName.set(M.utils.normalize(g.name), g.id);
    for (const k of M.state.cameoData) byName.set(M.utils.normalize(k.name), k.id);
    let matched = 0; const unmatched = [];
    for (const f of files) {
      const base = f.name.replace(/\.[^.]+$/, '');
      const id = byId.has(base) ? base : byName.get(M.utils.normalize(base));
      if (id) { try { await setImage(id, f); matched++; } catch (e) { unmatched.push(f.name); } }
      else unmatched.push(f.name);
    }
    if (M.roster?.render) M.roster.render();
    if (M.gear?.render) M.gear.render();
    if (M.guides?.render) M.guides.render();
    M.ui.toast(`Импортировано ${matched}/${files.length}`);
    if (unmatched.length) console.warn('Не найдено:', unmatched);
  }

  function updateStorageInfo() {
    let tu = 0; for (const { blob } of userCache.values()) tu += blob.size;
    let ta = 0; for (const { blob } of assetCache.values()) ta += blob.size;
    const el = document.getElementById('storageInfo');
    if (el) el.textContent = `📷 Свои: ${userCache.size} (~${(tu/1024/1024).toFixed(2)} МБ) · Репо: ${assetCache.size} (~${(ta/1024/1024).toFixed(2)} МБ)`;
    const b = document.getElementById('importBanner');
    if (b) b.classList.toggle('show', userCache.size === 0 && assetCache.size === 0 && M.state.rosterData.length > 0);
  }

  const hi = document.getElementById('hiddenImageInput');
  if (hi) hi.addEventListener('change', async function (e) {
    const f = e.target.files[0];
    if (!f || !activeId) return;
    try { await setImage(activeId, f); M.ui.toast('Фото сохранено'); }
    catch (err) { alert('Ошибка: ' + err.message); }
    e.target.value = ''; activeId = null;
  });
  const mi = document.getElementById('massImportInput');
  if (mi) mi.addEventListener('change', async function (e) {
    const files = Array.from(e.target.files).filter(f => /\.(jpe?g|png|webp|gif)$/i.test(f.name));
    if (!files.length) return;
    await doMassImport(files);
    e.target.value = '';
  });

  M.images = { userCache, assetCache, loadManifest, makePlaceholder, getCachedUrl, getUrl, hydrate, setImage, removeImage, triggerUpload, triggerMassImport, doMassImport, updateStorageInfo, compressImage };
})();