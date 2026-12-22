const test = require('node:test');
const assert = require('node:assert/strict');
const check = require('../scripts/check-auth.cjs');
const env = { EXPO_PUBLIC_SUPABASE_URL: 'https://test.invalid/', EXPO_PUBLIC_SUPABASE_ANON_KEY: 'sb_publishable_test' };
test('uses production overrides and only reads public settings', async () => {
  await check(env, async (url, opts) => {
    assert.equal(url, 'https://test.invalid/auth/v1/settings');
    assert.equal(opts.headers.apikey, env.EXPO_PUBLIC_SUPABASE_ANON_KEY);
    assert.equal(opts.redirect, 'error');
    return Response.json({ external: { email: true } });
  });
});
test('rejects a privileged key before connecting', async () => {
  await assert.rejects(check({ ...env, EXPO_PUBLIC_SUPABASE_ANON_KEY: 'sb_secret_test' }, assert.fail), /publishable/);
});
test('reports DNS failure without exposing the key', async () => {
  await assert.rejects(check(env, async () => { throw Object.assign(Error('hidden'), {cause:{code:'ENOTFOUND'}}); }), /test.invalid \(ENOTFOUND\)$/);
});
test('rejects disabled email login and a rejected key', async () => {
  await assert.rejects(check(env, async () => Response.json({external:{email:false}})), /Email login/);
  await assert.rejects(check(env, async () => new Response(null,{status:401})), /HTTP 401/);
});
test('reads the same fallback fields as the app', async () => {
  await check({}, async (url, opts) => {
    assert.ok(url.endsWith('.supabase.co/auth/v1/settings'));
    assert.ok(opts.headers.apikey.startsWith('sb_publishable_'));
    return Response.json({external:{email:true}});
  });
});
