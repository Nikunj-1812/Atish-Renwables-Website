import { motion } from 'framer-motion';
import { ArrowRight, Headset, PanelTop, Phone, ShieldCheck, Wrench } from 'lucide-react';
import Button from './Button';
import ParallaxImage from './ParallaxImage';
import { sectionMotion, staggerContainer, staggerItem } from '../utils/motion';

const ABOUT_FEATURES = [
  {
    icon: ShieldCheck,
    text: '5+ Years of Field-Tested EPC Experience',
  },
  {
    icon: PanelTop,
    text: '500+ Successful Solar Installations',
  },
  {
    icon: Wrench,
    text: 'End-to-End Engineering, Procurement and Commissioning',
  },
  {
    icon: Headset,
    text: 'Dedicated Support from Installation to Commissioning and Beyond',
  },
];

export default function AboutSection() {
  return (
    <motion.section className="section about-section" aria-labelledby="about-section-heading" {...sectionMotion}>
      <div className="container">
        <div className="split split--2">
          <div className="about-media">
            <ParallaxImage
              alt="Solar installation"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCZ6eAD7xPCgr2LLyDYLIFbNAtwM0SCtrEPKrZ8uSwDiMN2yWS1VH8a_d8Ta4LQRr_6qKHg2jGToBuIOP5CEekOxcU4kY2LT4GXzHpgLUNHhLIjvsEf1-qEOXNgt7t_TXgjEAZ9-2FhZjyp0C3DIynoF0IzxwoI0CHIi14paXb5nKq63RQEILRguDUEkZO1rWzRKASqzPaQAN5JkjFQQBxmsCXAIUychohNqC0noZIosMZSZVgN76uiLOa7us1Fk4NIbbDtSc6EtA8H"
              className="about-media__img"
            />
          </div>

          <div className="about-content">
            <p className="section-eyebrow about-eyebrow">SOLAR EPC SOLUTIONS · GUJARAT</p>

            <h2 id="about-section-heading" className="about-heading">
              Powering a Sustainable Future with Smarter Solar Solutions.
            </h2>

            <p className="about-description">
              ATISH RENEWABLES delivers end-to-end solar EPC solutions for residential, commercial and
              industrial projects. From initial site assessment and system design to installation and
              commissioning, we provide reliable solar solutions tailored to energy requirements,
              available space and long-term efficiency goals. Our focus is on quality engineering,
              transparent execution and dependable customer support.
            </p>

            <motion.ul
              className="about-features"
              variants={staggerContainer}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
            >
              {ABOUT_FEATURES.map(({ icon: Icon, text }) => (
                <motion.li key={text} className="about-feature-row" variants={staggerItem}>
                  <Icon className="about-feature-row__icon" size={22} strokeWidth={2.1} aria-hidden="true" />
                  <span className="about-feature-row__text">{text}</span>
                </motion.li>
              ))}
            </motion.ul>

            <div className="about-actions">
              <Button to="/contact" variant="primary">
                <Phone size={16} aria-hidden="true" />
                Get a Quote
              </Button>
              <Button to="/projects" variant="secondary">
                View Projects
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
