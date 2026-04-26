// scripts/check-skip-auth.js
// Prevent accidental production builds with VITE_SKIP_AUTH=true
const skip = process.env.VITE_SKIP_AUTH === 'true';
const isCI = process.env.CI === 'true' || process.env.GITHUB_ACTIONS === 'true';
const isProd = process.env.NODE_ENV === 'production';

if (skip && (isCI || isProd)) {
  console.error('\nERROR: VITE_SKIP_AUTH is enabled in a production/CI build.');
  console.error('For safety, builds are blocked when VITE_SKIP_AUTH=true in CI or production NODE_ENV.');
  console.error('Set VITE_SKIP_AUTH=false (or unset) and retry the build.\n');
  process.exit(1);
}

console.log('check-skip-auth: OK');
