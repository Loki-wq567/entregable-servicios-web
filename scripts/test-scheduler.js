// Simulate AuthProvider scheduler: login, compute schedule (exp-60s) and call refresh when due.
// Usage: TEST_WAIT_MS=5000 node scripts/test-scheduler.js

const API_BASE = process.env.API_BASE || 'http://localhost:8080/api/v1';
const TEST_WAIT_MS = process.env.TEST_WAIT_MS ? parseInt(process.env.TEST_WAIT_MS, 10) : undefined;

function parseJwtPayload(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
    return payload;
  } catch (e) {
    return null;
  }
}

async function doLogin(username, password) {
  console.log('Login ->', `${API_BASE}/auth/login`);
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const body = await res.text().catch(() => null);
  let json = null;
  try { json = body ? JSON.parse(body) : null; } catch (e) { json = null; }
  console.log('Login status', res.status, 'body', json || body);
  if (!res.ok) throw new Error('Login failed: ' + (json?.message || body || res.status));
  return json;
}

async function doRefresh(refreshToken) {
  console.log('Calling refresh ->', `${API_BASE}/auth/refresh`);
  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  const body = await res.text().catch(() => null);
  let json = null;
  try { json = body ? JSON.parse(body) : null; } catch (e) { json = null; }
  console.log('Refresh status', res.status, 'body', json || body);
  if (!res.ok) throw new Error('Refresh failed: ' + (json?.message || body || res.status));
  return json;
}

(async () => {
  try {
    console.log('=== Scheduler test start ===');
    const loginRes = await doLogin('admin', '123');
    const accessToken = loginRes.accessToken || loginRes.access_token;
    const refreshToken = loginRes.refreshToken || loginRes.refresh_token;

    if (!accessToken || !refreshToken) throw new Error('Missing tokens from login');

    const payload = parseJwtPayload(accessToken);
    console.log('Access token payload:', payload);
    const expMs = payload?.exp ? payload.exp * 1000 : null;

    let waitMs = 0;
    if (TEST_WAIT_MS !== undefined) {
      waitMs = TEST_WAIT_MS;
      console.log('TEST_WAIT_MS override:', waitMs + 'ms');
    } else if (expMs) {
      waitMs = Math.max(expMs - Date.now() - 60_000, 0);
      if (waitMs > 120_000) {
        console.log('Computed wait is > 120s, accelerating to 5s for the test.');
        waitMs = 5000;
      }
      console.log('Will wait', waitMs, 'ms (approx until exp-60s)');
    } else {
      console.log('No exp in token, calling refresh immediately');
      waitMs = 0;
    }

    if (waitMs === 0) {
      console.log('Triggering refresh now');
      const r1 = await doRefresh(refreshToken);
      console.log('Refresh result:', r1);
    } else {
      await new Promise((r) => setTimeout(r, waitMs));
      console.log('Scheduled time reached; calling refresh now...');
      const r1 = await doRefresh(refreshToken);
      console.log('Refresh result:', r1);
    }

    console.log('=== Scheduler test finished successfully ===');
    process.exit(0);
  } catch (err) {
    console.error('Scheduler test failed:', err);
    process.exit(1);
  }
})();