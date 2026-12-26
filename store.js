// The book lives on this device. A platform login or a network response is never
// a precondition for reading it. Both local slots contain the last complete turn.
(() => {
  'use strict';
  const {levels, judge, norm, wind} = globalThis.Puzzles;
  const namespace = 'astra.rope.book';
  let key = namespace;
  const pending = new Map(), owners = new WeakMap(), newerVersion = new Set();
  function useAccount(account = '') {
    key = account ? namespace + '.user.' + encodeURIComponent(String(account)) : namespace;
  }
  const validIndex = i => Number.isInteger(i) && i >= 0 && i < levels.length;
  const fresh = i => ({i: validIndex(i) ? i : 0, history: [], sel: [], order: [], shown: '', declined: false});
  const defaults = () => ({
    version: 3, rev: 0, updatedAt: 0, windSeen: false, meta: {},
    main: fresh(0), replay: null, daily: null, bonus: null, event: null, date: '', mode: 'main',
    album: [], extra: [], amb: .46, fx: .65, music: .23, quiet: false
  });

  function migrate(old) {
    // v1 used a single track at the top level and sometimes saved ids alone.
    const main = old.main || old;
    const history = Array.isArray(main.history) ? main.history.map(move =>
      Array.isArray(move) ? {ids: move} : move) : [];
    return {...defaults(), ...old, version: 2, main: {
      i: main.i ?? main.level ?? 0, history, sel: main.sel ?? main.selected ?? []
    }};
  }

  // Recover a legal prefix if neither slot is completely intact. Replaying by
  // original IDs also detects repeated scraps and choices that lead to dead ends.
  function inspect(raw, writing = false) {
    if (!raw || ![1,2,3].includes(raw.version)) return null;
    const legacy = raw.version < 3;
    const d = raw.version === 1 ? migrate(raw) : legacy
      ? {rev:0,updatedAt:0,meta:{},bonus:null,event:null,...raw} : raw;
    const data = defaults();
    let intact = true;
    function track(t) {
      if (!validIndex(t?.i)) { intact = false; return null; }
      const state = fresh(t.i);
      let left = Array.from(levels[t.i].letters, (_, i) => i);
      if (!Array.isArray(t.history)) { intact = false; return state; }
      for (const move of t.history) {
        const answer = judge(t.i, left, move?.ids);
        if (answer.kind !== 'ok' || (!(legacy && move.word == null) &&
            (typeof move.word !== 'string' || norm(move.word) !== norm(answer.word)))) {
          intact = false;
          return state;
        }
        state.history.push({ids: [...move.ids], word: answer.word});
        left = left.filter(id => !move.ids.includes(id));
      }
      const final = state.history.length === levels[t.i].words.length - 1;
      if (Array.isArray(t.sel) && new Set(t.sel).size === t.sel.length &&
          t.sel.every((id, k) => left.includes(id) && (final || !k || id > t.sel[k-1]))) state.sel = [...t.sel];
      else intact = false;
      if (final) {
        const order = t.order || [];
        const text = ids => norm(ids.map(id => levels[t.i].letters[id]).join(''));
        if (Array.isArray(order) && order.length === left.length && left.every(id => order.includes(id))
            && text(order) !== text(left)) state.order = [...order];
        else {
          state.order = wind(t.i,left);
          if (!legacy && !(writing && !order.length)) intact = false;
        }
      }
      if (t.shown && levels[t.i].words.includes(t.shown)) state.shown = t.shown;
      else if (t.shown) intact = false;
      state.declined = t.declined === true;
      return state;
    }
    data.main = track(d.main) || fresh(0);
    const modes = ['replay','daily','event','bonus'];
    for (const mode of modes) if (d[mode] !== null) data[mode] = track(d[mode]);
    if (['main',...modes].includes(d.mode) && data[d.mode]) data.mode = d.mode;
    else intact = false;
    if (typeof d.date === 'string' && d.date.length <= 64) data.date = d.date;
    else intact = false;
    if (Number.isFinite(d.music)) data.music=Math.max(0,Math.min(1,d.music));
    else if (d.amb===0 && d.fx===0) data.music=0;
    for (const k of ['amb','fx']) {
      if (Number.isFinite(d[k]) && d[k] >= 0 && d[k] <= 1) data[k] = d[k];
      else intact = false;
    }
    if (typeof d.quiet === 'boolean') data.quiet = d.quiet;
    else intact = false;
    data.windSeen = d.windSeen === true;
    for (const field of ['rev','updatedAt']) {
      if (Number.isSafeInteger(d[field]) && d[field]>=0 && d[field]<Number.MAX_SAFE_INTEGER) data[field]=d[field];
      else intact=false;
    }
    if (d.meta && typeof d.meta==='object' && !Array.isArray(d.meta)) {
      try { data.meta = JSON.parse(JSON.stringify(d.meta)); }
      catch { intact = false; }
    } else intact = false;
    if (Array.isArray(d.album) && Array.isArray(d.extra)) {
      const words = new Map();
      for (const value of d.extra) {
        if (typeof value !== 'string' || !/^[А-ЯЁа-яё]{2,32}$/.test(value)) intact = false;
        else words.set(norm(value), value.toUpperCase());
      }
      data.extra = [...words.values()];
      data.album = [...new Set(d.album.filter(validIndex))];
      if (!d.album.every(validIndex)) intact = false;
    } else intact = false;
    return {data, intact, legacy};
  }

  function read(slot) {
    try {
      const raw = JSON.parse(globalThis.localStorage.getItem(slot));
      if (raw?.version > 3) newerVersion.add(key);
      return inspect(raw);
    } catch { return null; }
  }
  function write(slot, text) {
    try {
      globalThis.localStorage.setItem(slot, text);
      return true;
    } catch { return false; }
  }
  function store(data) {
    const text = JSON.stringify(data);
    if (newerVersion.has(key) || !write(key, text)) {
      pending.set(key,text);
      return false;
    }
    pending.delete(key);
    write(key + '.copy', text);
    return true;
  }
  function newer(a,b) {
    return a.rev >= b.rev && a.updatedAt >= b.updatedAt &&
      (a.rev > b.rev || a.updatedAt > b.updatedAt);
  }
  function snapshot() {
    const a = read(key), b = read(key + '.copy');
    const record = a?.intact && b?.intact ? newer(b.data,a.data) ? b : a :
      a?.intact ? a : b?.intact ? b : a || b;
    if (pending.has(key)) {
      const cached = JSON.parse(pending.get(key));
      if (!record?.intact || !newer(record.data,cached)) return cached;
      pending.delete(key);
    }
    if (!record) return defaults();
    if (record.intact && !newerVersion.has(key) &&
        (record.legacy || !a?.intact || !b?.intact || a.data.rev !== b.data.rev)) store(record.data);
    return record.data;
  }
  function load() {
    const data = snapshot();
    owners.set(data,key);
    return data;
  }
  function save(data) {
    if (owners.has(data) && owners.get(data)!==key) return false;
    const checked = inspect(data,true);
    if (!checked?.intact) return false;
    const prev = snapshot(), next = checked.data;
    if (newerVersion.has(key) || newer(prev,next)) return false;
    data.rev = next.rev = Math.max(prev.rev, next.rev)+1;
    data.updatedAt = next.updatedAt = Math.max(Date.now(),prev.updatedAt+1,next.updatedAt+1);
    owners.set(data,key);
    for (const mode of ['main','replay','daily','event','bonus']) {
      if (next[mode]) data[mode].order = next[mode].order.slice();
    }
    const ok = store(next);
    try { globalThis.Platform?.save?.(next)?.catch?.(()=>{}); }
    catch { /* Local play is independent of the platform. */ }
    return ok;
  }
  function importBook(raw, accountKey = key) {
    if (accountKey !== key) return false;
    const checked = inspect(raw);
    if (!checked?.intact || checked.legacy) return false;
    const prev = snapshot(), next = checked.data;
    if (newerVersion.has(key) || !newer(next,prev) || next.main.i < prev.main.i ||
        !prev.album.every(i=>next.album.includes(i)) || !prev.extra.every(w=>next.extra.includes(w))) return false;
    store(next);
    return true;
  }
  globalThis.Book = {load, save, fresh, useAccount, get key(){ return key; }, import: importBook};
})();
