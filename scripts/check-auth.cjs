const fs = require('node:fs');
const path = require('node:path');

// This runs before dependency installation. Use the same defaults as the app.
async function checkAuth(env = process.env, request = fetch) {
  const source = fs.readFileSync(path.join(__dirname, '../src/lib/env.ts'), 'utf8');
  function setting(name) {
    const override = env['EXPO_PUBLIC_SUPABASE_' + name]?.trim();
    const fallback = source.match(new RegExp("const DEFAULT_SUPABASE_" + (name === "ANON_KEY" ? "KEY" : name) + " = '([^']+)'"));
    if (!override && !fallback) throw Error('Missing Supabase setting: ' + name);
    return override || fallback[1];
  }
  const url = new URL(setting('URL'));
  const key = setting('ANON_KEY');
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash)
    throw Error('Expected an HTTPS Supabase project URL');
  if (!key.startsWith('sb_publishable_') && !isAnon(key))
    throw Error('Use only a Supabase publishable key or legacy anon key');
  const endpoint = url.href.replace(/\/+$/, '') + '/auth/v1/settings';
  let response;
  try {
    response = await request(endpoint, {
      headers: { apikey: key }, redirect: 'error', signal: AbortSignal.timeout(12000),
    });
  } catch (error) {
    throw Error('Supabase Auth unavailable at ' + url.hostname + ' (' + (error.cause?.code || error.name) + ')');
  }
  if (!response.ok) throw Error('Supabase Auth HTTP ' + response.status);
  const settings = await response.json();
  if (settings.external?.email !== true) throw Error('Email login is unavailable');
  if (settings.disable_signup === true) console.warn('New sign-ups disabled. Verify onboarding before review.');
  console.log('Supabase Auth responds and email login is enabled.');
}

function isAnon(key) {
  try {
    return JSON.parse(Buffer.from(key.split('.')[1], 'base64url')).role === 'anon';
  } catch {
    return false;
  }
}

if (require.main === module) {
  checkAuth().catch(error => { console.error(error.message); process.exitCode = 1; });
}
module.exports = checkAuth;
