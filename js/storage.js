/* TRAVEL ARCADE 存檔模組
   優先使用瀏覽器本機儲存；若瀏覽器封鎖（例如沙盒 iframe），自動退回記憶體模式。 */
(function () {
  var KEY = 'travel-arcade-save-v1';
  var mem = null;
  var store = null;
  try {
    store = window.localStorage;
    store.setItem(KEY + ':probe', '1');
    store.removeItem(KEY + ':probe');
  } catch (e) {
    store = null;
  }
  window.journalStore = {
    read: function () { return store ? JSON.parse(store.getItem('travelt-atlas-v1')) : null; },
    write: function (value) { if (!store) return false; store.setItem('travelt-atlas-v1', JSON.stringify(value)); return true; }
  };
  window.TAStore = {
    persistent: !!store,
    load: function () {
      try {
        var raw = store ? store.getItem(KEY) : mem;
        return raw ? JSON.parse(raw) : null;
      } catch (e) { return null; }
    },
    save: function (data) {
      var raw = JSON.stringify(data);
      try {
        if (store) { store.setItem(KEY, raw); } else { mem = raw; }
        return true;
      } catch (e) { mem = raw; return false; }
    },
    clear: function () {
      try { if (store) store.removeItem(KEY); } catch (e) {}
      mem = null;
    }
  };
})();
