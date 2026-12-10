import { Link } from 'react-router-dom';
import SectionHeading from '../components/SectionHeading';
import { BRAND_INFO } from '../config/siteConfig';

export default function PrivacyPolicy() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 900 }}>
        <SectionHeading
          eyebrow="Legal"
          title="Privacy Policy"
          copy="How Atish Renewables collects, uses, and protects your inquiry and solar assessment information."
        />

        <article className="panel" style={{ padding: '28px', display: 'grid', gap: '20px', lineHeight: 1.7 }}>
          <p className="calc-disclaimer" style={{ margin: 0 }}>
            Drafted for review by a qualified Indian legal professional. Fields marked [PLACEHOLDER] must be verified and completed by {BRAND_INFO.name} before final publication.
          </p>

          <div>
            <h2 className="service-card__title">1. Entity &amp; Scope</h2>
            <p className="text-muted">
              This Privacy Policy applies to the website operated by <strong>{BRAND_INFO.name}</strong> ([PLACEHOLDER: Legal Entity Name / Registration Number, e.g., Proprietorship / LLP / Pvt. Ltd.]), located at {BRAND_INFO.address}.
            </p>
          </div>

          <div>
            <h2 className="service-card__title">2. Information We Collect</h2>
            <p className="text-muted">
              When you submit a contact inquiry, use the Solar Savings Calculator, request an emailed PDF report, or interact with our Solar Assistant, we collect the information you voluntarily provide:
            </p>
            <ul style={{ paddingLeft: 20, margin: '8px 0 0', color: 'var(--muted)' }}>
              <li>Name, phone number, email address (optional in the calculator), and city or pincode.</li>
              <li>Project details such as requirement type (industrial, commercial, or residential), monthly electricity bill/consumption, rooftop area, and message notes.</li>
              <li>Standard server logs (IP address, request timestamp, and user-agent) for security, rate limiting, and service reliability.</li>
            </ul>
          </div>

          <div>
            <h2 className="service-card__title">3. Purpose of Processing</h2>
            <p className="text-muted">
              We use your information to generate indicative solar capacity and financial estimates, dispatch requested PDF assessment reports, schedule site surveys, respond to engineering and quotation inquiries, and protect our services against abuse.
            </p>
          </div>

          <div>
            <h2 className="service-card__title">4. Data Storage, Retention &amp; Third-Party Services</h2>
            <p className="text-muted">
              Inquiry records are stored in our managed CRM database ([PLACEHOLDER: Specify retention period, e.g., 24 months or until deletion request]). We utilize trusted infrastructure providers to operate the platform, including cloud hosting, MongoDB database hosting, Cloudinary (for project/team media), and configured SMTP email delivery for requested PDF reports. We do not sell your personal information to third parties.
            </p>
          </div>

          <div>
            <h2 className="service-card__title">5. Cookies &amp; Browser Storage</h2>
            <p className="text-muted">
              Our public website does not deploy third-party advertising or cross-site tracking cookies. We use essential browser storage (`localStorage` / `sessionStorage`) solely to cache public service/project catalogs for faster page loads and manage authenticated administrative sessions (`HttpOnly` session cookies in the admin portal).
            </p>
          </div>

          <div>
            <h2 className="service-card__title">6. Security Practices</h2>
            <p className="text-muted">
              We apply HTTPS transport encryption in production, strict input validation, rate limiting, and access controls to safeguard inquiry data. However, no internet transmission can be guaranteed 100% secure.
            </p>
          </div>

          <div>
            <h2 className="service-card__title">7. Your Rights &amp; Data Deletion Requests</h2>
            <p className="text-muted">
              You may request access to, correction of, or deletion of your inquiry data by contacting us using the grievance details below.
            </p>
          </div>

          <div>
            <h2 className="service-card__title">8. Grievance &amp; Contact Information</h2>
            <p className="text-muted" style={{ margin: 0 }}>
              <strong>Grievance Officer:</strong> [PLACEHOLDER: Name &amp; Designation of Grievance Officer]<br />
              <strong>Email:</strong> <a href={`mailto:${BRAND_INFO.email}`} style={{ color: 'var(--primary)', fontWeight: 700 }}>{BRAND_INFO.email}</a><br />
              <strong>Phone:</strong> <a href={BRAND_INFO.phoneHref} style={{ color: 'var(--primary)', fontWeight: 700 }}>{BRAND_INFO.phoneDisplay}</a><br />
              <strong>Address:</strong> {BRAND_INFO.address}
            </p>
          </div>

          <div>
            <h2 className="service-card__title">9. Policy Updates</h2>
            <p className="text-muted" style={{ margin: 0 }}>
              We may update this Privacy Policy periodically. Last updated: [PLACEHOLDER: Effective Date]. Review our{' '}
              <Link to="/terms-and-conditions" style={{ color: 'var(--primary)', fontWeight: 700 }}>Terms &amp; Conditions</Link> and{' '}
              <Link to="/disclaimer" style={{ color: 'var(--primary)', fontWeight: 700 }}>Disclaimer</Link>.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
