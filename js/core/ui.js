(function () {
  const M = window.MKW = window.MKW || {};
  function switchTab(id, btn) {
    document.querySelectorAll('.tab-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    const t = document.getElementById('tab-' + id);
    if (t) t.classList.add('active');
    if (btn) btn.classList.add('active');
    const fm = { roster:'roster', gear:'gear', talents:'talents', guides:'guides', imagemap:'imagemap', prompts:'prompts' };
    if (fm[id] && M[fm[id]]) {
      const fn = id === 'prompts' ? 'syncMainPrompt' : 'render';
      if (M[fm[id]][fn]) try { M[fm[id]][fn](); } catch (e) { console.warn('[switchTab]', e); }
    }
  }
  function toast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(t._t);
    t._t = setTimeout(() => { t.style.display = 'none'; }, 2400);
  }
  function downloadBlob(blob, name) {
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 2000);
  }
  function copyPrompt(id, btn) {
    const el = document.getElementById(id);
    if (!el) return;
    navigator.clipboard.writeText(el.value).catch(() => { el.select(); document.execCommand('copy'); });
    const o = btn.textContent;
    btn.textContent = '✅ Скопировано';
    btn.classList.add('copied');
    setTimeout(() => { btn.textContent = o; btn.classList.remove('copied'); }, 1800);
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && M.guides && M.guides.closeEditor) M.guides.closeEditor();
  });
  window.switchTab = switchTab;
  M.ui = { switchTab, toast, downloadBlob, copyPrompt };
})();