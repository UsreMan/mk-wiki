(function () {
  const M = window.MKW = window.MKW || {};

  function crc32(buf) {
    if (!crc32.t) {
      const t = new Uint32Array(256);
      for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[i] = c >>> 0; }
      crc32.t = t;
    }
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) crc = crc32.t[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function makeZip(files) {
    const enc = new TextEncoder();
    const parts = [], central = [];
    let offset = 0;
    const now = new Date();
    const dt = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xFFFF;
    const dd = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xFFFF;
    for (const f of files) {
      const nb = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
      const lh = new Uint8Array(30 + nb.length), dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(6, 0x0800, true);
      dv.setUint16(8, 0, true); dv.setUint16(10, dt, true); dv.setUint16(12, dd, true);
      dv.setUint32(14, crc, true); dv.setUint32(18, size, true); dv.setUint32(22, size, true);
      dv.setUint16(26, nb.length, true); dv.setUint16(28, 0, true);
      lh.set(nb, 30);
      parts.push(lh, f.data);
      const cd = new Uint8Array(46 + nb.length), cv = new DataView(cd.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true); cv.setUint16(10, 0, true); cv.setUint16(12, dt, true);
      cv.setUint16(14, dd, true); cv.setUint32(16, crc, true); cv.setUint32(20, size, true);
      cv.setUint32(24, size, true); cv.setUint16(28, nb.length, true); cv.setUint32(42, offset, true);
      cd.set(nb, 46);
      central.push(cd);
      offset += lh.length + size;
    }
    let cs = 0; for (const c of central) cs += c.length;
    const e = new Uint8Array(22), ev = new DataView(e.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
    ev.setUint32(12, cs, true); ev.setUint32(16, offset, true);
    return new Blob([...parts, ...central, e], { type: 'application/zip' });
  }

  async function zip() {
    M.ui.toast('Собираю ZIP…');
    const data = M.exporter.buildPayload();
    document.getElementById('app-data').textContent = JSON.stringify(data).replace(/<\//g, '<\\/');
    const html = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
    const files = [{ name: 'mk_mobile_wiki_2026.html', data: new TextEncoder().encode(html) }];

    const manifest = { version: new Date().toISOString(), characters: [], equipment: [], cameo: [] };
    for (const [id, { blob }] of M.images.userCache) {
      const buf = new Uint8Array(await blob.arrayBuffer());
      const isC = M.state.rosterData.find(x => x.id === id);
      const isG = M.state.gearData.find(x => x.id === id);
      const isK = M.state.cameoData.find(x => x.id === id);
      const folder = isC ? 'characters' : isG ? 'equipment' : isK ? 'cameo' : 'misc';
      const ext = blob.type.includes('png') ? 'png' : 'jpg';
      files.push({ name: `assets/${folder}/${id}.${ext}`, data: buf });
      if (isC) manifest.characters.push(id);
      else if (isG) manifest.equipment.push(id);
      else if (isK) manifest.cameo.push(id);
    }
    files.push({ name: 'assets/manifest.json', data: new TextEncoder().encode(JSON.stringify(manifest, null, 2)) });

    M.ui.downloadBlob(makeZip(files), 'mk_mobile_wiki_2026.zip');
    M.ui.toast(`ZIP: HTML + ${files.length - 2} фото + manifest`);
  }

  M.exporter = M.exporter || {};
  M.exporter.zip = zip;
})();