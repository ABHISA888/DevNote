import { useState, useCallback, useEffect } from 'react';
import BrandSplash, { SPLASH_STORAGE_KEY } from '../../components/landing/BrandSplash';
import Navbar from '../../components/landing/Navbar';
import HeroSection from '../../components/landing/HeroSection';
import IsoStackSection from '../../components/landing/IsoStackSection';
import FeaturesSection from '../../components/landing/FeaturesSection';
import WorkflowSection from '../../components/landing/WorkflowSection';
import EnvironmentSection from '../../components/landing/EnvironmentSection';
import PricingSection from '../../components/landing/PricingSection';
import AboutSection from '../../components/landing/AboutSection';
import CTASection from '../../components/landing/CTASection';
import Footer from '../../components/landing/Footer';

function isSplashSkippedOnInit() {
  if (typeof window === 'undefined') return true;
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }
  try {
    return sessionStorage.getItem(SPLASH_STORAGE_KEY) === '1';
  } catch {
    return true;
  }
}

export default function LandingPage() {
  const [heroReady, setHeroReady] = useState(() => isSplashSkippedOnInit());

  const handleRevealHero = useCallback(() => {
    setHeroReady(true);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.hash) return undefined;
    const id = window.location.hash.slice(1);
    const rafId = window.requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--dn-bg-canvas)] text-[var(--dn-text-primary)]">
      <BrandSplash onRevealHero={handleRevealHero} onComplete={handleRevealHero} />
      <Navbar heroReady={heroReady} />
      <main>
        <HeroSection heroReady={heroReady} />
        <IsoStackSection />
        <FeaturesSection />
        <WorkflowSection />
        <EnvironmentSection />
        <PricingSection />
        <AboutSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
