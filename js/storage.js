// ---------------------------------------------------------------------------
// storage.js — thin wrapper around localStorage.
//
// Why localStorage and not a backend for v1: every read in this platform is
// single-user, client-side, and needs zero cross-device sync to be useful.
// A backend only earns its keep once notes/bookmarks/progress need to follow
// a learner across devices, or once instructor/cohort features are added.
// See docs/MAINTENANCE.md → "Adding a backend" for the exact migration path
// (Supabase, matching the rest of the Jakim Digital Solutions stack).
// ---------------------------------------------------------------------------

const STORE_PREFIX = 'apex:';

function storeGet(key, fallback){
  try{
    const raw = localStorage.getItem(STORE_PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  }catch(e){ return fallback; }
}
function storeSet(key, value){
  try{ localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value)); }
  catch(e){ /* storage unavailable (private mode / quota) — fail silently */ }
}

const Store = {
  // ---- theme ----
  getTheme(){ return storeGet('theme', null); },
  setTheme(t){ storeSet('theme', t); },

  // ---- bookmarks: Set of book ids ----
  getBookmarks(){ return new Set(storeGet('bookmarks', [])); },
  toggleBookmark(id){
    const s = Store.getBookmarks();
    s.has(id) ? s.delete(id) : s.add(id);
    storeSet('bookmarks', [...s]);
    return s.has(id);
  },
  isBookmarked(id){ return Store.getBookmarks().has(id); },

  // ---- notes: map bookId -> text ----
  getNote(id){ return storeGet('notes', {})[id] || ''; },
  setNote(id, text){
    const all = storeGet('notes', {});
    all[id] = text;
    storeSet('notes', all);
  },

  // ---- lesson objective checkboxes: map "bookId:idx" -> bool ----
  getChecks(bookId){ return storeGet('checks:' + bookId, {}); },
  setCheck(bookId, idx, val){
    const all = Store.getChecks(bookId);
    all[idx] = val;
    storeSet('checks:' + bookId, all);
  },
  bookProgress(bookId, total){
    const all = Store.getChecks(bookId);
    const done = Object.values(all).filter(Boolean).length;
    return total ? Math.round((done/total)*100) : 0;
  },

  // ---- overall completed books ----
  getCompletedBooks(){ return new Set(storeGet('completedBooks', [])); },
  toggleCompleted(id){
    const s = Store.getCompletedBooks();
    s.has(id) ? s.delete(id) : s.add(id);
    storeSet('completedBooks', [...s]);
    return s.has(id);
  },

  // ---- journal entries: array of {id, date, book, setup, notes, tag} ----
  getJournalEntries(){ return storeGet('journal', []); },
  addJournalEntry(entry){
    const all = Store.getJournalEntries();
    all.unshift({ id: 'j' + Date.now(), ...entry });
    storeSet('journal', all);
    return all;
  },
  deleteJournalEntry(id){
    const all = Store.getJournalEntries().filter(e => e.id !== id);
    storeSet('journal', all);
    return all;
  },
};
