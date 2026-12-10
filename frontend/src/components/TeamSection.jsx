import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { User } from 'lucide-react';
import SectionHeading from './SectionHeading';
import Button from './Button';
import { sectionMotion, staggerContainer, staggerItem } from '../utils/motion';
import ImageCard from './ImageCard';
import { API_URL } from '../utils/api';

const getSafeHref = (url) => {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
};

function TeamSection({ teamMembers }) {
  const visibleTeam = teamMembers || [];

  return (
    <motion.section className="section" {...sectionMotion}>
      <div className="container">
        <SectionHeading
          eyebrow="Leadership"
          title="A small team with deep EPC execution experience"
          copy="The company is led by specialists who understand design quality, delivery discipline, and what long-term support actually requires."
        />

        <motion.div
          className="team-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
        >
          {visibleTeam.map((member) => {
            const safeVCardUrl =
              getSafeHref(member.virtualCardLink) ||
              `${API_URL}/vcard/download?name=${encodeURIComponent(member.name)}&phone=${encodeURIComponent(member.phone || '')}&email=${encodeURIComponent(member.email || '')}&company=${encodeURIComponent('Atish Renewables')}`;
            const isExternal = safeVCardUrl.startsWith('http');

            return (
              <motion.article key={member._id || member.name} className="team-card card-hover" variants={staggerItem}>
                <div className="team-card__media team-card__media--square">
                  <ImageCard src={member.imageUrl || member.image} alt={`${member.name} — ${member.role}`} />
                </div>
                <div className="team-card__body">
                  <h3 className="team-card__title">{member.name}</h3>
                  <p className="text-muted team-card__role">{member.role}</p>
                  <div className="team-card__actions">
                    <Button
                      className="team-card__btn"
                      href={safeVCardUrl}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      variant="secondary"
                    >
                      <User size={16} aria-hidden="true" />
                      View Virtual Card
                    </Button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </motion.section>
  );
}

export default memo(TeamSection);
