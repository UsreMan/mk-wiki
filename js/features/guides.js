(function () {
  const M = window.MKW = window.MKW || {};
  const expanded = new Set();
  let editId = null;

  function updateStatus() {
    const el = document.getElementById('guidesStatus');
    if (!el) return;
    let lc = 0;
    try { lc = JSON.parse(localStorage.getItem(M.const.LS_GUIDES_KEY) || '[]').length; } catch (e) {}
    const idb = M.state._lastIdbGuidesError ? `❌ IDB (${M.state._lastIdbGuidesError.name || '?'})` : '✅ IDB';
    el.textContent = `${idb} · 💾 LS: ${lc} · 📊 В памяти: ${M.state.guidesData.length}`;
  }

  function render() {
    const q = (document.getElementById('searchGuide').value || '').toLowerCase().trim();
    const c = document.getElementById('guidesContainer');
    if (!c) return;
    c.innerHTML = '';
    const filtered = M.state.guidesData
      .filter(g => !q || (g.title || '').toLowerCase().includes(q) || (g.body || '').toLowerCase().includes(q))
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    const ce = document.getElementById('guideCount');
    if (ce) ce.textContent = `${filtered.length} ${M.utils.pluralRu(filtered.length, ['гайд', 'гайда', 'гайдов'])}`;
    updateStatus();
    if (!filtered.length) {
      c.innerHTML = `<div class="guide-empty">${q ? 'Ничего не найдено.' : 'Пока нет гайдов. Нажмите «➕ Новый гайд».'}</div>`;
      return;
    }
    filtered.forEach(g => {
      const isExpanded = expanded.has(g.id);
      const parsed = M.guideParser.parse(g);
      const card = document.createElement('div');
      card.className = 'guide-card';
      let html = `<div class="guide-head"><div class="guide-title">${M.utils.esc(g.title || 'Без названия')}</div><div class="guide-meta">📅 ${M.utils.esc(g.updatedAt || g.createdAt || '—')}</div></div>`;
      if (parsed.allChars.length) {
        html += `<div class="guide-char-strip"><span class="guide-char-strip-label">🎭 В гайде:</span>`;
        const shown = isExpanded ? parsed.allChars : parsed.allChars.slice(0, 8);
        for (const ch of shown) {
          const u = M.images.getCachedUrl(ch.id, 'characters');
          html += `<div class="guide-char-badge" onclick="MKW.guides.jumpToChar('${ch.id}')" title="${M.utils.esc(ch.name)}">
            <div class="guide-char-badge-avatar"><img data-img-id="${ch.id}" data-folder="characters" src="${u}"></div>
            <span class="guide-char-badge-name">${M.utils.esc(ch.name)}</span>
          </div>`;
        }
        if (!isExpanded && parsed.allChars.length > 8) html += `<span style="align-self:center;font-size:0.75rem;color:var(--text-muted)">+${parsed.allChars.length - 8} ещё</span>`;
        html += `</div>`;
      }
      if (!isExpanded) {
        const p = (g.body || '').slice(0, 300);
        html += `<div class="guide-preview">${M.utils.esc(p)}${(g.body || '').length > 300 ? '…' : ''}</div>`;
      } else {
        html += `<div class="guide-full">${M.utils.esc(g.body || '')}</div>`;
        if (parsed.teams.length) html += renderBreakdown(parsed);
      }
      html += `<div class="guide-actions" style="margin-top:12px">
        <button onclick="MKW.guides.toggle('${g.id}')">${isExpanded ? '🔽 Свернуть' : '📖 Читать'}</button>
        <button onclick="MKW.guides.copy('${g.id}')">📋 Копировать</button>
        <button onclick="MKW.guides.openEditor('${g.id}')">✏️ Редактировать</button>
        <button class="danger" onclick="MKW.guides.del('${g.id}')">× Удалить</button>
      </div>`;
      card.innerHTML = html;
      c.appendChild(card);
    });
    M.images.hydrate();
  }

  function renderBreakdown(parsed) {
    let h = `<div class="visual-breakdown"><div class="visual-breakdown-title">🎮 Разбор по командам <span style="font-size:0.75rem;color:var(--text-muted);font-weight:400">(клик — переход)</span></div>`;
    for (const team of parsed.teams) {
      if (!team.characters.length && !team.cameo) continue;
      h += `<div class="team-card"><div class="team-title">${M.utils.esc(team.title)}</div>`;
      if (team.characters.length) {
        h += `<div class="team-chars">`;
        for (const ch of team.characters) {
          const matched = !!ch.matchedChar;
          const cu = matched ? M.images.getCachedUrl(ch.matchedChar.id, 'characters') : '';
          const click = matched ? `onclick="MKW.guides.jumpToChar('${ch.matchedChar.id}')"` : '';
          h += `<div class="team-char${matched ? '' : ' no-match'}" ${click}>
            <div class="team-char-head">
              <div class="team-char-avatar">${cu ? `<img data-img-id="${ch.matchedChar.id}" data-folder="characters" src="${cu}">` : (matched ? '?' : '×')}</div>
              <div class="team-char-info">
                <div class="team-char-name">${M.utils.esc(ch.rawName)}</div>
                <div class="team-char-stats">${ch.lvl ? `Ур. ${ch.lvl}` : ''}${ch.fus ? ` · ${ch.fus} сл.` : ''}${ch.slots ? ` · ${ch.slots} слт.` : ''}${!matched ? ' · ⚠️ нет в базе' : ''}</div>
              </div>
            </div>`;
          if (ch.gear.length) {
            h += `<div class="team-char-gear">`;
            for (const gr of ch.gear) {
              const gid = gr.matchedGear?.id;
              const gi = gid ? M.images.getCachedUrl(gid, 'equipment') : '';
              const icon = M.const.TYPE_ICON[gr.type] || '•';
              const tl = M.const.TYPE_LABEL[gr.type] || '—';
              const clickG = gid ? `onclick="event.stopPropagation();MKW.guides.jumpToGear('${gid}')"` : '';
              h += `<div class="team-gear-card${gid ? '' : ' no-match'}" ${clickG} title="${M.utils.esc(gr.desc || gr.name)}">
                <div class="team-gear-avatar">${gi ? `<img data-img-id="${gid}" data-folder="equipment" src="${gi}">` : icon}</div>
                <div class="team-gear-name">${M.utils.esc(gr.name)}</div>
                <div class="team-gear-meta">${M.utils.esc(tl)}${gr.fus ? ` · <span class="team-gear-fus">${M.utils.esc(gr.fus)}</span>` : ''}</div>
              </div>`;
            }
            h += `</div>`;
          }
          h += `</div>`;
        }
        h += `</div>`;
      }
      if (team.cameo) h += `<div class="team-cameo">🎭 Камео: <b>${M.utils.esc(team.cameo.name)}</b>${team.cameo.details ? ` (${M.utils.esc(team.cameo.details)})` : ''}</div>`;
      h += `</div>`;
    }
    h += `</div>`;
    return h;
  }

  function toggle(id) { if (expanded.has(id)) expanded.delete(id); else expanded.add(id); render(); }

  function copy(id) {
    const g = M.state.guidesData.find(x => x.id === id);
    if (!g) return;
    navigator.clipboard.writeText(`${g.title}\n\n${g.body}`).then(() => M.ui.toast('Скопирован')).catch(() => M.ui.toast('Ошибка'));
  }

  function openEditor(id) {
    editId = id || null;
    const m = document.getElementById('guideModal');
    const t = document.getElementById('guideModalTitle');
    const ti = document.getElementById('guideTitleInput');
    const bi = document.getElementById('guideBodyInput');
    if (id) {
      const g = M.state.guidesData.find(x => x.id === id);
      if (!g) return alert('Гайд не найден');
      t.textContent = 'Редактирование гайда'; ti.value = g.title || ''; bi.value = g.body || '';
    } else { t.textContent = 'Новый гайд'; ti.value = ''; bi.value = ''; }
    m.classList.add('open');
    setTimeout(() => ti.focus(), 50);
  }

  function closeEditor() {
    const m = document.getElementById('guideModal');
    if (m) m.classList.remove('open');
    editId = null;
  }

  async function save() {
    try {
      const title = document.getElementById('guideTitleInput').value.trim();
      const body = document.getElementById('guideBodyInput').value;
      if (!title) return alert('Введите заголовок');
      if (!body.trim()) return alert('Введите текст');
      const now = new Date().toISOString().slice(0, 10);
      const was = !!editId;
      let g;
      if (was) {
        g = M.state.guidesData.find(x => x.id === editId);
        if (!g) { g = { id: editId, title, body, createdAt: now, updatedAt: now }; M.state.guidesData.push(g); }
        else { g.title = title; g.body = body; g.updatedAt = now; }
      } else {
        g = { id: 'guide_' + Date.now(), title, body, createdAt: now, updatedAt: now };
        M.state.guidesData.push(g);
      }
      let ie = null, le = null;
      try { await M.db.put('guides', g); } catch (e) { ie = e; }
      try { localStorage.setItem(M.const.LS_GUIDES_KEY, JSON.stringify(M.state.guidesData)); } catch (e) { le = e; }
      closeEditor(); render();
      if (M.images?.updateStorageInfo) M.images.updateStorageInfo();
      if (ie && le) alert('❌ Не сохранилось.\nIDB: ' + (ie.message || ie.name) + '\nLS: ' + (le.message || le.name));
      else if (ie) M.ui.toast('⚠️ Сохранено в LS');
      else M.ui.toast(was ? 'Гайд обновлён' : 'Гайд создан');
    } catch (e) { alert('❌ Ошибка: ' + (e.message || e)); }
  }

  async function del(id) {
    if (!confirm('Удалить этот гайд?')) return;
    M.state.guidesData = M.state.guidesData.filter(x => x.id !== id);
    try { await M.db.delete('guides', id); } catch (e) {}
    try { localStorage.setItem(M.const.LS_GUIDES_KEY, JSON.stringify(M.state.guidesData)); } catch (e) {}
    expanded.delete(id);
    render();
    M.ui.toast('Удалён');
  }

  function jumpToChar(charId) {
    if (!charId) return M.ui.toast('Персонаж не найден');
    const btn = Array.from(document.querySelectorAll('.nav-btn')).find(b => (b.getAttribute('onclick') || '').includes("'roster'"));
    M.ui.switchTab('roster', btn);
    setTimeout(() => {
      document.querySelectorAll('.char-card').forEach(card => {
        const av = card.querySelector('.avatar-slot');
        if (av && (av.getAttribute('onclick') || '').includes("'" + charId + "'")) {
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          card.style.outline = '3px solid var(--accent-gold)';
          setTimeout(() => { card.style.outline = ''; }, 2500);
        }
      });
    }, 120);
  }

  function jumpToGear(gearId) {
    if (!gearId) return M.ui.toast('Снаряжение не найдено');
    const btn = Array.from(document.querySelectorAll('.nav-btn')).find(b => (b.getAttribute('onclick') || '').includes("'gear'"));
    M.ui.switchTab('gear', btn);
    setTimeout(() => {
      document.querySelectorAll('.gear-row select').forEach(sel => {
        if ((sel.getAttribute('onchange') || '').includes("'" + gearId + "'")) {
          const row = sel.closest('.gear-row');
          if (row) {
            row.scrollIntoView({ behavior: 'smooth', block: 'center' });
            row.style.outline = '3px solid var(--accent-gold)';
            setTimeout(() => { row.style.outline = ''; }, 2500);
          }
        }
      });
    }, 120);
  }

  async function testStorage() {
    const tid = 'diag_' + Date.now();
    const tg = { id: tid, title: 'ДИАГ', body: 'тест', createdAt: '2026-01-01', updatedAt: '2026-01-01' };
    let io = false, ie = null, lo = false, le = null, rb = false;
    try { await M.db.put('guides', tg); io = true; } catch (e) { ie = e; }
    if (io) { try { const r = await M.db.get('guides', tid); rb = !!(r && r.id === tid); } catch (e) {} }
    try {
      const cur = JSON.parse(localStorage.getItem(M.const.LS_GUIDES_KEY) || '[]');
      cur.push(tg);
      localStorage.setItem(M.const.LS_GUIDES_KEY, JSON.stringify(cur));
      lo = true;
      localStorage.setItem(M.const.LS_GUIDES_KEY, JSON.stringify(cur.filter(x => x.id !== tid)));
    } catch (e) { le = e; }
    if (io) { try { await M.db.delete('guides', tid); } catch (e) {} }
    alert(`🔍 ДИАГНОСТИКА\n\nIDB запись: ${io ? '✅' : '❌ ' + (ie?.name || '?')}\nIDB чтение: ${rb ? '✅' : '—'}\nLS: ${lo ? '✅' : '❌ ' + (le?.name || '?')}\n\nВ памяти: ${M.state.guidesData.length}`);
  }

  M.guides = { render, toggle, copy, openEditor, closeEditor, save, del, jumpToChar, jumpToGear, testStorage };
})();