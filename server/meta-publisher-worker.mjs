/**
 * Monarch Astoria — Meta publisher (Cloudflare Worker starter)
 *
 * Direct Meta connection for the owner backend Social Media tab.
 * The admin scheduler POSTs scheduled posts to this Worker's /meta/publish endpoint.
 *
 * Secrets / vars (set with `wrangler secret put` — never put these in the website or localStorage):
 *   META_APP_ID, META_APP_SECRET, META_REDIRECT_URI
 *   PAGE_ID, PAGE_ACCESS_TOKEN (long-lived Page token obtained after OAuth)
 *   IG_USER_ID (Instagram Business account linked to the Page)
 *   ADMIN_ORIGIN (e.g. https://toodooacademy.github.io)
 *   POSTS (KV namespace) for scheduled posts and OAuth state
 *
 * Required Meta permissions: pages_manage_posts, pages_read_engagement, instagram_basic, instagram_content_publish
 * Publishing access requires Meta App Review for a live app.
 */
const GRAPH = 'https://graph.facebook.com/v21.0';

function cors(env) {
  return {
    'Access-Control-Allow-Origin': env.ADMIN_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}
const json = (data, env, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...cors(env) } });

async function graph(path, params, method = 'POST') {
  const body = new URLSearchParams(params);
  const res = method === 'GET'
    ? await fetch(GRAPH + path + '?' + body.toString())
    : await fetch(GRAPH + path, { method, body });
  const data = await res.json();
  if (!res.ok) throw new Error((data.error && data.error.message) || 'Graph API error');
  return data;
}

// 1) Start OAuth: redirect the owner to Meta's login dialog.
function oauthStart(env) {
  const u = new URL('https://www.facebook.com/v21.0/dialog/oauth');
  u.searchParams.set('client_id', env.META_APP_ID);
  u.searchParams.set('redirect_uri', env.META_REDIRECT_URI);
  u.searchParams.set('scope', 'pages_manage_posts,pages_read_engagement,instagram_basic,instagram_content_publish,pages_show_list');
  u.searchParams.set('response_type', 'code');
  return Response.redirect(u.toString(), 302);
}

// 2) OAuth callback: exchange code -> user token -> long-lived token -> Page token.
async function oauthCallback(req, env) {
  const code = new URL(req.url).searchParams.get('code');
  if (!code) return json({ error: 'missing code' }, env, 400);
  const short = await graph('/oauth/access_token', {
    client_id: env.META_APP_ID, client_secret: env.META_APP_SECRET,
    redirect_uri: env.META_REDIRECT_URI, code,
  }, 'GET');
  const long = await graph('/oauth/access_token', {
    grant_type: 'fb_exchange_token', client_id: env.META_APP_ID,
    client_secret: env.META_APP_SECRET, fb_exchange_token: short.access_token,
  }, 'GET');
  const pages = await graph('/me/accounts', { access_token: long.access_token }, 'GET');
  const page = (pages.data || []).find((p) => p.id === env.PAGE_ID) || (pages.data || [])[0];
  if (!page) return json({ error: 'no Facebook Page found for this user' }, env, 404);
  // Store the Page token server-side only.
  await env.POSTS.put('page_token:' + page.id, page.access_token);
  const ig = await graph('/' + page.id, { fields: 'instagram_business_account', access_token: page.access_token }, 'GET');
  if (ig.instagram_business_account) await env.POSTS.put('ig_user:' + page.id, ig.instagram_business_account.id);
  return json({ connected: true, page: { id: page.id, name: page.name }, instagram_business_account: ig.instagram_business_account || null }, env);
}

async function pageToken(env, pageId) {
  return (await env.POSTS.get('page_token:' + pageId)) || env.PAGE_ACCESS_TOKEN;
}

// Facebook Page: photo post if media_url is an image, otherwise a feed post.
async function publishFacebook(env, post) {
  const token = await pageToken(env, post.page_id || env.PAGE_ID);
  const pageId = post.page_id || env.PAGE_ID;
  if (post.media_url && !/\.(mp4|mov|webm)(\?|$)/i.test(post.media_url)) {
    return graph('/' + pageId + '/photos', { url: post.media_url, caption: post.caption || '', access_token: token });
  }
  if (post.media_url) {
    return graph('/' + pageId + '/videos', { file_url: post.media_url, description: post.caption || '', access_token: token });
  }
  return graph('/' + pageId + '/feed', { message: post.caption || '', access_token: token });
}

// Instagram Business: create media container, then publish it.
async function publishInstagram(env, post) {
  const pageId = post.page_id || env.PAGE_ID;
  const token = await pageToken(env, pageId);
  const igId = post.ig_user_id || (await env.POSTS.get('ig_user:' + pageId)) || env.IG_USER_ID;
  if (!post.media_url) throw new Error('Instagram posts require a public media_url');
  const params = { caption: post.caption || '', access_token: token };
  if (/reel|video|before/i.test(post.format || '') || /\.(mp4|mov)(\?|$)/i.test(post.media_url)) {
    params.media_type = 'REELS';
    params.video_url = post.media_url;
  } else {
    params.image_url = post.media_url;
  }
  const container = await graph('/' + igId + '/media', params);
  // Videos need processing time; poll status_code until FINISHED in production.
  return graph('/' + igId + '/media_publish', { creation_id: container.id, access_token: token });
}

async function publish(env, post) {
  const out = {};
  const p = post.platform || '';
  if (/facebook/i.test(p) || /instagram \+ facebook/i.test(p)) out.facebook = await publishFacebook(env, post);
  if (/^instagram$/i.test(p) || /instagram \+ facebook/i.test(p)) out.instagram = await publishInstagram(env, post);
  return out;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(env) });
    try {
      if (url.pathname === '/meta/oauth/start') return oauthStart(env);
      if (url.pathname === '/meta/oauth/callback') return oauthCallback(req, env);
      if (url.pathname === '/meta/publish' && req.method === 'POST') {
        const post = await req.json();
        const when = post.scheduled_for ? Date.parse(post.scheduled_for) : 0;
        if (when && when > Date.now() + 60000) {
          const id = post.id || crypto.randomUUID();
          await env.POSTS.put('scheduled:' + id, JSON.stringify(post));
          return json({ scheduled: true, id, scheduled_for: post.scheduled_for }, env);
        }
        return json({ published: true, result: await publish(env, post) }, env);
      }
      if (url.pathname === '/meta/status') {
        const list = await env.POSTS.list({ prefix: 'scheduled:' });
        return json({ scheduled: list.keys.length }, env);
      }
      return json({ error: 'not found' }, env, 404);
    } catch (e) {
      return json({ error: e.message }, env, 500);
    }
  },

  // Cron trigger (e.g. every 5 minutes): publish scheduled posts that are due.
  async scheduled(event, env) {
    const list = await env.POSTS.list({ prefix: 'scheduled:' });
    for (const k of list.keys) {
      const post = JSON.parse(await env.POSTS.get(k.name));
      if (post.scheduled_for && Date.parse(post.scheduled_for) <= Date.now()) {
        try {
          await publish(env, post);
          await env.POSTS.delete(k.name);
          await env.POSTS.put('published:' + k.name.slice(10), JSON.stringify({ at: Date.now() }));
        } catch (e) {
          await env.POSTS.put('failed:' + k.name.slice(10), String(e.message));
        }
      }
    }
  },
};
