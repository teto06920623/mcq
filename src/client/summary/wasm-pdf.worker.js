export default String.raw`
import { init } from '/wasm/index.browser.js';

var WASM_URL = '/wasm/pdfium.wasm';
var FPDF_ANNOT = 0x01;
var MAX_RENDER_PIXELS = 16000000;

var pdfium = null;
var initPromise = null;
var docPtr = 0;
var docBytesPtr = 0;
var numPages = 0;
var pageSizes = [];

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
      await ensurePdfium();
      closeDoc();

      var buffer = msg.buffer;
      if (!buffer && msg.url) {
        var res = await fetch(msg.url);
        if (!res.ok) {
          throw new Error('HTTP ' + res.status + ' أثناء جلب ملف الـ PDF.');
        }
        buffer = await res.arrayBuffer();
      }
      if (!buffer || !buffer.byteLength) {
        throw new Error('ملف الـ PDF فارغ أو تعذّر قراءته.');
      }

      var bytes = new Uint8Array(buffer);
      var memPtr = pdfium.pdfium.wasmExports.malloc(bytes.byteLength);
      if (!memPtr) {
        throw new Error('فشل حجز ذاكرة WASM لحجم الملف (' + bytes.byteLength + ' بايت).');
      }

      pdfium.pdfium.HEAPU8.set(bytes, memPtr);
      docBytesPtr = memPtr;

      docPtr = pdfium.FPDF_LoadMemDocument(memPtr, bytes.byteLength, '');
      if (!docPtr) {
        closeDoc();
        throw new Error('فشل PDFium في فتح الملف (تأكد أنه PDF سليم وغير محمي بكلمة مرور).');
      }

      numPages = pdfium.FPDF_GetPageCount(docPtr);
      if (numPages <= 0) {
        closeDoc();
        throw new Error('الملف لا يحتوي على صفحات صالحة.');
      }

      var firstSize = getPageSize(0);
      pageSizes[0] = firstSize;

      self.postMessage({
        id: id,
        ok: true,
        numPages: numPages,
        firstSize: firstSize
      });
      return;
    }

    if (msg.type === 'render') {
      if (!docPtr) throw new Error('لا يوجد مستند PDF مفتوح.');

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
      closeDoc();
      self.postMessage({ id: id, ok: true });
      return;
    }

    throw new Error('أمر غير معروف: ' + msg.type);
  } catch (err) {
    self.postMessage({
      id: id,
      ok: false,
      error: err && err.message ? err.message : String(err)
    });
  }
};
`;
