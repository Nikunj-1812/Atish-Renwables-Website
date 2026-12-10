import { API_URL } from '../config/siteConfig';

export { API_URL };

/**
 * Generic API call handler with timeout, safe JSON parsing, and standardized errors.
 * @param {string} endpoint - API endpoint path
 * @param {object} options - fetch options (method, body, headers, timeoutMs)
 * @returns {Promise<{success: boolean, data: any, error: string|null, statusCode: number}>}
 */
export async function apiCall(endpoint, options = {}) {
  const { timeoutMs = 15000, ...fetchOptions } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = `${API_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    };

    const response = await fetch(url, {
      ...fetchOptions,
      headers,
      signal: fetchOptions.signal || controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    let data = null;

    if (contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { message: text || (response.ok ? 'OK' : `HTTP ${response.status}`) };
    }

    if (!response.ok) {
      return {
        success: false,
        data: null,
        error: data?.message || `Request failed (${response.status})`,
        statusCode: response.status,
      };
    }

    return {
      success: true,
      data: data?.data ?? data,
      error: null,
      statusCode: response.status,
    };
  } catch (error) {
    const isTimeout = error.name === 'AbortError';
    return {
      success: false,
      data: null,
      error: isTimeout
        ? 'Request timed out. Please check your connection and try again.'
        : error.message || 'Network error. Please try again.',
      statusCode: 0,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function submitContactForm(formData) {
  return apiCall('/contact', {
    method: 'POST',
    body: JSON.stringify(formData),
  });
}

export async function calculateSolarEstimate(payload) {
  return apiCall('/solar/calculate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function emailSolarReport(payload) {
  return apiCall('/solar/email-report', {
    method: 'POST',
    body: JSON.stringify(payload),
    timeoutMs: 25000,
  });
}

export async function getProjects() {
  return apiCall(`/projects?t=${Date.now()}`);
}

export async function getProjectById(projectId) {
  return apiCall(`/projects/${projectId}`);
}

export async function getServices() {
  return apiCall('/services');
}

export async function getTeam() {
  return apiCall(`/team?t=${Date.now()}`);
}
