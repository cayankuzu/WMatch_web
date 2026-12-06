const WEB_SHARE_BASE = 'https://cayankuzu.github.io/WMatch_web/share/';
const DEFAULT_OG_IMAGE = 'https://cayankuzu.github.io/WMatch_web/assets/wmatch/icons/wmatch-app-icon.png';
const SAFE_POSTER_RE = /^\/[A-Za-z0-9_-]+\.(?:jpg|jpeg|png|webp)$/;
const SAFE_HANDLE_RE = /^[A-Za-z0-9._-]{1,40}$/;
const CRAWLER_UA_RE = /whatsapp|facebookexternalhit|facebot|instagram|twitterbot|telegrambot|discordbot|slackbot|linkedinbot|applebot|googlebot|embedly|skypeuripreview|vkshare|pinterest|crawler|bot\b|preview/i;

function esc(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function clamp(value: string | null, max: number): string {
  return (value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function sanitizePoster(path: string | null): string | null {
  const trimmed = (path ?? '').trim();
  return SAFE_POSTER_RE.test(trimmed) ? trimmed : null;
}

function sanitizeHandle(value: string | null): string | null {
  const trimmed = (value ?? '').trim().replace(/^@+/, '');
  return SAFE_HANDLE_RE.test(trimmed) ? trimmed : null;
}

Deno.serve((req) => {
  const url = new URL(req.url);
  const params = url.searchParams;
  const type = params.get('type') ?? '';
  const ua = req.headers.get('user-agent') ?? '';

  // Build sanitized web target URL for human clicks and canonical og:url
  const cleanParams = new URLSearchParams();
  let ogTitle = 'WMatch | Film ve Dizi Zevkine Göre Eşleş';
  let ogDescription = 'Ortak film ve dizi zevkine göre eşleşen 18+ sosyal keşif uygulaması.';
  let ogImage = DEFAULT_OG_IMAGE;
  let imageWidth = '512';
  let imageHeight = '512';

  if (type === 'media') {
    const id = clamp(params.get('id'), 12);
    const mt = params.get('mt') === 'tv' ? 'tv' : 'movie';
    const title = clamp(params.get('t'), 80) || 'Seçili içerik';
    const year = /^\d{4}$/.test(clamp(params.get('y'), 4)) ? clamp(params.get('y'), 4) : '';
    const poster = sanitizePoster(params.get('p'));
    const backdrop = sanitizePoster(params.get('b'));
    cleanParams.set('type', 'media');
    if (/^\d{1,9}$/.test(id)) cleanParams.set('id', id);
    cleanParams.set('mt', mt);
    cleanParams.set('t', title);
    if (year) cleanParams.set('y', year);
    if (poster) cleanParams.set('p', poster);
    if (backdrop) cleanParams.set('b', backdrop);
    if (backdrop) {
      ogImage = `https://image.tmdb.org/t/p/w1280${backdrop}`;
      imageWidth = '1280';
      imageHeight = '720';
    } else if (poster) {
      ogImage = `https://image.tmdb.org/t/p/w780${poster}`;
      imageWidth = '780';
      imageHeight = '1170';
    }
    ogTitle = year ? `${title} (${year}) · WMatch` : `${title} · WMatch`;
    ogDescription = mt === 'tv'
      ? `WMatch'te paylaşılan dizi: ${title}. Aynı zevki paylaşanlarla eşleşmek için dokun.`
      : `WMatch'te paylaşılan film: ${title}. Aynı zevki paylaşanlarla eşleşmek için dokun.`;
  } else if (type === 'profile') {
    const username = sanitizeHandle(params.get('u'));
    const backdrop = sanitizePoster(params.get('b'));
    const poster = sanitizePoster(params.get('p'));
    if (username) {
      cleanParams.set('type', 'profile');
      cleanParams.set('u', username);
      if (backdrop) {
        cleanParams.set('b', backdrop);
        ogImage = `https://image.tmdb.org/t/p/w1280${backdrop}`;
        imageWidth = '1280';
        imageHeight = '720';
      } else if (poster) {
        cleanParams.set('p', poster);
        ogImage = `https://image.tmdb.org/t/p/w780${poster}`;
        imageWidth = '780';
        imageHeight = '1170';
      }
      ogTitle = `@${username} · WMatch Profili`;
      ogDescription = `@${username} ile film ve dizi uyumunu gör, ortak zevklerden sohbete başla.`;
    }
  } else if (type === 'match') {
    const a = sanitizeHandle(params.get('a')) ?? 'sen';
    const b = sanitizeHandle(params.get('b')) ?? 'eslesme';
    const score = Math.max(0, Math.min(100, Number.parseInt(params.get('s') ?? '0', 10) || 0));
    const count = Math.max(0, Number.parseInt(params.get('c') ?? '0', 10) || 0);
    const genre = clamp(params.get('g'), 32);
    const poster = sanitizePoster(params.get('p'));
    const backdrop = sanitizePoster(params.get('bd'));
    cleanParams.set('type', 'match');
    cleanParams.set('a', a);
    cleanParams.set('b', b);
    cleanParams.set('s', String(score));
    cleanParams.set('c', String(count));
    if (genre) cleanParams.set('g', genre);
    if (poster) cleanParams.set('p', poster);
    if (backdrop) cleanParams.set('bd', backdrop);
    if (backdrop) {
      ogImage = `https://image.tmdb.org/t/p/w1280${backdrop}`;
      imageWidth = '1280';
      imageHeight = '720';
    } else if (poster) {
      ogImage = `https://image.tmdb.org/t/p/w780${poster}`;
      imageWidth = '780';
      imageHeight = '1170';
    }
    ogTitle = `@${a} × @${b} · %${score} Sinema Uyumu | WMatch`;
    ogDescription = genre
      ? `${count} ortak yapım · En güçlü ortak tür: ${genre}. Kendi Letterboxd uyumunu WMatch'te keşfet!`
      : `${count} ortak yapım! Kendi Letterboxd sinema uyumunu WMatch'te keşfet.`;
  } else if (type === 'dna') {
    const u = sanitizeHandle(params.get('u'));
    const avg = clamp(params.get('avg'), 6);
    const genre = clamp(params.get('g'), 32);
    const poster = sanitizePoster(params.get('p'));
    const backdrop = sanitizePoster(params.get('b'));
    if (u) {
      cleanParams.set('type', 'dna');
      cleanParams.set('u', u);
      if (avg) cleanParams.set('avg', avg);
      if (genre) cleanParams.set('g', genre);
      if (poster) cleanParams.set('p', poster);
      if (backdrop) cleanParams.set('b', backdrop);
      if (backdrop) {
        ogImage = `https://image.tmdb.org/t/p/w1280${backdrop}`;
        imageWidth = '1280';
        imageHeight = '720';
      } else if (poster) {
        ogImage = `https://image.tmdb.org/t/p/w780${poster}`;
        imageWidth = '780';
        imageHeight = '1170';
      }
      ogTitle = `@${u} · Sinema DNA Kartı | WMatch`;
      ogDescription = [avg ? `Ortalama ★ ${avg}` : null, genre ? `Favori tür: ${genre}` : null, "WMatch'te film uyumumuzu ölç!"]
        .filter(Boolean)
        .join(' · ');
    }
  }

  const targetUrl = cleanParams.toString() ? `${WEB_SHARE_BASE}?${cleanParams.toString()}` : WEB_SHARE_BASE;

  // Human browsers get an immediate 302 redirect to the interactive WMatch_web preview page.
  if (ua && !CRAWLER_UA_RE.test(ua)) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: targetUrl,
        'Cache-Control': 'public, max-age=300',
      },
    });
  }

  const html = `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <title>${esc(ogTitle)}</title>
  <meta name="description" content="${esc(ogDescription)}" />
  <meta property="og:site_name" content="WMatch" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="tr_TR" />
  <meta property="og:url" content="${esc(req.url)}" />
  <meta property="og:title" content="${esc(ogTitle)}" />
  <meta property="og:description" content="${esc(ogDescription)}" />
  <meta property="og:image" content="${esc(ogImage)}" />
  <meta property="og:image:secure_url" content="${esc(ogImage)}" />
  <meta property="og:image:width" content="${imageWidth}" />
  <meta property="og:image:height" content="${imageHeight}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(ogTitle)}" />
  <meta name="twitter:description" content="${esc(ogDescription)}" />
  <meta name="twitter:image" content="${esc(ogImage)}" />
  <meta http-equiv="refresh" content="0;url=${esc(targetUrl)}" />
</head>
<body>
  <p><a href="${esc(targetUrl)}">${esc(ogTitle)}</a></p>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
});
