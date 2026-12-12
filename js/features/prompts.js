(function () {
  const M = window.MKW = window.MKW || {};
  const C = M.const;

  function fmtTier(t) {
    return M.state.rosterData.filter(c => c.tier === t).map(c => `${c.name} (${c.lvl}, ${c.fus})`).join(', ') || '—';
  }
  function fmtGearR(r) {
    const l = M.state.gearData.filter(g => g.rarity === r);
    if (!l.length) return '—';
    const bt = { weapon: [], armor: [], accessory: [] };
    l.forEach(g => { (bt[g.type] || (bt[g.type] = [])).push(g); });
    return Object.keys(bt).filter(t => bt[t].length)
      .map(t => `${C.TYPE_LABEL[t]} — ` + bt[t].map(g => `${g.name} (${g.fus})`).join(', ')).join('; ');
  }
  function fmtUncommon() {
    const o = M.state.gearData.filter(g => g.rarity === 'uncommon' && g.fus === 'X').map(g => g.name);
    const c = M.state.gearData.filter(g => g.rarity === 'uncommon' && g.fus !== 'X').map(g => `${g.name} (${g.fus})`);
    return [o.length ? `X сл. — ${o.join(', ')}` : '', c.length ? `Ниже X — ${c.join(', ')}` : ''].filter(Boolean).join('; ') || '—';
  }
  function fmtCards() {
    return M.state.cardsData.filter(c => c.count > 0).map(c => `${c.name} (${c.count})`).join(', ') || '—';
  }
  function fmtCameo() {
    return M.state.cameoData.map(k => `${k.name} (${C.TIER_LABEL[k.tier]}, ${k.lvl}, ${k.fus})`).join(', ') || '—';
  }
  function fmtTalents() {
    const sum = b => (M.state.talentsData[b] || []).reduce((s, t) => s + (t.rank || 0), 0);
    const total = sum('defense') + sum('support') + sum('attack');
    const fmt = a => a.length ? a.map(t => `${t.name} (${t.rank === t.max ? 'Мастер ' : ''}${t.rank}/${t.max})`).join(', ') : '0 очков';
    return `ТАЛАНТЫ (${total} очков):\n- Защита (${sum('defense')} оч.): ${fmt(M.state.talentsData.defense || [])}.\n- Поддержка (${sum('support')} оч.): ${fmt(M.state.talentsData.support || [])}.\n- Нападение (${sum('attack')} оч.): ${fmt(M.state.talentsData.attack || [])}.`;
  }

  function syncMainPrompt() {
    const el = document.getElementById('mainPromptText');
    if (!el) return;
    const taskEl = document.getElementById('quickTaskInput');
    const task = (taskEl?.value || '').trim() || '[сюда впишите вопрос]';
    const cd = M.state.currData;
    el.value = `Ты эксперт по Mortal Kombat Mobile (2026). Учитывай строго мою коллекцию ниже.

ПРАВИЛА:
1. Не выдумывай статы, пассивки и свойства карт.
2. Учитывай слияние (0–X): нижний перк у необычного/редкого/эпического снаряжения открывается ТОЛЬКО на X сл.
3. Слоты: Алмазы — 4 (любой тип в 4-й), Золото/Серебро/Бронза — 3.
4. Учитывай порядок в отряде (1-й старт, 2–3 запас).
5. Перепроверь синергию и слоты перед ответом.

ВАЛЮТА И ПЛАН ТРАТ:
- Души: ${cd.souls} (резерв 1000+ на башни; остальное — скидки 268–301).
- Монеты: ${cd.coins} (наборы по 70 000).
- Кристаллы дракона: ${cd.dk} (наборы по 15).
- Рубины: ${cd.rubies} (Источник жизни Блейза и Опустошитель).
- Ключи Крипты: ${cd.keys}.

${fmtTalents()}

АЛМАЗНЫЕ (4 слота): ${fmtTier('diamond')}.
ЗОЛОТЫЕ (3 слота): ${fmtTier('gold')}.
СЕРЕБРО (3 слота): ${fmtTier('silver')}.
БРОНЗА (3 слота): ${fmtTier('bronze')}.

СНАРЯЖЕНИЕ:
- Эпик: ${fmtGearR('epic')}.
- Редкое: ${fmtGearR('rare')}.
- Необычное: ${fmtUncommon()}.
- Обычное: ${fmtGearR('common')}.

КАМЕО: ${fmtCameo()}.
КАРТЫ: ${fmtCards()}.
Временные слоты: Сектор носит Опустошитель (II) + Киберброня (V) + Дух дракона (X), MK11 Рейден носит Молот гнева (II) + Кнуты с лезвиями (0) + Драконий щит (X) + Шар на цепи Молоха (0).

ЗАДАЧА: ${task}`;
  }

  function render() {
    const c = document.getElementById('promptsContainer');
    if (!c) return;
    c.innerHTML = `
      <div class="prompt-card">
        <div class="prompt-header">
          <div><span class="badge b-gold">ГЛАВНЫЙ ШАБЛОН</span><strong style="margin-left:8px;font-size:1.05rem">Полный контекст коллекции</strong></div>
          <button class="copy-btn" onclick="MKW.ui.copyPrompt('mainPromptText', this)">📋 Скопировать промт</button>
        </div>
        <div class="task-input-row"><input type="text" id="quickTaskInput" placeholder="Впишите задачу..." oninput="MKW.prompts.syncMainPrompt()"></div>
        <textarea id="mainPromptText" class="prompt-textarea" style="min-height:380px"></textarea>
      </div>`;
    syncMainPrompt();
  }

  M.prompts = { render, syncMainPrompt };
})();