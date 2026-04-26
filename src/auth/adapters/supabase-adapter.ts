export const SupabaseAdapter = {
  // Redirects to backend OAuth start endpoint (optional). Backend should implement /auth/oauth/:provider
  async signInWithOAuth(provider: string, options?: { redirectTo?: string }) {
    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';
    const redirect = options?.redirectTo || `${window.location.origin}/auth/callback`;
    // Build a URL that your backend can understand to start OAuth flow
    const url = `${API_BASE}/auth/oauth/${provider}?redirect=${encodeURIComponent(redirect)}`;
    window.location.href = url;
    return Promise.resolve();
  },
};
