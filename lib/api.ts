// lib/api.ts

const configuredApiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api').trim().replace(/\/+$/, '');
// A bare backend origin uses Django's /api prefix. Preserve explicit proxy paths.
export const API_BASE_URL = /^https?:\/\/[^/]+$/i.test(configuredApiUrl)
  ? `${configuredApiUrl}/api`
  : configuredApiUrl;

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); this.name = 'ApiError'; }
}

interface FetchOptions extends RequestInit {
  params?: Record<string, string>;
}

export async function fetchAPI<T = any>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers = new Headers(options.headers);
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let url = `${API_BASE_URL}/${endpoint.replace(/^\//, '')}`;
  if (options.params) {
    const searchParams = new URLSearchParams(options.params);
    url += `?${searchParams.toString()}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Unauthorized: Clear token and redirect to login if we are client side
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
  }

  if (response.status === 204) return null as T;
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new ApiError(`ระบบหลังบ้านตอบกลับผิดรูปแบบ (HTTP ${response.status}) กรุณาตรวจสอบ URL /api และเวอร์ชันหลังบ้าน`, response.status);
  }
  let data: any;
  try { data = await response.json(); }
  catch { throw new ApiError(`อ่านข้อมูลจากระบบหลังบ้านไม่สำเร็จ (HTTP ${response.status})`, response.status); }
  if (!response.ok) {
    const detail = typeof data === 'string' ? data : data?.detail || data?.error || data?.message || data;
    const message = typeof detail === 'string' ? detail : Array.isArray(detail) ? detail.join(' • ') : JSON.stringify(detail);
    throw new ApiError(message || `API request failed with status ${response.status}`, response.status);
  }

  return data;
}

export const api = {
  get: <T = any>(endpoint: string, params?: Record<string, string>, options: FetchOptions = {}) =>
    fetchAPI<T>(endpoint, { method: 'GET', params, ...options }),
    
  post: <T = any>(endpoint: string, body: any, options: FetchOptions = {}) =>
    fetchAPI<T>(endpoint, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
      ...options,
    }),
    
  put: <T = any>(endpoint: string, body: any, options: FetchOptions = {}) =>
    fetchAPI<T>(endpoint, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body),
      ...options,
    }),
    
  delete: <T = any>(endpoint: string, options: FetchOptions = {}) =>
    fetchAPI<T>(endpoint, { method: 'DELETE', ...options }),
};
