const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

let refreshingPromise: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
	if (refreshingPromise) return refreshingPromise;

	refreshingPromise = (async () => {
		try {
			const camel = JSON.parse(localStorage.getItem('auth-camel') || '{}');
			const snake = JSON.parse(localStorage.getItem('auth') || '{}');
			const refreshToken = camel?.refreshToken || snake?.refresh_token;
			if (!refreshToken) return false;

			const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ refreshToken, refresh_token: refreshToken }),
			});

			if (!res.ok) return false;
			const data = await res.json();

			// Normalize and persist
			const model = {
				access_token: data.accessToken || data.access_token || '',
				refresh_token: data.refreshToken || data.refresh_token || undefined,
				token_type: data.tokenType || data.token_type || 'Bearer',
			};
			localStorage.setItem('auth', JSON.stringify(model));

			const camelOut = {
				accessToken: model.access_token,
				refreshToken: model.refresh_token,
				tokenType: model.token_type,
				user: data.user || (camel?.user || JSON.parse(localStorage.getItem('auth-user') || 'null')),
			};
			localStorage.setItem('auth-camel', JSON.stringify(camelOut));
			if (camelOut.user) localStorage.setItem('auth-user', JSON.stringify(camelOut.user));

			return true;
		} catch (e) {
			console.warn('refresh token failed', e);
			return false;
		} finally {
			refreshingPromise = null;
		}
	})();

	return refreshingPromise;
}

export const apiClient = {
	async request(endpoint: string, options: RequestInit = {}) {
		const auth = JSON.parse(localStorage.getItem('auth') || '{}');
		const token = auth?.accessToken || auth?.access_token;
		const tokenType = auth?.tokenType || auth?.token_type || 'Bearer';

		const config: RequestInit = {
			...options,
			headers: {
				'Content-Type': 'application/json',
				...(token && { Authorization: `${tokenType} ${token}` }),
				...options.headers,
			},
		};

		let response = await fetch(`${API_BASE_URL}${endpoint}`, config);

		if (response.status === 401) {
			// Try refresh and re-try once
			const refreshed = await tryRefresh();
			if (refreshed) {
				const newAuth = JSON.parse(localStorage.getItem('auth') || '{}');
				const newToken = newAuth?.accessToken || newAuth?.access_token;
				const newType = newAuth?.tokenType || newAuth?.token_type || 'Bearer';
				const retryConfig: RequestInit = {
					...config,
					headers: { ...config.headers, ...(newToken && { Authorization: `${newType} ${newToken}` }) },
				};
				response = await fetch(`${API_BASE_URL}${endpoint}`, retryConfig);
				if (response.status !== 401) return response;
			}

			// still 401 => clear tokens, pero NO redirigir automáticamente
			localStorage.removeItem('auth');
			localStorage.removeItem('auth-camel');
			localStorage.removeItem('auth-user');
			console.error('No autorizado (401). Sesión expirada o sin permisos.');
			// return igualmente la response para que el frontend la maneje
			return response;
		}

		return response;
	},
};
