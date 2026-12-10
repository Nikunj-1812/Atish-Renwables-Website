const normalizeApiBaseUrl = (raw) => {
  const trimmed = String(raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '/api';
  if (trimmed === '/api' || trimmed.endsWith('/api') || trimmed.endsWith('/api/v1')) {
    return trimmed;
  }
  return `${trimmed}/api`;
};

export const API_BASE_URL = normalizeApiBaseUrl(
  import.meta.env.VITE_ADMIN_API_URL || import.meta.env.VITE_API_URL || '/api'
);

export const resolveAssetUrl = (url = '') => {
  const value = String(url || '').trim();
  if (!value) return '';
  if (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('blob:') ||
    value.startsWith('data:')
  ) {
    return value;
  }
  if (value.startsWith('/uploads/') && API_BASE_URL.startsWith('http')) {
    try {
      const origin = new URL(API_BASE_URL).origin;
      return `${origin}${value}`;
    } catch {
      return value;
    }
  }
  return value;
};

export const LEAD_STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'converted', label: 'Converted' },
  { value: 'rejected', label: 'Rejected' },
];

export const LEAD_FILTER_STATUS_OPTIONS = [
  ...LEAD_STATUS_OPTIONS,
  { value: 'contacted', label: 'Contacted (Legacy)' },
];

