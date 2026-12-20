import html, { summaryHtml } from './html.js';
import css from './style.js';
import summaryCss from './summary-style.js';

import sharedUtilsJs from './client/shared/utils.js';
import sharedStorageJs from './client/shared/storage.js';

import quizParserJs from './client/quiz/parser.js';
import quizApiJs from './client/quiz/api.js';
import quizRenderJs from './client/quiz/render.js';
import quizMainJs from './client/quiz/main.js';

import summaryDbJs from './client/summary/db.js';
import summaryInkJs from './client/summary/ink-engine.js';
import summaryPdfJs from './client/summary/pdf-viewer.js';
import summaryMainJs from './client/summary/main.js';
import summaryToolbarJs from './client/summary/toolbar-manager.js';

import communication from './questions/communication.js';
import datastructures from './questions/datastructures.js';

const SUBJECTS = [
  {
    id: 'communication',
    code: 'COMM',
    title: 'Communication & Presentation Skills',
    subtitle: 'مهارات التواصل والعرض التقديمي',
    questions: Array.isArray(communication) ? communication : [],
  },
  {
    id: 'datastructures',
    code: 'CS 201',
    title: 'Data Structures & Algorithms',
    subtitle: 'هياكل البيانات والخوارزميات',
    questions: Array.isArray(datastructures) ? datastructures : [],
  },
];

// لإضافة ملخص جديد: أضف عنصراً هنا وارفع ملف الـ PDF على R2 بنفس الاسم
const SUMMARIES = [
  {
    id: 'advanced-calculus',
    code: 'MATH',
    title: 'ملخص مادة Advanced Calculus',
    subtitle: 'الملخص + السكاشن 1 إلى 11',
    r2Key: 'advanced-calculus.pdf',
  },
];

const SUBJECT_MAP = new Map(SUBJECTS.map((s) => [s.id, s]));
const SUMMARY_MAP = new Map(SUMMARIES.map((s) => [s.id, s]));

const ASSETS = {
  '/style.css': { body: css, type: 'text/css;charset=UTF-8' },
  '/summary.css': { body: summaryCss, type: 'text/css;charset=UTF-8' },
  '/js/shared/utils.js': { body: sharedUtilsJs, type: 'text/javascript;charset=UTF-8' },
  '/js/shared/storage.js': { body: sharedStorageJs, type: 'text/javascript;charset=UTF-8' },
  '/js/quiz/parser.js': { body: quizParserJs, type: 'text/javascript;charset=UTF-8' },
  '/js/quiz/api.js': { body: quizApiJs, type: 'text/javascript;charset=UTF-8' },
  '/js/quiz/render.js': { body: quizRenderJs, type: 'text/javascript;charset=UTF-8' },
  '/js/quiz/main.js': { body: quizMainJs, type: 'text/javascript;charset=UTF-8' },
  '/js/summary/db.js': { body: summaryDbJs, type: 'text/javascript;charset=UTF-8' },
  '/js/summary/ink-engine.js': { body: summaryInkJs, type: 'text/javascript;charset=UTF-8' },
  '/js/summary/pdf-viewer.js': { body: summaryPdfJs, type: 'text/javascript;charset=UTF-8' },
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

async function handlePdfRequest(request, env, summaryId) {
  const entry = SUMMARY_MAP.get(summaryId);
  if (!entry) return jsonResponse({ error: 'Summary not found' }, 404);
  if (!env || !env.PDF_BUCKET) {
    return jsonResponse({ error: 'R2 binding PDF_BUCKET is not configured' }, 503);
  }

  if (request.method === 'HEAD') {
    const head = await env.PDF_BUCKET.head(entry.r2Key);
    if (!head) return jsonResponse({ error: 'PDF object not found in R2' }, 404);
    const headers = new Headers();
    head.writeHttpMetadata(headers);
    headers.set('content-type', 'application/pdf');
    headers.set('content-length', String(head.size));
    headers.set('accept-ranges', 'bytes');
    headers.set('etag', head.httpEtag);
    return new Response(null, { status: 200, headers });
  }

  const rangeHeader = request.headers.get('range');
  const object = rangeHeader
    ? await env.PDF_BUCKET.get(entry.r2Key, { range: request.headers })
    : await env.PDF_BUCKET.get(entry.r2Key);

  if (!object) return jsonResponse({ error: 'PDF object not found in R2' }, 404);

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('content-type', 'application/pdf');
  headers.set('accept-ranges', 'bytes');
  headers.set('etag', object.httpEtag);
  headers.set('cache-control', 'public, max-age=3600');

  if (rangeHeader && object.range) {
    let start = 0;
    let end = object.size - 1;
    if ('suffix' in object.range) {
      start = Math.max(0, object.size - object.range.suffix);
    } else {
      start = object.range.offset || 0;
      end = Math.min(object.size - 1, start + (object.range.length || object.size) - 1);
    }
    headers.set('content-range', `bytes ${start}-${end}/${object.size}`);
    headers.set('content-length', String(end - start + 1));
    return new Response(object.body, { status: 206, headers });
  }

  headers.set('content-length', String(object.size));
  return new Response(object.body, { status: 200, headers });
}

export default {
  async fetch(request, env) {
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
      const list = SUBJECTS.map(({ id, code, title, subtitle, questions }) => ({
        id,
        code,
        title,
        subtitle,
        count: questions.length,
      }));
      return jsonResponse(list);
    }

    if (path.startsWith('/api/questions/')) {
      const subjectId = decodeURIComponent(path.slice('/api/questions/'.length));
      const subject = SUBJECT_MAP.get(subjectId);
      if (!subject) return jsonResponse({ error: 'Subject not found' }, 404);
      return jsonResponse({
        subject: {
          id: subject.id,
          code: subject.code,
          title: subject.title,
          subtitle: subject.subtitle,
          count: subject.questions.length,
        },
        questions: subject.questions,
      });
    }

    if (path === '/api/summaries') {
      const hasR2 = Boolean(env && env.PDF_BUCKET);
      const list = SUMMARIES.map(({ id, code, title, subtitle }) => ({
        id,
        code,
        title,
        subtitle,
        hasRemote: hasR2,
        pdfUrl: hasR2 ? `/api/pdf/${encodeURIComponent(id)}` : null,
      }));
      return jsonResponse(list);
    }

    if (path.startsWith('/api/pdf/')) {
      const summaryId = decodeURIComponent(path.slice('/api/pdf/'.length));
      return handlePdfRequest(request, env, summaryId);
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
