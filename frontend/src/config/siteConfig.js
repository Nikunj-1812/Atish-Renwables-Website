const normalizeApiUrl = (raw) => {
  const trimmed = String(raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '/api';
  if (trimmed === '/api' || trimmed.endsWith('/api') || trimmed.endsWith('/api/v1')) {
    return trimmed;
  }
  return `${trimmed}/api`;
};

export const API_URL = normalizeApiUrl(
  import.meta.env.VITE_API_URL || import.meta.env.VITE_ADMIN_API_URL || '/api'
);

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || 'https://atish-renwables-website.vercel.app'
).replace(/\/+$/, '');

export const BRAND_INFO = {
  name: 'Atish Renewables',
  tagline: 'Raise Your Green Energy',
  phoneDisplay: '+91 63592 60330',
  phoneHref: 'tel:+916359260330',
  whatsappNumber: '916359260330',
  email: 'atishrenewables@gmail.com',
  address: 'Atish Renewables, Raama Esquire, SF-14, Laxmipura, Gotri, Vadodara, Gujarat 390020',
  mapUrl: 'https://maps.google.com/?q=Atish+Renewables,+Raama+Esquire,+SF-14,+Laxmipura,+Gotri,+Vadodara,+Gujarat+390020',
  hours: 'Morning 9:00 AM to Evening 6:00 PM',
  socials: {
    instagram: 'https://www.instagram.com/atishrenewablesin/',
    facebook: 'https://www.facebook.com/AtishRenewablesIn/',
    linkedin: 'https://www.linkedin.com/company/atish-renewables-in/',
  },
};

