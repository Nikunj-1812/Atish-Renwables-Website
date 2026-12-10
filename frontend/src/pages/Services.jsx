import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import HeroSection from '../components/HeroSection';
import EPCServicesSection from '../components/EPCServicesSection';
import ServicesSection from '../components/ServicesSection';
import { SkeletonCardGrid } from '../components/Skeleton';
import { getServices } from '../utils/api';
import { services as fallbackServices } from '../data/siteData';
import ServiceImg from '../assets/Service.png';

const normalizeServices = (items = []) =>
  items.map((item, idx) => ({
    id: item.id || idx + 1,
    title: item.title,
    description: item.description || item.text || '',
  }));

export default function Services() {
  const [servicesData, setServicesData] = useState(() => {
    try {
      const cached = localStorage.getItem('atish_services');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => !servicesData);

  useEffect(() => {
    let mounted = true;

    const loadServices = async () => {
      if (!servicesData) setLoading(true);
      const response = await getServices();
      if (!mounted) return;

      const nextServices = response?.data?.services || response?.services || [];
      if (response.success && nextServices.length > 0) {
        setServicesData(nextServices);
        try {
          localStorage.setItem('atish_services', JSON.stringify(nextServices));
        } catch {
          // ignore storage quota errors
        }
      } else if (!servicesData) {
        setServicesData(normalizeServices(fallbackServices));
      }
      setLoading(false);
    };

    loadServices();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1], delay: 0.08 }}
    >
      <HeroSection
        eyebrow="Services"
        title="Our solar services"
        copy="Industrial EPC, commercial rooftops, and residential solutions designed for efficiency, reliability, and long-term savings."
        image={ServiceImg}
        isHomePage={false}
      />
      <div className="content-area-wrapper" style={{ minHeight: '60vh' }}>
        {loading ? (
          <SkeletonCardGrid count={6} columnsClass="epc-services-grid" />
        ) : (
          <EPCServicesSection servicesData={servicesData || normalizeServices(fallbackServices)} />
        )}
      </div>
      <ServicesSection />
    </motion.div>
  );
}
