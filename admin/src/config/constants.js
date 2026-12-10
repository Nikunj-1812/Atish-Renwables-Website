export const API_BASE_URL =
  import.meta.env.VITE_ADMIN_API_URL ||
  import.meta.env.VITE_API_URL ||
  '/api';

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

