import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { BRAND_INFO, SITE_URL } from '../config/siteConfig';

const ROUTE_SEO = {
  '/': {
    title: 'Atish Renewables — Raise Your Green Energy | Solar EPC Solutions',
    description:
      '"Switch to Solar. Power Your Future with Clean Energy." Turnkey residential, commercial and industrial solar EPC engineering, 30-year ROI calculator and site assessments in Vadodara, Gujarat.',
  },
  '/services': {
    title: 'Solar EPC Services | Atish Renewables',
    description:
      'Turnkey solar EPC, feasibility studies, design engineering, procurement, construction management and O&M services by Atish Renewables.',
  },
  '/projects': {
    title: 'Solar Projects & Case Studies | Atish Renewables',
    description:
      'Explore residential, commercial and industrial solar power installations delivered by Atish Renewables across India.',
  },
  '/calculator': {
    title: 'Solar Savings Calculator & ROI Report | Atish Renewables',
    description:
      'Estimate recommended solar plant capacity, net cost, monthly/annual savings, payback period and download a branded PDF report.',
  },
  '/contact': {
    title: 'Contact & Free Site Survey | Atish Renewables',
    description:
      'Get a custom solar EPC quotation or book a free physical site survey with Atish Renewables in Vadodara, Gujarat.',
  },
  '/about': {
    title: 'About Us & Leadership | Atish Renewables',
    description:
      'Learn about Atish Renewables, our 5+ years of EPC delivery, 500+ installations and engineering leadership team.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Atish Renewables',
    description:
      'How Atish Renewables collects, stores and processes inquiry and solar calculator information.',
  },
  '/terms-and-conditions': {
    title: 'Terms & Conditions | Atish Renewables',
    description:
      'Terms of website use, solar calculator estimate disclaimers and service terms for Atish Renewables.',
  },
  '/disclaimer': {
    title: 'Disclaimer | Atish Renewables',
    description:
      'Indicative solar calculator estimates, engineering survey requirements and external link disclaimers.',
  },
};

function upsertMeta(attrName, attrValue, content) {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export default function SeoHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = ROUTE_SEO[pathname] || {
      title: pathname.startsWith('/projects/')
        ? 'Project Case Study | Atish Renewables'
        : 'Atish Renewables | Solar EPC Solutions',
      description:
        'High-performance residential solar systems, commercial rooftops and industrial solar EPC engineering by Atish Renewables.',
    };

    const canonicalUrl = `${SITE_URL}${pathname === '/' ? '' : pathname}`;

    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', BRAND_INFO.name);
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('name', 'twitter:card', 'summary');
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertLink('canonical', canonicalUrl);

    let ldScript = document.getElementById('atish-localbusiness-ld');
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'atish-localbusiness-ld';
      ldScript.type = 'application/ld+json';
      ldScript.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name: BRAND_INFO.name,
        url: SITE_URL,
        telephone: '+91-63592-60330',
        email: BRAND_INFO.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Raama Esquire, SF-14, Laxmipura, Gotri',
          addressLocality: 'Vadodara',
          addressRegion: 'Gujarat',
          postalCode: '390020',
          addressCountry: 'IN',
        },
        openingHours: 'Mo-Sa 09:00-18:00',
        sameAs: [
          BRAND_INFO.socials.instagram,
          BRAND_INFO.socials.facebook,
          BRAND_INFO.socials.linkedin,
        ],
      });
      document.head.appendChild(ldScript);
    }
  }, [pathname]);

  return null;
}
