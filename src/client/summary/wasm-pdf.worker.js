export default String.raw`
import { init } from '/wasm/index.browser.js';

var WASM_URL = '/wasm/pdfium.wasm';
var PDF_CACHE_NAME = 'mcq-pdf-cache-v1';
var MAX_CACHE_FILE_BYTES = 150 * 1024 * 1024;
var FPDF_ANNOT = 0x01;
var MAX_RENDER_PIXELS = 8000000;
var MAX_STREAM_MALLOC = 256 * 1024 * 1024;

var pdfium = null;
var initPromise = null;
var docPtr = 0;
var docBytesPtr = 0;
var numPages = 0;
var pageSizes = [];

var loadSeq = 0;
var activeFetchCtrl = null;

function hasCacheApi() {
  return typeof self.caches !== 'undefined' && self.caches && typeof self.caches.open === 'function';
}

async function readCachedResponse(cacheUrl, expectedKey) {
  if (!hasCacheApi() || !cacheUrl) return null;
  try {
    var cache = await self.caches.open(PDF_CACHE_NAME);
    var res = await cache.match(cacheUrl);
    if (!res) return null;
    var savedKey = '';
    try {
      savedKey = decodeURIComponent(res.headers.get('x-mcq-source-key') || '');
    } catch (e) {
      savedKey = '';
    }
    if (expectedKey && savedKey !== expectedKey) {
      await cache.delete(cacheUrl).catch(function () {});
      return null;
    }
    return res;
  } catch (e) {
    return null;
  }
}

async function deleteCachedEntry(cacheUrl) {
  if (!hasCacheApi() || !cacheUrl) return;
  try {
    var cache = await self.caches.open(PDF_CACHE_NAME);
    await cache.delete(cacheUrl);
  } catch (e) {}
}

async function saveBytesToCache(cacheUrl, sourceKey, bytesCopy, id, myLoad) {
  if (!hasCacheApi() || !cacheUrl || !sourceKey || !bytesCopy || !bytesCopy.byteLength) return;
  try {
    var cache = await self.caches.open(PDF_CACHE_NAME);
    var headers = new Headers({
      'content-type': 'application/pdf',
      'content-length': String(bytesCopy.byteLength),
      'x-mcq-source-key': encodeURIComponent(sourceKey),
      'x-mcq-cached-at': String(Date.now())
    });
    await cache.put(cacheUrl, new Response(bytesCopy, { status: 200, headers: headers }));
    self.postMessage({
      type: 'cache',
      id: id,
      loadSeq: myLoad,
      cacheUrl: cacheUrl,
      sourceKey: sourceKey,
      status: 'saved',
      size: bytesCopy.byteLength
    });
  } catch (cacheErr) {
    self.postMessage({
      type: 'cache',
      id: id,
      loadSeq: myLoad,
      cacheUrl: cacheUrl,
      sourceKey: sourceKey,
      status: 'error',
      error: cacheErr && cacheErr.message ? cacheErr.message : String(cacheErr)
    });
  }
}

async function ensurePdfium() {
  if (pdfium) return pdfium;
  if (!initPromise) {
    initPromise = (async function () {
      var res = await fetch(WASM_URL);
      if (!res.ok) {
        throw new Error('فشل تحميل pdfium.wasm (HTTP ' + res.status + ')');
      }
      var wasmBinary = await res.arrayBuffer();
      var instance = await init({ wasmBinary: wasmBinary });
      instance.PDFiumExt_Init();
      pdfium = instance;
      return pdfium;
    })().catch(function (err) {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

function abortActiveFetch() {
  if (activeFetchCtrl) {
    try { activeFetchCtrl.abort(); } catch (e) {}
    activeFetchCtrl = null;
  }
}

function closeDoc() {
  if (docPtr && pdfium) {
    pdfium.FPDF_CloseDocument(docPtr);
  }
  docPtr = 0;

  if (docBytesPtr && pdfium) {
    pdfium.pdfium.wasmExports.free(docBytesPtr);
  }
  docBytesPtr = 0;

  numPages = 0;
  pageSizes = [];
}

function emitProgress(id, myLoad, stage, loaded, total) {
  self.postMessage({
    type: 'progress',
    id: id,
    loadSeq: myLoad,
    stage: stage,
    loaded: loaded || 0,
    total: total || 0
  });
}

function getResponseTotal(res, expectedTotal) {
  var cr = res.headers.get('content-range');
  if (cr) {
    var m = cr.match(/\/(\d+)\s*$/);
    if (m) return parseInt(m[1], 10) || 0;
  }
  if (!res.headers.get('content-encoding')) {
    var cl = res.headers.get('content-length');
    if (cl) {
      var n = parseInt(cl, 10);
      if (n > 0) return n;
    }
  }
  return expectedTotal > 0 ? expectedTotal : 0;
}

function getPageSize(pageIndex) {
  if (!docPtr) throw new Error('لا يوجد مستند PDF مفتوح.');

  var sizePtr = pdfium.pdfium.wasmExports.malloc(16);
  if (!sizePtr) {
    throw new Error('فشل حجز ذاكرة لقراءة مقاس الصفحة.');
  }

  try {
    var ok = pdfium.FPDF_GetPageSizeByIndex(docPtr, pageIndex, sizePtr, sizePtr + 8);
    if (ok) {
      var w = pdfium.pdfium.getValue(sizePtr, 'double');
      var h = pdfium.pdfium.getValue(sizePtr + 8, 'double');
      if (w > 0 && h > 0) {
        return { width: w, height: h };
      }
    }
  } finally {
    pdfium.pdfium.wasmExports.free(sizePtr);
  }

  var pagePtr = pdfium.FPDF_LoadPage(docPtr, pageIndex);
  if (!pagePtr) return { width: 612, height: 792 };
  try {
    var fw = pdfium.FPDF_GetPageWidth(pagePtr);
    var fh = pdfium.FPDF_GetPageHeight(pagePtr);
    return {
      width: fw > 0 ? fw : 612,
      height: fh > 0 ? fh : 792
    };
  } finally {
    pdfium.FPDF_ClosePage(pagePtr);
  }
}

function renderPageRgba(pageIndex, pixelW, pixelH) {
  var pagePtr = pdfium.FPDF_LoadPage(docPtr, pageIndex);
  if (!pagePtr) {
    throw new Error('تعذّر تحميل الصفحة رقم ' + (pageIndex + 1));
  }

  var bitmap = 0;
  try {
    bitmap = pdfium.FPDFBitmap_Create(pixelW, pixelH, 1);
    if (!bitmap) {
      throw new Error('فشل إنشاء Bitmap للصفحة رقم ' + (pageIndex + 1));
    }

    pdfium.FPDFBitmap_FillRect(bitmap, 0, 0, pixelW, pixelH, 0xFFFFFFFF);
    pdfium.FPDF_RenderPageBitmap(bitmap, pagePtr, 0, 0, pixelW, pixelH, 0, FPDF_ANNOT);
  } catch (err) {
    if (bitmap) pdfium.FPDFBitmap_Destroy(bitmap);
    pdfium.FPDF_ClosePage(pagePtr);
    throw err;
  }

  try {
    var bufPtr = pdfium.FPDFBitmap_GetBuffer(bitmap);
    var stride = pdfium.FPDFBitmap_GetStride(bitmap);
    var rowBytes = pixelW * 4;

    if (!bufPtr || stride < rowBytes) {
      throw new Error('مصفوفة البكسل الناتجة غير صالحة للصفحة رقم ' + (pageIndex + 1));
    }

    var heap = pdfium.pdfium.HEAPU8;
    var rgba = new Uint8ClampedArray(rowBytes * pixelH);

    for (var y = 0; y < pixelH; y++) {
      var srcRow = bufPtr + y * stride;
      var dstRow = y * rowBytes;
      for (var x = 0; x < pixelW; x++) {
        var s = srcRow + x * 4;
        var d = dstRow + x * 4;
        rgba[d] = heap[s + 2];
        rgba[d + 1] = heap[s + 1];
        rgba[d + 2] = heap[s];
        rgba[d + 3] = 255;
      }
    }

    return rgba;
  } finally {
    pdfium.FPDFBitmap_Destroy(bitmap);
    pdfium.FPDF_ClosePage(pagePtr);
  }
}

self.onmessage = async function (e) {
  var msg = e.data || {};
  var id = msg.id;

  try {
    if (msg.type === 'load') {
      var myLoad = ++loadSeq;
      abortActiveFetch();

      if (!pdfium) {
        emitProgress(id, myLoad, 'engine', 0, 0);
        await ensurePdfium();
      }
      if (myLoad !== loadSeq) {
        self.postMessage({ id: id, ok: false, aborted: true, error: 'تم إلغاء التحميل.' });
        return;
      }

      var streamPtr = 0;
      var byteLen = 0;
      var isCacheRead = Boolean(msg.useCacheOnly);
      var responseStatus = 0;
      var readStage = isCacheRead ? 'cache' : 'download';

      try {
        if (msg.buffer) {
          var buf = msg.buffer;
          byteLen = buf.byteLength || 0;
          if (!byteLen) throw new Error('ملف الـ PDF فارغ أو تعذّر قراءته.');

          emitProgress(id, myLoad, 'parse', byteLen, byteLen);
          closeDoc();

          streamPtr = pdfium.pdfium.wasmExports.malloc(byteLen);
          if (!streamPtr) {
            throw new Error('فشل حجز ذاكرة WASM لحجم الملف (' + byteLen + ' بايت).');
          }
          pdfium.pdfium.HEAPU8.set(new Uint8Array(buf), streamPtr);
          buf = null;
        } else if (isCacheRead || msg.url) {
          var ctrl = null;
          var reader = null;
          var fallbackChunks = null;

          try {
            var res = null;
            if (isCacheRead) {
              res = await readCachedResponse(msg.cacheUrl, msg.sourceKey);
              if (!res) {
                self.postMessage({ id: id, ok: false, cacheMiss: true, error: 'الملف غير موجود في الكاش.' });
                return;
              }
            } else {
              ctrl = new AbortController();
              activeFetchCtrl = ctrl;
              res = await fetch(msg.url, { signal: ctrl.signal });
              if (!res.ok) {
                throw new Error('HTTP ' + res.status + ' أثناء جلب ملف الـ PDF.');
              }
              var resCt = (res.headers.get('content-type') || '').toLowerCase();
              if (resCt.indexOf('text/html') !== -1) {
                throw new Error('Google Drive أرجع صفحة HTML بدلاً من ملف PDF.');
              }
            }

            responseStatus = res.status || 200;

            if (myLoad !== loadSeq) {
              self.postMessage({ id: id, ok: false, aborted: true, error: 'تم إلغاء التحميل.' });
              return;
            }

            var total = getResponseTotal(res, msg.expectedTotal || 0);
            if (!res.body || !res.body.getReader) {
              emitProgress(id, myLoad, readStage, 0, total);
              var fullBuf = await res.arrayBuffer();
              if (myLoad !== loadSeq) {
                self.postMessage({ id: id, ok: false, aborted: true, error: 'تم إلغاء التحميل.' });
                return;
              }
              byteLen = fullBuf.byteLength || 0;
              if (!byteLen) {
                if (isCacheRead) {
                  await deleteCachedEntry(msg.cacheUrl);
                  self.postMessage({ id: id, ok: false, cacheMiss: true, error: 'النسخة المحفوظة في الكاش فارغة.' });
                  return;
                }
                throw new Error('ملف الـ PDF فارغ أو تعذّر قراءته.');
              }

              emitProgress(id, myLoad, 'parse', byteLen, byteLen);
              closeDoc();

              streamPtr = pdfium.pdfium.wasmExports.malloc(byteLen);
              if (!streamPtr) {
                throw new Error('فشل حجز ذاكرة WASM لحجم الملف (' + byteLen + ' بايت).');
              }
              pdfium.pdfium.HEAPU8.set(new Uint8Array(fullBuf), streamPtr);
              fullBuf = null;
            } else {
              emitProgress(id, myLoad, readStage, 0, total);
              closeDoc();

              var streamCap = 0;
              if (total > 0 && total <= MAX_STREAM_MALLOC) {
                streamPtr = pdfium.pdfium.wasmExports.malloc(total);
                if (!streamPtr) {
                  throw new Error('فشل حجز ذاكرة WASM لحجم الملف (' + total + ' بايت).');
                }
                streamCap = total;
              } else {
                fallbackChunks = [];
              }

              reader = res.body.getReader();
              var offset = 0;
              var lastEmitTime = performance.now();
              var lastEmitPct = total > 0 ? 0 : -1;

              while (true) {
                var step = await reader.read();
                if (myLoad !== loadSeq) {
                  try { reader.cancel(); } catch (cancelErr) {}
                  self.postMessage({ id: id, ok: false, aborted: true, error: 'تم إلغاء التحميل.' });
                  return;
                }
                if (step.done) break;

                var chunk = step.value;
                if (!chunk || !chunk.byteLength) continue;

                if (!fallbackChunks) {
                  if (offset + chunk.byteLength <= streamCap) {
                    pdfium.pdfium.HEAPU8.set(chunk, streamPtr + offset);
                    offset += chunk.byteLength;
                  } else {
                    fallbackChunks = [];
                    if (offset > 0) {
                      fallbackChunks.push(new Uint8Array(pdfium.pdfium.HEAPU8.subarray(streamPtr, streamPtr + offset)));
                    }
                    pdfium.pdfium.wasmExports.free(streamPtr);
                    streamPtr = 0;
                    streamCap = 0;
                    fallbackChunks.push(chunk);
                    offset += chunk.byteLength;
                  }
                } else {
                  fallbackChunks.push(chunk);
                  offset += chunk.byteLength;
                }

                var now = performance.now();
                var currentTotal = fallbackChunks ? 0 : total;
                if (currentTotal > 0) {
                  var pct = Math.min(100, Math.floor((offset / currentTotal) * 100));
                  if (pct !== lastEmitPct && (now - lastEmitTime >= 60 || pct === 100)) {
                    lastEmitTime = now;
                    lastEmitPct = pct;
                    emitProgress(id, myLoad, readStage, offset, currentTotal);
                  }
                } else if (now - lastEmitTime >= 100) {
                  lastEmitTime = now;
                  emitProgress(id, myLoad, readStage, offset, 0);
                }
              }

              byteLen = offset;
              if (!byteLen) {
                if (isCacheRead) {
                  await deleteCachedEntry(msg.cacheUrl);
                  self.postMessage({ id: id, ok: false, cacheMiss: true, error: 'النسخة المحفوظة في الكاش فارغة.' });
                  return;
                }
                throw new Error('ملف الـ PDF فارغ أو تعذّر قراءته.');
              }

              emitProgress(id, myLoad, readStage, byteLen, fallbackChunks ? 0 : Math.max(total, byteLen));
              emitProgress(id, myLoad, 'parse', byteLen, byteLen);

              if (fallbackChunks) {
                streamPtr = pdfium.pdfium.wasmExports.malloc(byteLen);
                if (!streamPtr) {
                  throw new Error('فشل حجز ذاكرة WASM لحجم الملف (' + byteLen + ' بايت).');
                }
                var writePos = 0;
                for (var i = 0; i < fallbackChunks.length; i++) {
                  pdfium.pdfium.HEAPU8.set(fallbackChunks[i], streamPtr + writePos);
                  writePos += fallbackChunks[i].byteLength;
                }
                fallbackChunks = null;
              }
            }
          } finally {
            if (ctrl && activeFetchCtrl === ctrl) activeFetchCtrl = null;
            fallbackChunks = null;
            reader = null;
          }
        } else {
          throw new Error('لم يتم تمرير رابط أو بيانات لملف الـ PDF.');
        }

        if (myLoad !== loadSeq) {
          self.postMessage({ id: id, ok: false, aborted: true, error: 'تم إلغاء التحميل.' });
          return;
        }

        docBytesPtr = streamPtr;
        streamPtr = 0;

        try {
          docPtr = pdfium.FPDF_LoadMemDocument(docBytesPtr, byteLen, '');
          if (!docPtr) {
            if (isCacheRead) {
              closeDoc();
              await deleteCachedEntry(msg.cacheUrl);
              self.postMessage({ id: id, ok: false, cacheMiss: true, error: 'النسخة المحفوظة في الكاش غير صالحة.' });
              return;
            }
            throw new Error('فشل PDFium في فتح الملف (تأكد أنه PDF سليم وغير محمي بكلمة مرور).');
          }

          numPages = pdfium.FPDF_GetPageCount(docPtr);
          if (numPages <= 0) {
            if (isCacheRead) {
              closeDoc();
              await deleteCachedEntry(msg.cacheUrl);
              self.postMessage({ id: id, ok: false, cacheMiss: true, error: 'النسخة المحفوظة في الكاش بلا صفحات صالحة.' });
              return;
            }
            throw new Error('الملف لا يحتوي على صفحات صالحة.');
          }

          var firstSize = getPageSize(0);
          pageSizes[0] = firstSize;

          var cacheCopy = null;
          var shouldSaveCache =
            !isCacheRead &&
            responseStatus === 200 &&
            Boolean(msg.saveToCache && msg.cacheUrl && msg.sourceKey && hasCacheApi()) &&
            byteLen <= MAX_CACHE_FILE_BYTES;

          if (shouldSaveCache) {
            try {
              cacheCopy = pdfium.pdfium.HEAPU8.slice(docBytesPtr, docBytesPtr + byteLen);
            } catch (copyErr) {
              cacheCopy = null;
            }
          }

          self.postMessage({
            id: id,
            ok: true,
            loadSeq: myLoad,
            numPages: numPages,
            firstSize: firstSize,
            fromCache: isCacheRead
          });

          if (cacheCopy) {
            saveBytesToCache(msg.cacheUrl, msg.sourceKey, cacheCopy, id, myLoad);
            cacheCopy = null;
          }
        } catch (loadErr) {
          closeDoc();
          throw loadErr;
        }
      } finally {
        if (streamPtr && pdfium) {
          pdfium.pdfium.wasmExports.free(streamPtr);
          streamPtr = 0;
        }
      }
      return;
    }

    if (msg.type === 'render') {
      if (msg.loadSeq !== undefined && msg.loadSeq !== loadSeq) {
        self.postMessage({ id: id, ok: false, aborted: true, error: 'طلب قديم.' });
        return;
      }
      if (!docPtr) {
        self.postMessage({ id: id, ok: false, aborted: true, error: 'لا يوجد مستند PDF مفتوح.' });
        return;
      }

      var pageIndex = msg.pageNum - 1;
      if (pageIndex < 0 || pageIndex >= numPages) {
        throw new Error('رقم الصفحة خارج النطاق: ' + msg.pageNum);
      }

      var size = pageSizes[pageIndex];
      if (!size) {
        size = getPageSize(pageIndex);
        pageSizes[pageIndex] = size;
      }

      var scale = typeof msg.scale === 'number' && msg.scale > 0 ? msg.scale : 1;
      var dpr = typeof msg.dpr === 'number' && msg.dpr > 0 ? msg.dpr : 1;
      var cssW = Math.max(120, Math.round(size.width * scale));
      var cssH = Math.max(120, Math.round(size.height * scale));
      var pixelW = Math.max(1, Math.round(cssW * dpr));
      var pixelH = Math.max(1, Math.round(cssH * dpr));

      var totalPixels = pixelW * pixelH;
      if (totalPixels > MAX_RENDER_PIXELS) {
        var factor = Math.sqrt(MAX_RENDER_PIXELS / totalPixels);
        pixelW = Math.max(1, Math.floor(pixelW * factor));
        pixelH = Math.max(1, Math.floor(pixelH * factor));
      }

      var rgba = renderPageRgba(pageIndex, pixelW, pixelH);

      if (typeof createImageBitmap === 'function') {
        var imgData = new ImageData(rgba, pixelW, pixelH);
        var bitmap = await createImageBitmap(imgData);
        self.postMessage({
          id: id,
          ok: true,
          pageNum: msg.pageNum,
          size: size,
          bitmap: bitmap
        }, [bitmap]);
      } else {
        self.postMessage({
          id: id,
          ok: true,
          pageNum: msg.pageNum,
          size: size,
          width: pixelW,
          height: pixelH,
          rgba: rgba.buffer
        }, [rgba.buffer]);
      }
      return;
    }

    if (msg.type === 'close') {
      loadSeq++;
      abortActiveFetch();
      closeDoc();
      self.postMessage({ id: id, ok: true });
      return;
    }

    throw new Error('أمر غير معروف: ' + msg.type);
  } catch (err) {
    var aborted = Boolean(err && err.name === 'AbortError');
    self.postMessage({
      id: id,
      ok: false,
      aborted: aborted,
      error: err && err.message ? err.message : String(err)
    });
  }
};
`;
