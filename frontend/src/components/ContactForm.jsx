import { motion } from 'framer-motion';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Factory, BriefcaseBusiness, Home, Mail } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import SectionHeading from './SectionHeading';
import { contactMethods } from '../data/siteData';
import { BRAND_INFO } from '../config/siteConfig';
import { hoverLift, sectionMotion, staggerContainer, staggerItem } from '../utils/motion';
import { submitContactForm } from '../utils/api';

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [requirement, setRequirement] = useState('residential');
  const [submittedRequirement, setSubmittedRequirement] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formValues, setFormValues] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    bill: '',
    message: '',
  });

  const requirementOptions = [
    { value: 'residential', label: 'Residential', icon: Home },
    { value: 'commercial', label: 'Commercial', icon: BriefcaseBusiness },
    { value: 'industrial', label: 'Industrial', icon: Factory },
  ];

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    // Basic frontend validation & sanitization
    const sanitize = (s) => (typeof s === 'string' ? s.trim() : s);
    const name = sanitize(formValues.name);
    const phone = sanitize(formValues.phone);
    const email = sanitize(formValues.email);
    const city = sanitize(formValues.city);
    const bill = formValues.bill ? Number(formValues.bill) : undefined;
    const message = sanitize(formValues.message);

    if (!name || name.length < 2) {
      setError('Please provide a valid name.');
      setLoading(false);
      return;
    }
    const phonePattern = /^[+0-9\s-]{7,20}$/;
    if (!phone || !phonePattern.test(phone)) {
      setError('Please provide a valid phone number.');
      setLoading(false);
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailPattern.test(email)) {
      setError('Please provide a valid email address.');
      setLoading(false);
      return;
    }
    if (!city) {
      setError('Please provide your city or location.');
      setLoading(false);
      return;
    }

    const payload = {
      name,
      phone,
      email,
      city,
      requirement,
      ...(typeof bill === 'number' && !Number.isNaN(bill) && { monthlyBill: bill }),
      ...(message && { message }),
    };

    const result = await submitContactForm(payload);

    setLoading(false);

    if (result.success) {
      setSubmittedRequirement(requirement);
      setSubmitted(true);
      // Reset form after success
      setFormValues({
        name: '',
        phone: '',
        email: '',
        city: '',
        bill: '',
        message: '',
      });
      setRequirement('residential');
      // Auto-hide success message after 5 seconds
      setTimeout(() => {
        setSubmitted(false);
      }, 5000);
    } else {
      setError(result.error || 'Failed to submit form. Please try again.');
    }
  };

  const handleInputChange = (field) => (event) => {
    setFormValues((prev) => ({ ...prev, [field]: event.target.value }));
  };

  return (
    <motion.section className="section" {...sectionMotion}>
      <div className="container">
        <SectionHeading
          eyebrow="Contact"
          title="Tell us about your solar requirements"
          copy="Share your project scope and our team will respond with the right engineering direction and a clear quotation."
        />

        <div className="contact-grid">
          <motion.aside className="panel" {...hoverLift} style={{ padding: 24 }}>
            <h3 className="service-card__title">Contact Information &amp; Support</h3>
            <motion.div className="stack" variants={staggerContainer} initial="hidden" animate="show">
              {contactMethods.map((item) => {
                const isLink = item.link && item.link !== '#';
                const Tag = isLink ? motion.a : motion.div;
                const linkProps = isLink ? { href: item.link, target: "_blank", rel: "noopener noreferrer" } : {};
                return (
                  <Tag
                    key={item.title}
                    className="stack-item"
                    style={{ cursor: isLink ? 'pointer' : 'default' }}
                    {...linkProps}
                    variants={staggerItem}
                  >
                    <div className="stack-item__icon">
                      <item.icon size={18} />
                    </div>
                    <div>
                      <div style={{ fontSize: '.8rem', textTransform: 'uppercase', letterSpacing: '.12em', color: 'var(--muted)', fontWeight: 800 }}>
                        {item.title}
                      </div>
                      <div style={{ fontWeight: 800, color: 'var(--primary-strong)' }}>{item.value}</div>
                    </div>
                  </Tag>
                );
              })}
            </motion.div>

            <div style={{ marginTop: 24 }}>
              <a
                href={`https://wa.me/${BRAND_INFO.whatsappNumber}?text=Hi%20Atish%20Renewables%2C%20I%27m%20interested%20in%20your%20solar%20solutions.`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--whatsapp"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: '#25D366',
                  color: 'white',
                  fontWeight: 700,
                  boxShadow: '0 4px 14px rgba(37, 211, 102, 0.25)',
                  border: 'none',
                  width: '100%',
                  justifyContent: 'center',
                }}
              >
                <WhatsAppIcon size={18} />
                Chat on WhatsApp
              </a>
            </div>
          </motion.aside>

          <motion.div className="form-card" {...hoverLift}>
            <form className="form-grid" onSubmit={handleSubmit}>
              <div className="field">
                <label id="contact-req-label">Requirement *</label>
                <div className="requirement-options" role="radiogroup" aria-labelledby="contact-req-label">
                  {requirementOptions.map((option) => {
                    const Icon = option.icon;
                    const checked = requirement === option.value;

                    return (
                      <label key={option.value} className={`requirement-option ${checked ? 'requirement-option--active' : ''}`}>
                        <input
                          type="radio"
                          name="requirement"
                          value={option.value}
                          checked={checked}
                          onChange={(event) => setRequirement(event.target.value)}
                        />
                        <span className="requirement-option__content">
                          <Icon size={16} />
                          {option.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="form-grid form-grid--2">
                <div className="field">
                  <label htmlFor="name">Full Name *</label>
                  <input id="name" placeholder="Your full name" required value={formValues.name} onChange={handleInputChange('name')} />
                </div>
                <div className="field">
                  <label htmlFor="phone">Phone Number *</label>
                  <input id="phone" type="tel" placeholder="+91 98765 43210" required value={formValues.phone} onChange={handleInputChange('phone')} />
                </div>
                <div className="field">
                  <label htmlFor="email">Email Address *</label>
                  <input id="email" type="email" placeholder="you@example.com" required value={formValues.email} onChange={handleInputChange('email')} />
                </div>
                <div className="field">
                  <label htmlFor="city">City / Location *</label>
                  <input id="city" placeholder="e.g. Vadodara, Gujarat" required value={formValues.city} onChange={handleInputChange('city')} />
                </div>
              </div>

              <div className="field">
                <label htmlFor="bill">Monthly Electricity Bill (₹)</label>
                <input id="bill" type="number" min="0" placeholder="e.g. 5000" value={formValues.bill} onChange={handleInputChange('bill')} />
              </div>

              <div className="field">
                <label htmlFor="message">Message / Notes</label>
                <textarea id="message" rows="5" placeholder="Tell us more about your project..." value={formValues.message} onChange={handleInputChange('message')} />
              </div>

              <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.5 }}>
                By submitting this form, you acknowledge our{' '}
                <Link to="/privacy-policy" style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'underline' }}>
                  Privacy Policy
                </Link>{' '}
                and{' '}
                <Link to="/terms-and-conditions" style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'underline' }}>
                  Terms &amp; Conditions
                </Link>
                .
              </p>

              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? 'Sending...' : 'Send Inquiry'}
                <Mail size={16} aria-hidden="true" />
              </button>
              {error ? (
                <p role="alert" style={{ margin: 0, color: '#dc2626', fontWeight: 700 }}>
                  {error}
                </p>
              ) : null}
              {submitted ? (
                <p role="status" style={{ margin: 0, color: 'var(--primary-strong)', fontWeight: 700 }}>
                  Thank you! Your {submittedRequirement || requirement} inquiry has been received. Our team will reach out shortly.
                </p>
              ) : null}
            </form>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
