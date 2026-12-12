(function () {
  const M = window.MKW = window.MKW || {};

  function matchChar(name) {
    if (!name) return null;
    const norm = s => (s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]/g, '');
    const clean = name.replace(/\s*\([^()]*\)\s*/g, ' ').trim();
    const q1 = norm(name), q2 = norm(clean);
    let f = M.state.rosterData.find(c => norm(c.name) === q1 || norm(c.name) === q2);
    if (f) return f;
    f = M.state.rosterData.find(c => { const cn = norm(c.name); return cn.length >= 4 && q2.length >= 4 && (cn.includes(q2) || q2.includes(cn)); });
    if (f) return f;
    const words = w => (w || '').toLowerCase().replace(/ё/g, 'е').replace(/[()]/g, ' ').split(/[\s\-]+/).filter(x => x.length > 2);
    const qw = words(clean);
    if (!qw.length) return null;
    let best = null, bs = 0;
    for (const c of M.state.rosterData) {
      const cw = words(c.name);
      if (!cw.length) continue;
      let m = 0;
      for (const w of qw) if (cw.some(x => x.includes(w) || w.includes(x))) m++;
      const sc = m / Math.max(qw.length, cw.length);
      if (sc > bs) { bs = sc; best = c; }
    }
    return bs >= 0.5 ? best : null;
  }

  function matchGear(name) {
    if (!name) return null;
    const norm = s => (s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]/g, '');
    const q = norm(name);
    if (q.length < 3) return null;
    let f = M.state.gearData.find(g => norm(g.name) === q);
    if (f) return f;
    f = M.state.gearData.find(g => { const gn = norm(g.name); return gn.includes(q) || q.includes(gn); });
    return f || null;
  }

  function parse(guide) {
    const text = guide.body || '';
    const lines = text.split('\n');
    const result = { teams: [], allChars: [], allGear: [] };
    let currentTeam = null, currentChar = null;
    const seenC = new Set(), seenG = new Set();
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      const tm = line.match(/^(Забег|Отряд|Команда|Squad|Team)(?:\s*(?:№\s*)?(\d+))?[^:]*:\s*(.*)$/i);
      if (tm && line.length < 200) {
        currentTeam = { title: line.replace(/:$/, ''), characters: [], cameo: null };
        result.teams.push(currentTeam);
        currentChar = null;
        continue;
      }
      const cm = line.match(/^\d+\.\s*(.+?)\s*\(([^()]*(?:ур|сл)[^()]*)\)\s*:?\s*(.*)$/i);
      if (cm && currentTeam) {
        const rawName = cm[1].trim();
        const stats = cm[2];
        let lvl = null, fus = null, slots = null;
        for (const part of stats.split(/,\s*/)) {
          let m;
          if ((m = part.match(/^(\d+)\s*ур/i))) { lvl = parseInt(m[1]); continue; }
          if ((m = part.match(/^(X|IX|VIII|VII|VI|V|IV|III|II|I|0)\s*сл/i))) { fus = m[1]; continue; }
          if ((m = part.match(/^(\d+)\s*слот/i))) { slots = parseInt(m[1]); continue; }
          if ((m = part.match(/^(X|IX|VIII|VII|VI|V|IV|III|II|I|0)$/i))) { if (!fus) fus = m[1]; continue; }
          if ((m = part.match(/^(\d+)$/))) { if (!lvl) lvl = parseInt(m[1]); continue; }
        }
        const mc = matchChar(rawName);
        currentChar = { rawName, matchedChar: mc, lvl, fus, slots, gear: [] };
        currentTeam.characters.push(currentChar);
        if (mc && !seenC.has(mc.id)) { seenC.add(mc.id); result.allChars.push(mc); }
        continue;
      }
      const km = line.match(/^[•\-*]?\s*Камео\s*:\s*(.+?)(?:\s*\(([^)]+)\))?\.?\s*$/i);
      if (km && currentTeam) { currentTeam.cameo = { name: km[1].trim(), details: km[2] || '' }; continue; }
      const gm = line.match(/^[•\-*]\s*(Оружие|Броня|Аксессуар|4-й слот|Weapon|Armor|Accessory)\s*:\s*(.+?)(?:\s*\(([^)]+)\))?(?:\s*[—\-–]\s*(.+))?$/i);
      if (gm && currentChar) {
        const t = gm[1].toLowerCase();
        const type = (t.includes('оруж') || t === 'weapon') ? 'weapon'
                   : (t.includes('брон') || t === 'armor') ? 'armor' : 'accessory';
        const gearName = gm[2].trim();
        const gearFus = gm[3] ? gm[3].replace(/\s*сл.*/i, '').trim() : null;
        const desc = (gm[4] || '').trim();
        const mg = matchGear(gearName);
        currentChar.gear.push({ type, name: gearName, fus: gearFus, desc, matchedGear: mg });
        if (mg && !seenG.has(mg.id)) { seenG.add(mg.id); result.allGear.push(mg); }
      }
    }
    return result;
  }

  M.guideParser = { parse, matchChar, matchGear };
})();