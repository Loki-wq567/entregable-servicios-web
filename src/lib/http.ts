// src/lib/http.ts

const API_URL = import.meta.env.VITE_APP_API_URL || 'http://localhost:8080/api/v1';

const getHeaders = () => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  
  const token = localStorage.getItem('access_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
};

async function http<T>(path: string, config?: RequestInit): Promise<T> {
  const request = new Request(`${API_URL}${path}`, {
    ...config,
    headers: {
      ...getHeaders(),
      ...config?.headers,
    },
  });

  const response = await fetch(request);

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user_data');
      window.location.href = '/auth/login';
    }
    
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message || `Error HTTP: ${response.status}`);
  }

  if (response.status === 204) return null as T;

  return response.json();
}

// Exportamos métodos específicos para mayor claridad
export const get = <T>(path: string, config?: RequestInit) => 
  http<T>(path, { ...config, method: 'GET' });

export const post = <T>(path: string, body: any, config?: RequestInit) => 
  http<T>(path, { ...config, method: 'POST', body: JSON.stringify(body) });

export const put = <T>(path: string, body: any, config?: RequestInit) => 
  http<T>(path, { ...config, method: 'PUT', body: JSON.stringify(body) });

export const del = <T>(path: string, config?: RequestInit) => 
  http<T>(path, { ...config, method: 'DELETE' });