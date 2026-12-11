import { Link } from 'react-router-dom';
import { contactMethods, socialLinks } from '../data/siteData';
import logo from '../assets/logo.webp';

const quickLinks = [
  { label: 'Projects', to: '/projects' },
  { label: 'Solar Calculator', to: '/calculator' },
  { label: 'Services', to: '/services' },
  { label: 'About Us', to: '/about' },
];

const supportLinks = [
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms-and-conditions' },
  { label: 'Disclaimer', to: '/disclaimer' },
  { label: 'Get Free Quote', to: '/contact' },
];

const handleScrollToTop = () => {
  window.scrollTo(0, 0);
};

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__overlay" aria-hidden="true">
        <img alt="Decorative wave" src="/footer-wave.svg" className="footer__wave" loading="lazy" />
      </div>

      <div className="container footer__inner">
        <div className="footer__top">
          <div className="footer__brand">
            <Link className="brand" to="/" onClick={handleScrollToTop}>
              <img src={logo} alt="ATISH RENEWABLES" className="brand__logo" loading="lazy" decoding="async" />
              <span className="brand__copy">
                <span className="brand__name brand__name--light">ATISH RENEWABLES</span>
                <span className="brand__tagline">Raise Your <span>Green Energy</span></span>
              </span>
            </Link>
            <p className="footer__text">
              Engineering sustainable futures through world-class solar EPC solutions for industrial,
              commercial, and residential sectors.
            </p>
            <div className="footer__social">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a key={label} className="social-link" href={href} aria-label={label} target="_blank" rel="noopener noreferrer">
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
                  <Link to={item.to} onClick={handleScrollToTop}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="footer__heading">Support &amp; Legal</h2>
            <ul className="footer__list">
              {supportLinks.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} onClick={handleScrollToTop}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="footer__heading">Contact Details</h2>
            <ul className="footer__list">
              {contactMethods.map((item) => {
                const isLink = item.link && item.link !== '#';
                return (
                  <li key={item.title}>
                    {isLink ? (
                      <a href={item.link}>{item.title}: {item.value}</a>
                    ) : (
                      <span>{item.title}: {item.value}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="footer__bottom">© 2026 ATISH RENEWABLES. All Rights Reserved.</div>
      </div>
    </footer>
  );
}
