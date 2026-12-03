window.StorageService = (function () {
  const KEY = "vertetGuximStructuredSave";

  function save(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function load() {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;

    try {
      return JSON.parse(raw);
    } catch (e) {
      console.error("Save i dëmtuar:", e);
      return null;
    }
  }

  function clear() {
    localStorage.removeItem(KEY);
  }

  function hasSave() {
    return !!localStorage.getItem(KEY);
  }

  return { save, load, clear, hasSave };
})();
