import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import HeroSection from '../components/HeroSection';
import ProjectsSection from '../components/ProjectsSection';
import { SkeletonCardGrid } from '../components/Skeleton';
import { getProjects } from '../utils/api';
import { projects as fallbackProjects } from '../data/siteData';

export default function Projects() {
  const [projects, setProjects] = useState(() => {
    try {
      const cached = localStorage.getItem('atish_projects');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => !projects);
  const [fetchError, setFetchError] = useState('');

  const loadProjects = useCallback(async () => {
    setFetchError('');
    const response = await getProjects();
    const projectsData = response?.data?.projects || response?.projects || [];
    if (response.success && projectsData.length > 0) {
      setProjects([...projectsData]);
      try {
        localStorage.setItem('atish_projects', JSON.stringify(projectsData));
      } catch {
        // ignore storage quota errors
      }
    } else if (!projects) {
      setProjects(fallbackProjects);
      if (!response.success) {
        setFetchError('Showing showcase projects while live project catalog reconnects.');
      }
    }
    setLoading(false);
  }, [projects]);

  useEffect(() => {
    let mounted = true;
    if (mounted) {
      loadProjects();
    }

    const refreshOnFocus = () => {
      loadProjects();
    };
    window.addEventListener('focus', refreshOnFocus);

    return () => {
      mounted = false;
      window.removeEventListener('focus', refreshOnFocus);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1], delay: 0.08 }}
    >
      <HeroSection
        eyebrow="Portfolio"
        title="Our solar projects"
        copy="A curated look at installations delivered for industrial, commercial, and residential clients across India."
        image="/projects.webp"
        isHomePage={false}
      />
      <div className="content-area-wrapper" style={{ minHeight: '60vh' }}>
        {fetchError ? (
          <div className="container" style={{ paddingTop: 20 }}>
            <p className="calc-disclaimer" role="status" style={{ margin: 0 }}>
              {fetchError}
            </p>
          </div>
        ) : null}
        {loading || !projects ? (
          <SkeletonCardGrid count={6} columnsClass="project-grid" />
        ) : (
          <ProjectsSection projectData={projects} />
        )}
      </div>
    </motion.div>
  );
}
