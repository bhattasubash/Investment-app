const BASE_URL = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/$/, '');

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errorCode?: string;
}

export class ApiError extends Error {
  errorCode?: string;
  constructor(message: string, errorCode?: string) {
    super(message);
    this.name = 'ApiError';
    this.errorCode = errorCode;
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  // Ensure the route hits /api/admin/...
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const route = cleanEndpoint.startsWith('/admin') ? cleanEndpoint : `/admin${cleanEndpoint}`;
  const url = `${BASE_URL}${route}`;

  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const config: RequestInit = {
    ...options,
    headers,
    credentials: 'include', // Share JWT cookies
  };

  try {
    const response = await fetch(url, config);
    const contentType = response.headers.get('content-type');
    let result: ApiResponse;

    if (contentType && contentType.includes('application/json')) {
      result = await response.json();
    } else {
      const text = await response.text();
      const isUnconfiguredBackend = response.status === 404 || text.includes('DNS_HOSTNAME_RESOLVED_PRIVATE') || text.includes('The page could not be found');
      result = {
        success: response.ok,
        message: isUnconfiguredBackend
          ? 'Admin API is unavailable. Ensure BACKEND_API_URL is configured in your Vercel project settings.'
          : (text || response.statusText),
      };
    }

    if (!response.ok || !result.success) {
      if (response.status === 401 && typeof window !== 'undefined') {
        window.dispatchEvent(new Event('unauthorized-api-call'));
      }
      throw new ApiError(result.message || 'Administrative API processing failure', result.errorCode);
    }

    return result.data as T;
  } catch (error: any) {
    // Surface the URL and original error in logs to aid debugging of network/CORS issues.
    // Keep the thrown error concise but actionable for the UI.
    console.error('[admin-panel][api] Network/request error for', url, error);
    if (error instanceof ApiError) {
      throw error;
    }

    const message = error && error.message && typeof error.message === 'string'
      ? error.message
      : 'Administrative service network connection error.';

    if (message.toLowerCase().includes('failed to fetch') || message.toLowerCase().includes('network')) {
      throw new ApiError(`Network error: unable to reach administrative API at ${url}. Ensure the backend is running and CORS is configured correctly.`, 'ERR_NETWORK');
    }

    throw new ApiError(message);
  }
}

export const api = {
  get: <T>(endpoint: string, options?: RequestInit) => 
    request<T>(endpoint, { ...options, method: 'GET' }),
    
  post: <T>(endpoint: string, body?: any, options?: RequestInit) => 
    request<T>(endpoint, { 
      ...options, 
      method: 'POST', 
      body: body instanceof FormData ? body : JSON.stringify(body) 
    }),
    
  put: <T>(endpoint: string, body?: any, options?: RequestInit) => 
    request<T>(endpoint, { 
      ...options, 
      method: 'PUT', 
      body: body instanceof FormData ? body : JSON.stringify(body) 
    }),
    
  delete: <T>(endpoint: string, options?: RequestInit) => 
    request<T>(endpoint, { ...options, method: 'DELETE' }),
};

// Lightweight health check used by the frontend to detect backend availability.
export async function healthCheck(timeoutMs = 2000): Promise<boolean> {
  const url = `${BASE_URL}/health`;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { method: 'GET', signal: controller.signal, credentials: 'include' });
    return res.ok;
  } catch (err) {
    console.warn('[admin-panel][api] healthCheck failed for', url, err instanceof Error ? err.message : err);
    return false;
  } finally {
    clearTimeout(id);
  }
}
