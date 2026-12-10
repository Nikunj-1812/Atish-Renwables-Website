import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, BadgeCheck, ExternalLink, ShieldCheck } from 'lucide-react';
import SectionHeading from './SectionHeading';
import { getCredentials } from '../utils/api';
import { sectionMotion, staggerContainer, staggerItem } from '../utils/motion';

const TYPE_LABELS = {
  registration: 'Company Registration',
  empanelment: 'Empanelment',
  partnership: 'Authorized Brand Partner',
  certification: 'Certification',
};

export default function TrustCredentialsSection() {
  const [credentials, setCredentials] = useState([]);

  useEffect(() => {
    let active = true;
    getCredentials().then((response) => {
      if (!active || !response?.success) return;
      const items = response?.data?.credentials || response?.credentials || [];
      setCredentials(items.filter((item) => item?.isVerified));
    });
    return () => {
      active = false;
    };
  }, []);

  if (credentials.length === 0) {
    return null;
  }

  return (
    <motion.section className="section" aria-labelledby="trust-credentials-heading" {...sectionMotion}>
      <div className="container">
        <SectionHeading
          eyebrow="Trust & compliance"
          title="Verified registrations, empanelments & brand partners"
          copy="Official credentials and authorized equipment partnerships verified in our registry."
        />

        <motion.div
          className="credentials-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
        >
          {credentials.map((item) => (
            <motion.article key={item._id} className="panel credential-card card-hover" variants={staggerItem}>
              <div className="credential-card__top">
                <span className="credential-card__type">
                  <ShieldCheck size={13} aria-hidden="true" />
                  {TYPE_LABELS[item.type] || 'Verified Credential'}
                </span>
                <span className="credential-card__badge" title="Verified record">
                  <BadgeCheck size={15} aria-hidden="true" />
                  Verified
                </span>
              </div>

              <div className="credential-card__header">
                {item.logoUrl ? (
                  <img src={item.logoUrl} alt={`${item.title} badge`} className="credential-card__logo" loading="lazy" />
                ) : (
                  <div className="credential-card__icon" aria-hidden="true">
                    <Award size={20} />
                  </div>
                )}
                <div>
                  <h3 className="credential-card__title">{item.title}</h3>
                  <p className="credential-card__issuer">{item.issuer}</p>
                </div>
              </div>

              {item.description ? <p className="credential-card__desc">{item.description}</p> : null}

              <div className="credential-card__meta">
                {item.referenceNumber ? <span>Ref: {item.referenceNumber}</span> : null}
                {item.validUntil ? <span>Valid until: {item.validUntil}</span> : null}
              </div>

              {item.documentUrl ? (
                <a
                  href={item.documentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="credential-card__link"
                >
                  Verify Document
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              ) : null}
            </motion.article>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
}

