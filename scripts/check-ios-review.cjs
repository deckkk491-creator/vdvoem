const { EAS_BUILD_PLATFORM, EAS_BUILD_PROFILE, EXPO_PUBLIC_DEMO_EMAIL } = process.env;
if (EAS_BUILD_PLATFORM === 'ios' && EAS_BUILD_PROFILE === 'production') {
  const email = (EXPO_PUBLIC_DEMO_EMAIL || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || /@example\.(com|net|org)$/i.test(email)) {
    console.error('Set EXPO_PUBLIC_DEMO_EMAIL in EAS production before signing iOS. See store/review-notes.md.');
    process.exit(1);
  }
  require('./check-auth.cjs')().catch(error => { console.error(error.message); process.exitCode = 1; });
}
