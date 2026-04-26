// Simple test script to call /api/v1/auth/refresh twice and show results
// Usage: node scripts/test-refresh.js

const REFRESH_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJtYWN6YW5pdGEtc3lzdGVtIiwic3ViIjoiYWRtaW4iLCJ0eXBlIjoicmVmcmVzaCIsImlhdCI6MTc2NjU0MTYyOSwiZXhwIjoxNzY5MTMzNjI5fQ.SZ7MO_2lJRB173BKtCKcxPpnsFSKYrBBCIF0OMUQCb0";
// Access token required by the backend for refresh in your setup
const ACCESS_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJtYWN6YW5pdGEtc3lzdGVtIiwic3ViIjoiYWRtaW4iLCJyb2wiOiJBRE1JTiIsInN1Y3Vyc2FsSWQiOjEsInBlcm1pc29zIjpbXSwiaWF0IjoxNzY2NTQxNjI4LCJleHAiOjE3NjY1NDM0Mjh9.5jMR5c58zDadH-fBlaTLjYmTaFFgIUlKZB9YOYRzixM";
const API_BASE = process.env.API_BASE || 'http://localhost:8080/api/v1';

async function doLogin(username, password) {
  try {
    console.log('Login ->', `${API_BASE}/auth/login`);
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    console.log('Login status', res.status);
    const json = await res.json().catch(() => null);
    console.log('Login body', JSON.stringify(json, null, 2));
    return json;
  } catch (e) {
    console.error('login error', e);
    return null;
  }
}

async function doRefresh(refreshToken, accessToken) {
  try {
    console.log('Calling:', `${API_BASE}/auth/refresh`);
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken || ACCESS_TOKEN}`,
      },
      body: JSON.stringify({ refreshToken }),
    });

    console.log('Status:', res.status);
    let json = null;
    try {
      json = await res.json();
      console.log('Body:', JSON.stringify(json, null, 2));
    } catch (e) {
      const txt = await res.text().catch(() => null);
      console.log('Body text:', txt);
    }

    if (json && json.accessToken) {
      // decode payload
      const parts = json.accessToken.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
        console.log('Decoded payload:', payload);
        if (payload.exp) {
          console.log('Token expires at (ms):', payload.exp * 1000, ' =>', new Date(payload.exp * 1000).toString());
        }
      }
    }

    return json;
  } catch (err) {
    console.error('Error calling refresh:', err);
    return null;
  }
}

(async () => {
  console.log('=== Refresh test start ===');
  // First log in with demo credentials
  const loginRes = await doLogin('admin', '123');
  if (!loginRes) return process.exit(1);
  const accessToken = loginRes.accessToken || loginRes.access_token;
  const refreshToken = loginRes.refreshToken || loginRes.refresh_token || REFRESH_TOKEN;

  // First refresh using the tokens from login
  const first = await doRefresh(refreshToken, accessToken);
  if (!first) return process.exit(1);

  // Wait 3 seconds and try again using returned refreshToken (if any)
  await new Promise((r) => setTimeout(r, 3000));

  const secondRefreshToken = first.refreshToken || refreshToken;
  console.log('\n=== Second refresh attempt with token:', secondRefreshToken.substring(0, 20) + '...');
  const second = await doRefresh(secondRefreshToken, accessToken);

  console.log('\n=== Test finished ===');
  if (second) process.exit(0);
  process.exit(1);
})();