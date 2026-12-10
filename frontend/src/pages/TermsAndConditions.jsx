import { Link } from 'react-router-dom';
import SectionHeading from '../components/SectionHeading';
import { BRAND_INFO } from '../config/siteConfig';

export default function TermsAndConditions() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 900 }}>
        <SectionHeading
          eyebrow="Legal"
          title="Terms & Conditions"
          copy="Conditions governing website usage, solar calculator estimates, and project quotation inquiries."
        />

        <article className="panel" style={{ padding: '28px', display: 'grid', gap: '20px', lineHeight: 1.7 }}>
          <p className="calc-disclaimer" style={{ margin: 0 }}>
            Drafted for review by a qualified Indian legal professional. Fields marked [PLACEHOLDER] must be verified and completed by {BRAND_INFO.name} before final publication.
          </p>

          <div>
            <h2 className="service-card__title">1. Website Usage &amp; User Responsibilities</h2>
            <p className="text-muted">
              By accessing this website operated by <strong>{BRAND_INFO.name}</strong> ([PLACEHOLDER: Legal Entity Name]), you agree to use it lawfully and provide accurate contact and site information when submitting inquiries or survey requests. Automated scraping, abuse of calculation or email-report endpoints, or unauthorized access attempts are prohibited.
            </p>
          </div>

          <div>
            <h2 className="service-card__title">2. Solar Calculator Estimates &amp; Pricing Disclaimers</h2>
            <p className="text-muted">
              All outputs from our Solar Savings Calculator and downloadable PDF assessment reports (including recommended plant size, cost, electricity savings, ROI, and payback period) are <strong>indicative only</strong> and based on standardized assumptions (such as 4.8 kWh/day generation per kW and ₹8.40/unit tariff). They do not constitute a binding commercial offer, financial guarantee, or subsidy commitment.
            </p>
          </div>

          <div>
            <h2 className="service-card__title">3. Quotations, Surveys &amp; Service Availability</h2>
            <p className="text-muted">
              Final solar EPC quotations, equipment specifications, structural designs, and timelines are issued only after a physical site survey, shading analysis, and engineering review, and remain subject to component availability and applicable utility/DISCOM approvals.
            </p>
          </div>

          <div>
            <h2 className="service-card__title">4. Intellectual Property</h2>
            <p className="text-muted">
              All brand marks, logos, text, graphics, downloadable brochures, and report layouts on this website belong to {BRAND_INFO.name} or its licensors and may not be reproduced commercially without prior written permission.
            </p>
          </div>

          <div>
            <h2 className="service-card__title">5. Limitation of Liability &amp; Third-Party Links</h2>
            <p className="text-muted">
              To the extent permitted by applicable law, {BRAND_INFO.name} is not liable for indirect or consequential losses arising from reliance on indicative online estimates or external third-party websites linked from this platform (such as WhatsApp, Google Maps, or social profiles).
            </p>
          </div>

          <div>
            <h2 className="service-card__title">6. Governing Law &amp; Dispute Resolution</h2>
            <p className="text-muted">
              These Terms &amp; Conditions are governed by the laws of India. Subject to applicable law, disputes shall fall under the exclusive jurisdiction of the courts at Vadodara, Gujarat ([PLACEHOLDER: Confirm arbitration / jurisdiction clause with legal counsel]).
            </p>
          </div>

          <div>
            <h2 className="service-card__title">7. Changes &amp; Contact</h2>
            <p className="text-muted" style={{ margin: 0 }}>
              We may revise these terms or modify services without prior notice. Effective Date: [PLACEHOLDER: Effective Date]. For questions, email{' '}
              <a href={`mailto:${BRAND_INFO.email}`} style={{ color: 'var(--primary)', fontWeight: 700 }}>{BRAND_INFO.email}</a> or call{' '}
              <a href={BRAND_INFO.phoneHref} style={{ color: 'var(--primary)', fontWeight: 700 }}>{BRAND_INFO.phoneDisplay}</a>. Also review our{' '}
              <Link to="/privacy-policy" style={{ color: 'var(--primary)', fontWeight: 700 }}>Privacy Policy</Link> and{' '}
              <Link to="/disclaimer" style={{ color: 'var(--primary)', fontWeight: 700 }}>Disclaimer</Link>.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
