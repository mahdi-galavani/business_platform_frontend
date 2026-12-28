function resolveProxyTarget(raw) {
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (!value) return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

const target = resolveProxyTarget(process.env.API_PROXY_TARGET);

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

export default {
  '/api': {
    target: target || 'http://127.0.0.1:1',
    changeOrigin: true,
    bypass(req, res) {
      if (target || !res) {
        return undefined;
      }

      const url = new URL(req.url || '/', 'http://localhost');
      const path = url.pathname;

      if (req.method === 'GET') {
        const pagesMatch = path.match(/^\/api\/v1\/public\/([^/]+)\/pages\/?$/);
        if (pagesMatch) {
          sendJson(res, 200, []);
          return req.url || '/';
        }

        const siteMatch = path.match(/^\/api\/v1\/public\/([^/]+)\/?$/);
        if (siteMatch) {
          const slug = decodeURIComponent(siteMatch[1]);
          sendJson(res, 200, {
            displayName: 'فندق',
            publicSlug: slug
          });
          return req.url || '/';
        }

        const pageMatch = path.match(/^\/api\/v1\/public\/([^/]+)\/pages\/([^/]+)\/?$/);
        if (pageMatch) {
          sendJson(res, 404, { detail: 'صفحه مورد نظر در این محیط یافت نشد.' });
          return req.url || '/';
        }
      }

      sendJson(res, 503, {
        detail: 'سرویس بک‌اند در این محیط پیش‌نمایش متصل نیست.'
      });
      return req.url || '/';
    }
  }
};
