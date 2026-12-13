import { Link } from 'react-router-dom';
import { contactMethods, socialLinks } from '../data/siteData';
import footerLogo from '../assets/LogoMain2.webp';

const quickLinks = [
  { label: "Projects", to: "/projects" },
  { label: "Solar Calculator", to: "/calculator" },
  { label: "Services", to: "/services" },
  { label: "About Us", to: "/about" },
];

const supportLinks = [
  { label: "Privacy Policy", to: "/privacy-policy" },
  { label: "Terms & Conditions", to: "/terms-and-conditions" },
  { label: "Disclaimer", to: "/disclaimer" },
  { label: "Get Free Quote", to: "/contact" },
];

const handleScrollToTop = () => {
  window.scrollTo(0, 0);
};

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__overlay" aria-hidden="true">
        <img
          alt="Decorative wave"
          src="/footer-wave.svg"
          className="footer__wave"
          loading="lazy"
        />
      </div>

      <div className="container footer__inner">
        <div className="footer__top">
          <div className="footer__brand">
            <Link
              className="brand"
              to="/"
              onClick={handleScrollToTop}
              aria-label="Atish Renewables Home"
            >
              <img
                src={footerLogo}
                alt="ATISH RENEWABLES — Raise Your Green Energy"
                className="brand__logo brand__logo--footer"
                loading="lazy"
                decoding="async"
              />
            </Link>
            <p className="footer__text">
              Engineering sustainable futures through world-class solar EPC
              solutions for residential, commercial and industrial sectors.
            </p>
            <div className="footer__social">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  className="social-link"
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon size={18} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h2 className="footer__heading">Quick Links</h2>
            <ul className="footer__list">
              {quickLinks.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} onClick={handleScrollToTop}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="footer__heading">Support &amp; Legal</h2>
            <ul className="footer__list">
              {supportLinks.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} onClick={handleScrollToTop}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="footer__heading">Contact Details</h2>
            <ul className="footer__list">
              {contactMethods.map((item) => {
                const isLink = item.link && item.link !== "#";
                return (
                  <li key={item.title}>
                    {isLink ? (
                      <a href={item.link}>
                        {item.title}: {item.value}
                      </a>
                    ) : (
                      <span>
                        {item.title}: {item.value}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          © 2026 ATISH RENEWABLES. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
