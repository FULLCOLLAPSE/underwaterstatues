// Contact form endpoint. Hands the post to the us-contact Worker, which has
// the email binding (Pages Functions can't send email directly).
// Needs a Service binding named CONTACT → us-contact in the Pages project.
export async function onRequestPost({ request, env }) {
  if (!env.CONTACT) {
    return new Response(JSON.stringify({ ok: false, error: 'not configured' }), {
      status: 503, headers: { 'Content-Type': 'application/json' },
    });
  }
  // Only accept posts from our own pages.
  const origin = request.headers.get('Origin') ?? '';
  if (origin && !/^https:\/\/(www\.)?underwaterstatues\.com$|^https:\/\/([a-z0-9-]+\.)?underwaterstatues\.pages\.dev$|^http:\/\/localhost(:\d+)?$/.test(origin)) {
    return new Response(JSON.stringify({ ok: false }), { status: 403, headers: { 'Content-Type': 'application/json' } });
  }

  let form;
  try { form = await request.formData(); } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  // Cloudflare Turnstile: once TURNSTILE_SECRET is set, a post without a valid
  // token is rejected. (Unset = no check, so the form keeps working until then.)
  if (env.TURNSTILE_SECRET) {
    const token = String(form.get('cf-turnstile-response') ?? '');
    let ok = false;
    if (token) {
      const check = new FormData();
      check.set('secret', env.TURNSTILE_SECRET);
      check.set('response', token);
      const ip = request.headers.get('CF-Connecting-IP');
      if (ip) check.set('remoteip', ip);
      try {
        const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: check });
        ok = (await res.json()).success === true;
      } catch { ok = false; }
    }
    if (!ok) {
      return new Response(JSON.stringify({ ok: false, error: 'captcha' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
  }
  form.delete('cf-turnstile-response');

  return env.CONTACT.fetch(new Request('https://us-contact/send', { method: 'POST', body: form }));
}
