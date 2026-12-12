(function () {
  const M = window.MKW = window.MKW || {};
  M.const = {
    DB_NAME: 'mkm2026', DB_VERSION: 2, LS_GUIDES_KEY: 'mkm2026_guides',
    FUSIONS: ['0','I','II','III','IV','V','VI','VII','VIII','IX','X'],
    TIER_LABEL: { diamond:'Алмаз', gold:'Золото', silver:'Серебро', bronze:'Бронза' },
    TIER_SLOTS: { diamond:4, gold:3, silver:3, bronze:3 },
    TIER_CLASS: { diamond:'b-diamond', gold:'b-gold', silver:'b-silver', bronze:'b-bronze' },
    TIER_COLOR: { diamond:'#38bdf8', gold:'#e5a93b', silver:'#cbd5e1', bronze:'#b45309' },
    TYPE_LABEL: { weapon:'Оружие', armor:'Броня', accessory:'Аксессуар' },
    TYPE_ICON:  { weapon:'⚔️', armor:'🛡️', accessory:'💍' },
    RARITY_LABEL: { epic:'Эпик', rare:'Редкое', uncommon:'Необычное', common:'Обычное' },
    RARITY_CLASS: { epic:'b-epic', rare:'b-rare', uncommon:'b-uncommon', common:'b-common' },
    RARITY_COLOR: { epic:'#a855f7', rare:'#3b82f6', uncommon:'#22c55e', common:'#64748b' }
  };
})();