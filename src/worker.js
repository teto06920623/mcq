import html, { summaryHtml } from './html.js';
import css from './style.js';
import notifyCss from './notify-style.js';
import loaderCss from './loader-style.js';
import summaryCss from './summary-style.js';
import summaryHubCss from './summary-hub-style.js';

import sharedUtilsJs from './client/shared/utils.js';
import sharedStorageJs from './client/shared/storage.js';
import sharedNotifyJs from './client/shared/notify.js';
import sharedLoaderJs from './client/shared/loader.js';

import quizParserJs from './client/quiz/parser.js';
import quizApiJs from './client/quiz/api.js';
import quizRenderJs from './client/quiz/render.js';
import quizMainJs from './client/quiz/main.js';

import summaryDbJs from './client/summary/db.js';
import summaryInkJs from './client/summary/ink-engine.js';
import summaryPdfJs from './client/summary/pdf-viewer.js';
import summaryWasmWorkerJs from './client/summary/wasm-pdf.worker.js';
import summaryMainJs from './client/summary/main.js';
import summaryToolbarJs from './client/summary/toolbar-manager.js';

import communication from './questions/communication.js';
import datastructures from './questions/datastructures.js';
// الملفات التالية حجمها 0 بايت حالياً؛ فعّل الاستيراد بعد وضع export default [...]; داخل كل ملف
// import logicdesign from './questions/logicdesign.js';
// import operatingsystems from './questions/operatingsystems.js';
import probabilityandstatistics from './questions/probabilityandstatistics.js';
import advancedcalculus from './questions/advancedcalculus.js';
import computersystems from './questions/computersystems.js';

const SUBJECTS = [
  {
    id: 'computersystems',
    code: 'CS 101',
    title: 'Introduction to Computer Systems',
    subtitle: 'مقدمة في نظم الحاسب',
    summaryUrl: '',  // رابط Google Drive للملخص
    lecturesUrl: '', // رابط Google Drive للمحاضرات
    questions: Array.isArray(computersystems) ? computersystems : [],
  },
  {
    id: 'probabilityandstatistics',
    code: 'STAT',
    title: 'Probability and Statistics',
    subtitle: 'الاحتمالات والإحصاء',
    summaryUrl: '',  // رابط Google Drive للملخص
    lecturesUrl: '', // رابط Google Drive للمحاضرات
    questions: Array.isArray(probabilityandstatistics) ? probabilityandstatistics : []
  },
  {
    id: 'os',
    code: 'OS',
    title: 'Operating Systems',
    subtitle: 'أنظمة التشغيل',
    summaryUrl: '',  // رابط Google Drive للملخص
    lecturesUrl: '', // رابط Google Drive للمحاضرات
    questions: [],   // لاحقاً: Array.isArray(operatingsystems) ? operatingsystems : []
  },
  {
    id: 'logicdesign',
    code: 'LOGIC',
    title: 'Logic Design',
    subtitle: 'تصميم المنطق الرقمي',
    summaryUrl: '',  // رابط Google Drive للملخص
    lecturesUrl: '', // رابط Google Drive للمحاضرات
    questions: [],   // لاحقاً: Array.isArray(logicdesign) ? logicdesign : []
  },
  {
    id: 'datastructures',
    code: 'CS 201',
    title: 'Data Structures & Algorithms',
    subtitle: 'هياكل البيانات والخوارزميات',
    summaryUrl: '',  // رابط Google Drive للملخص
    lecturesUrl: 'https://drive.google.com/file/d/1uRA3DM2FDG58KfIwbxvTAnXhBlUlcGFH/view?usp=drive_link', // رابط Google Drive للمحاضرات
    questions: Array.isArray(datastructures) ? datastructures : [],
  },
  {
    id: 'calculus',
    code: 'MATH',
    title: 'Advanced Calculus',
    subtitle: 'التفاضل والتكامل المتقدم',
    summaryUrl: 'https://drive.google.com/file/d/1_f7koQe4YNmDMK51HXgXcvv8r69lW75n/view?usp=drive_link',  // رابط Google Drive لملف الملخص المجمّع
    lecturesUrl: 'https://drive.google.com/file/d/1ggB1fjXHqG4t5rnAnQYjjW2_w6Nbv6G6/view?usp=sharing', // رابط Google Drive لملف المحاضرات
    questions: Array.isArray(advancedcalculus) ? advancedcalculus : [],
  },
  {
    id: 'communication',
    code: 'COMM',
    title: 'Communication & Presentation Skills',
    subtitle: 'مهارات التواصل والعرض التقديمي',
    summaryUrl: '',  // رابط Google Drive للملخص
    lecturesUrl: '', // رابط Google Drive للمحاضرات
    questions: Array.isArray(communication) ? communication : [],
  },
];

const SUBJECT_MAP = new Map(SUBJECTS.map((s) => [s.id, s]));

const ASSETS = {
  '/style.css': { body: css, type: 'text/css;charset=UTF-8' },
  '/notify.css': { body: notifyCss, type: 'text/css;charset=UTF-8' },
  '/loader.css': { body: loaderCss, type: 'text/css;charset=UTF-8' },
  '/summary.css': { body: summaryCss, type: 'text/css;charset=UTF-8' },
  '/summary-hub.css': { body: summaryHubCss, type: 'text/css;charset=UTF-8' },
  '/js/shared/utils.js': { body: sharedUtilsJs, type: 'text/javascript;charset=UTF-8' },
  '/js/shared/storage.js': { body: sharedStorageJs, type: 'text/javascript;charset=UTF-8' },
  '/js/shared/notify.js': { body: sharedNotifyJs, type: 'text/javascript;charset=UTF-8' },
  '/js/shared/loader.js': { body: sharedLoaderJs, type: 'text/javascript;charset=UTF-8' },
  '/js/quiz/parser.js': { body: quizParserJs, type: 'text/javascript;charset=UTF-8' },
  '/js/quiz/api.js': { body: quizApiJs, type: 'text/javascript;charset=UTF-8' },
  '/js/quiz/render.js': { body: quizRenderJs, type: 'text/javascript;charset=UTF-8' },
  '/js/quiz/main.js': { body: quizMainJs, type: 'text/javascript;charset=UTF-8' },
  '/js/summary/db.js': { body: summaryDbJs, type: 'text/javascript;charset=UTF-8' },
  '/js/summary/ink-engine.js': { body: summaryInkJs, type: 'text/javascript;charset=UTF-8' },
  '/js/summary/pdf-viewer.js': { body: summaryPdfJs, type: 'text/javascript;charset=UTF-8' },
  '/js/summary/wasm-pdf.worker.js': { body: summaryWasmWorkerJs, type: 'text/javascript;charset=UTF-8' },
  '/js/summary/main.js': { body: summaryMainJs, type: 'text/javascript;charset=UTF-8' },
  '/js/summary/toolbar-manager.js': { body: summaryToolbarJs, type: 'text/javascript;charset=UTF-8' },
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json;charset=UTF-8',
      'cache-control': 'no-store',
    },
  });
}

function resolveMaterialSource(rawValue) {
  const trimmed = String(rawValue || '').trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) {
    return {
      isDrive: true,
      driveId: trimmed,
      cacheKey: `drive:${trimmed}`,
      viewUrl: `https://drive.google.com/file/d/${trimmed}/view`,
      downloadUrl: `https://drive.usercontent.google.com/download?id=${trimmed}&export=download&confirm=t`,
    };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { invalid: true, raw: trimmed };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { invalid: true, raw: trimmed };
  }

  const host = parsed.hostname.toLowerCase();
  const isGoogleDrive =
    host === 'drive.google.com' ||
    host === 'docs.google.com' ||
    host === 'drive.usercontent.google.com';

  if (isGoogleDrive) {
    const fileMatch = parsed.pathname.match(/\/(?:file\/)?d\/([a-zA-Z0-9_-]+)/);
    const id = (fileMatch && fileMatch[1]) || parsed.searchParams.get('id');
    if (id) {
      return {
        isDrive: true,
        driveId: id,
        cacheKey: `drive:${id}`,
        viewUrl: `https://drive.google.com/file/d/${id}/view`,
        downloadUrl: `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`,
      };
    }
  }

  return {
    isDrive: false,
    cacheKey: `url:${trimmed}`,
    viewUrl: trimmed,
    downloadUrl: trimmed,
  };
}

function serializeSubject(s) {
  const summarySrc = resolveMaterialSource(s.summaryUrl);
  const lecturesSrc = resolveMaterialSource(s.lecturesUrl);
  const hasSummary = Boolean(summarySrc && !summarySrc.invalid);
  const hasLectures = Boolean(lecturesSrc && !lecturesSrc.invalid);

  return {
    id: s.id,
    code: s.code,
    title: s.title,
    subtitle: s.subtitle,
    count: s.questions.length,
    hasSummary,
    hasLectures,
    summaryViewUrl: hasSummary ? summarySrc.viewUrl : null,
    lecturesViewUrl: hasLectures ? lecturesSrc.viewUrl : null,
    summaryCacheKey: hasSummary ? summarySrc.cacheKey : null,
    lecturesCacheKey: hasLectures ? lecturesSrc.cacheKey : null,
  };
}

async function handlePdfProxy(request, subjectId, kind, url) {
  const subject = SUBJECT_MAP.get(subjectId);
  if (!subject) {
    return jsonResponse({ error: 'SUBJECT_NOT_FOUND', message: 'المادة غير موجودة.' }, 404);
  }
  if (kind !== 'summary' && kind !== 'lectures') {
    return jsonResponse({ error: 'INVALID_KIND', message: 'نوع الملف غير صالح.' }, 400);
  }

  const rawUrl = kind === 'summary' ? subject.summaryUrl : subject.lecturesUrl;
  const source = resolveMaterialSource(rawUrl);
  if (!source) {
    return jsonResponse(
      {
        error: 'MATERIAL_MISSING',
        message: kind === 'summary'
          ? 'جارٍ إضافة الملخص لهذه المادة.'
          : 'جارٍ إضافة المحاضرات لهذه المادة.',
      },
      404
    );
  }
  if (source.invalid) {
    return jsonResponse(
      { error: 'INVALID_URL', message: 'رابط الملف المضاف في worker.js غير صالح.' },
      400
    );
  }

  const upstreamHeaders = new Headers();
  upstreamHeaders.set('accept-encoding', 'identity');
  const rangeHeader = request.headers.get('range');
  if (rangeHeader) {
    upstreamHeaders.set('range', rangeHeader);
  }

  let upstream;
  try {
    upstream = await fetch(source.downloadUrl, {
      method: request.method === 'HEAD' ? 'HEAD' : 'GET',
      headers: upstreamHeaders,
      redirect: 'follow',
    });
  } catch {
    return jsonResponse(
      {
        error: 'UPSTREAM_FETCH_FAILED',
        message: 'تعذّر الاتصال برابط Google Drive حالياً.',
        driveUrl: source.viewUrl,
      },
      502
    );
  }

  const ct = (upstream.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('text/html')) {
    return jsonResponse(
      {
        error: 'DRIVE_HTML_RESPONSE',
        message: 'Google Drive أرجع صفحة HTML بدل ملف PDF (تأكد أن المشاركة مضبوطة على Anyone with the link، أو أن حجم الملف لم يطلق صفحة التحذير).',
        driveUrl: source.viewUrl,
      },
      502
    );
  }

  if (!upstream.ok && upstream.status !== 206) {
    return jsonResponse(
      {
        error: 'UPSTREAM_HTTP_ERROR',
        message: `تعذّر جلب الملف من المصدر (HTTP ${upstream.status}).`,
        driveUrl: source.viewUrl,
      },
      upstream.status === 404 ? 404 : 502
    );
  }

  const headers = new Headers();
  headers.set('content-type', 'application/pdf');
  headers.set('content-disposition', 'inline');
  headers.set('x-pdf-cache-key', encodeURIComponent(source.cacheKey));

  const versionParam = url && url.searchParams.get('v');
  if (versionParam && versionParam === source.cacheKey) {
    headers.set('cache-control', 'public, max-age=31536000, immutable');
  } else {
    headers.set('cache-control', 'public, max-age=300');
  }

  const acceptRanges = upstream.headers.get('accept-ranges');
  if (acceptRanges) headers.set('accept-ranges', acceptRanges);

  const contentRange = upstream.headers.get('content-range');
  if (contentRange) headers.set('content-range', contentRange);

  const hasEncoding = Boolean(upstream.headers.get('content-encoding'));
  const contentLength = upstream.headers.get('content-length');
  if (!hasEncoding && contentLength) {
    headers.set('content-length', contentLength);
  }

  return new Response(request.method === 'HEAD' ? null : upstream.body, {
    status: upstream.status,
    headers,
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (path === '/favicon.ico') {
      return new Response(null, { status: 204 });
    }

    const asset = ASSETS[path];
    if (asset) {
      return new Response(asset.body, {
        headers: {
          'content-type': asset.type,
          'cache-control': 'no-cache',
        },
      });
    }

    if (path === '/api/subjects') {
      return jsonResponse(SUBJECTS.map(serializeSubject));
    }

    if (path.startsWith('/api/questions/')) {
      const subjectId = decodeURIComponent(path.slice('/api/questions/'.length));
      const subject = SUBJECT_MAP.get(subjectId);
      if (!subject) return jsonResponse({ error: 'Subject not found' }, 404);
      return jsonResponse({
        subject: serializeSubject(subject),
        questions: subject.questions,
      });
    }

    if (path.startsWith('/api/pdf/')) {
      const parts = path.slice('/api/pdf/'.length).split('/');
      if (parts.length !== 2) {
        return jsonResponse({ error: 'Invalid PDF path' }, 400);
      }
      return handlePdfProxy(
        request,
        decodeURIComponent(parts[0]),
        decodeURIComponent(parts[1]),
        url
      );
    }

    if (path.startsWith('/api/')) {
      return jsonResponse({ error: 'Not found' }, 404);
    }

    if (path === '/summary') {
      return new Response(summaryHtml, {
        headers: { 'content-type': 'text/html;charset=UTF-8' },
      });
    }

    if (path === '/' || path === '/index.html') {
      return new Response(html, {
        headers: { 'content-type': 'text/html;charset=UTF-8' },
      });
    }

    return new Response('Not Found', {
      status: 404,
      headers: { 'content-type': 'text/plain;charset=UTF-8' },
    });
  },
};
