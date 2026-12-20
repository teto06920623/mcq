export default String.raw`
var DB_NAME = 'mcq_summary_db';
var DB_VERSION = 1;
var dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise(function (resolve, reject) {
    var req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = function (e) {
      var db = e.target.result;
      if (!db.objectStoreNames.contains('strokes')) {
        db.createObjectStore('strokes');
      }
      if (!db.objectStoreNames.contains('files')) {
        db.createObjectStore('files');
      }
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta');
      }
    };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error); };
  });
  return dbPromise;
}

function txRun(storeName, mode, op) {
  return openDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(storeName, mode);
      var store = tx.objectStore(storeName);
      var req = op(store);
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  });
}

function strokeKey(docId, pageNum) {
  return docId + '::' + String(pageNum);
}

export function getPageStrokes(docId, pageNum) {
  return txRun('strokes', 'readonly', function (store) {
    return store.get(strokeKey(docId, pageNum));
  }).then(function (res) {
    return Array.isArray(res) ? res : [];
  });
}

export function savePageStrokes(docId, pageNum, strokes) {
  var key = strokeKey(docId, pageNum);
  return txRun('strokes', 'readwrite', function (store) {
    if (!strokes || !strokes.length) {
      return store.delete(key);
    }
    return store.put(strokes, key);
  });
}

export function getAllDocStrokes(docId) {
  var prefix = docId + '::';
  return openDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      var result = {};
      var tx = db.transaction('strokes', 'readonly');
      var store = tx.objectStore('strokes');
      var req = store.openCursor();
      req.onsuccess = function (e) {
        var cursor = e.target.result;
        if (!cursor) {
          resolve(result);
          return;
        }
        var key = String(cursor.key);
        if (key.indexOf(prefix) === 0) {
          var pageNum = key.slice(prefix.length);
          result[pageNum] = cursor.value;
        }
        cursor.continue();
      };
      req.onerror = function () { reject(req.error); };
    });
  });
}

export function importDocStrokes(docId, pagesMap) {
  return openDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction('strokes', 'readwrite');
      var store = tx.objectStore('strokes');
      Object.keys(pagesMap || {}).forEach(function (pageNum) {
        var list = pagesMap[pageNum];
        var key = strokeKey(docId, pageNum);
        if (Array.isArray(list) && list.length) {
          store.put(list, key);
        }
      });
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error); };
    });
  });
}

export function saveLocalFile(docId, file) {
  return txRun('files', 'readwrite', function (store) {
    return store.put({
      name: file.name,
      size: file.size,
      updatedAt: Date.now(),
      blob: file
    }, docId);
  });
}

export function getLocalFile(docId) {
  return txRun('files', 'readonly', function (store) {
    return store.get(docId);
  });
}

export function saveMeta(docId, meta) {
  return txRun('meta', 'readwrite', function (store) {
    return store.put(meta, docId);
  });
}

export function getMeta(docId) {
  return txRun('meta', 'readonly', function (store) {
    return store.get(docId);
  });
}
`;
