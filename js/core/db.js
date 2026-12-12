(function () {
  const M = window.MKW = window.MKW || {};
  const { DB_NAME, DB_VERSION } = M.const;
  let db = null;
  function open() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const d = e.target.result;
        if (!d.objectStoreNames.contains('meta'))   d.createObjectStore('meta',   {keyPath:'key'});
        if (!d.objectStoreNames.contains('roster')) d.createObjectStore('roster', {keyPath:'id'});
        if (!d.objectStoreNames.contains('gear'))   d.createObjectStore('gear',   {keyPath:'id'});
        if (!d.objectStoreNames.contains('images')) d.createObjectStore('images');
        if (!d.objectStoreNames.contains('guides')) d.createObjectStore('guides', {keyPath:'id'});
      };
      req.onsuccess = () => { db = req.result; resolve(db); };
      req.onerror   = () => reject(req.error);
    });
  }
  function tx(s, m='readonly') { return db.transaction(s, m).objectStore(s); }
  function get(s, k) { return new Promise((r,j)=>{const q=tx(s).get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error);}); }
  function put(s, v, k) { return new Promise((r,j)=>{const t=db.transaction(s,'readwrite');const q=k!==undefined?t.objectStore(s).put(v,k):t.objectStore(s).put(v);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error);t.onabort=()=>j(t.error||new Error('aborted'));}); }
  function del(s, k) { return new Promise((r,j)=>{const q=tx(s,'readwrite').delete(k);q.onsuccess=()=>r();q.onerror=()=>j(q.error);}); }
  function getAll(s) { return new Promise((r,j)=>{const q=tx(s).getAll();q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error);}); }
  function getAllKeys(s) { return new Promise((r,j)=>{const q=tx(s).getAllKeys();q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error);}); }
  function clear(s) { return new Promise((r,j)=>{const q=tx(s,'readwrite').clear();q.onsuccess=()=>r();q.onerror=()=>j(q.error);}); }
  M.db = { open, get, put, delete: del, getAll, getAllKeys, clear };
})();