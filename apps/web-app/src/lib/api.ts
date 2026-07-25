const BASE_URL = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/$/, '');

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errorCode?: string;
}

export class ApiError extends Error {
  errorCode?: string;
  status?: number;
  constructor(message: string, errorCode?: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.errorCode = errorCode;
    this.status = status;
  }
}

// Track whether a refresh is already in flight to prevent concurrent refresh storms
let isRefreshing = false;
let refreshQueue: Array<{ resolve: () => void; reject: (err: any) => void }> = [];

async function attemptSilentRefresh(): Promise<void> {
  // If a refresh is already in flight, queue this caller and wait
  if (isRefreshing) {
    return new Promise((resolve, reject) => {
      refreshQueue.push({ resolve, reject });
    });
  }

  isRefreshing = true;
  try {
    const refreshRes = await fetch(`${BASE_URL}/auth/refresh-token`, {
      method: 'POST',
      credentials: 'include',
    });

    if (!refreshRes.ok) {
      // Refresh itself failed — signal all queued callers and throw
      throw new Error('Refresh failed');
    }

    // Flush all queued callers with success
    refreshQueue.forEach(q => q.resolve());
  } catch (err) {
    refreshQueue.forEach(q => q.reject(err));
    throw err;
  } finally {
    isRefreshing = false;
    refreshQueue = [];
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  isRetry = false
): Promise<T> {
  const url = `${BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const config: RequestInit = {
    ...options,
    headers,
    credentials: 'include', // Crucial for sharing httpOnly cookies
  };

  try {
    console.log("[API DEBUG] Fetching URL:", url, "with config:", { method: config.method, headers: Array.from((config.headers as Headers).entries()) });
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
          ? 'Backend API is unavailable. Ensure BACKEND_API_URL is configured in your Vercel project settings.'
          : (text || response.statusText),
      };
    }

    if (!response.ok || !result.success) {
      if (response.status === 401 && !isRetry) {
        // Access token expired. Attempt ONE silent refresh before giving up.
        // Never retry the refresh endpoint itself to avoid infinite loops.
        const isRefreshEndpoint = endpoint.includes('refresh-token') || endpoint.includes('auth/logout');
        if (!isRefreshEndpoint) {
          try {
            await attemptSilentRefresh();
            // Refresh succeeded — replay the original request with isRetry=true
            return request<T>(endpoint, options, true);
          } catch {
            // Refresh failed — session is truly expired. Log the user out.
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new Event('unauthorized-api-call'));
            }
          }
        } else {
          // Refresh itself returned 401 — session fully expired
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event('unauthorized-api-call'));
          }
        }
      }
      throw new ApiError(
        result.message || 'An error occurred during request processing',
        result.errorCode,
        response.status
      );
    }

    return result.data as T;
  } catch (error: any) {
    console.error("[API DEBUG] Fetch exception occurred for URL:", url, "Error details:", error);
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(error.message || 'Network connectivity error occurred');
  }
}

export const api = {
  get: <T>(endpoint: string, options?: RequestInit) =>
    request<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, body?: any, options?: RequestInit) =>
    request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),

  put: <T>(endpoint: string, body?: any, options?: RequestInit) =>
    request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),

  delete: <T>(endpoint: string, options?: RequestInit) =>
    request<T>(endpoint, { ...options, method: 'DELETE' }),
};
