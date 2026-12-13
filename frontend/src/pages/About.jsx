import { useCallback, useEffect, useState } from 'react';
import HeroSection from '../components/HeroSection';
import AboutSection from '../components/AboutSection';
import TeamSection from '../components/TeamSection';
import Loader from '../components/Loader';
import AboutImg from '../assets/About.png';
import { getTeam } from '../utils/api';

export default function About() {
  const [teamMembers, setTeamMembers] = useState(() => {
    try {
      const cached = localStorage.getItem('atish_team');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(() => teamMembers.length === 0);
  const [errorMsg, setErrorMsg] = useState('');

  const loadTeam = useCallback(async () => {
    setErrorMsg('');
    try {
      const response = await getTeam();
      if (response.success) {
        const teamData = response?.data?.teamMembers || response?.teamMembers || [];
        setTeamMembers(teamData);
        try {
          localStorage.setItem('atish_team', JSON.stringify(teamData));
        } catch {
          // ignore storage quota errors
        }
      } else {
        setErrorMsg(response.error || 'Unable to load leadership profiles right now.');
      }
    } catch {
      setErrorMsg('Unable to load leadership profiles right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeam();

    const refreshOnFocus = () => {
      loadTeam();
    };
    window.addEventListener('focus', refreshOnFocus);

    return () => {
      window.removeEventListener('focus', refreshOnFocus);
    };
  }, [loadTeam]);

  return (
    <>
      <HeroSection
        eyebrow="About"
        title="About Atish Renewables"
        copy="A modern EPC team focused on sustainable solar delivery, long-term reliability and practical engineering discipline."
        image={AboutImg}
        isHomePage={false}
      />
      <AboutSection />
      {loading && teamMembers.length === 0 ? (
        <section className="section">
          <div className="container">
            <Loader label="Loading leadership team..." />
          </div>
        </section>
      ) : errorMsg && teamMembers.length === 0 ? (
        <section className="section">
          <div className="container" style={{ textAlign: 'center', display: 'grid', gap: 12, justifyItems: 'center' }}>
            <p className="text-muted" role="alert">{errorMsg}</p>
            <button type="button" className="btn btn-secondary" onClick={() => { setLoading(true); loadTeam(); }}>
              Try Again
            </button>
          </div>
        </section>
      ) : (
        <TeamSection teamMembers={teamMembers} />
      )}
    </>
  );
}
