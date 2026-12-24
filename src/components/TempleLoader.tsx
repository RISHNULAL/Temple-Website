import { useState, useEffect } from 'react';

interface TempleLoaderProps {
  onFadeComplete: () => void;
}

export function TempleLoader({ onFadeComplete }: TempleLoaderProps) {
  const [isFadingOut, setIsFadingOut] = useState(false);

  // Manage loading completion logic
  useEffect(() => {
    let minTimeDone = false;
    let pageDone = document.readyState === 'complete';
    let fadeTimer: ReturnType<typeof setTimeout>;

    const checkReady = () => {
      if (minTimeDone && pageDone) {
        setIsFadingOut(true);
        // Wait for the CSS opacity transition (800ms) to complete before unmounting
        fadeTimer = setTimeout(() => {
          onFadeComplete();
        }, 800);
      }
    };

    // Minimum display time of 3.5 seconds (3500ms)
    const minTimer = setTimeout(() => {
      minTimeDone = true;
      checkReady();
    }, 3500);

    // Event listener for the actual application window load event
    const handleLoad = () => {
      pageDone = true;
      checkReady();
    };

    if (!pageDone) {
      window.addEventListener('load', handleLoad);
    } else {
      checkReady();
    }

    return () => {
      clearTimeout(minTimer);
      if (fadeTimer) clearTimeout(fadeTimer);
      window.removeEventListener('load', handleLoad);
    };
  }, [onFadeComplete]);

  return (
    <div 
      className={`temple-loader-overlay ${isFadingOut ? 'fade-out' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Loading Nerathiri Sree Bhagavathi Temple"
    >
      <div className="temple-loader-container">
        <div className="temple-loader-logo-wrapper">
          <img 
            src="/asset/nbk_logo.png" 
            alt="Nerathiri Sree Bhagavathi Temple Logo" 
            className="temple-loader-logo"
            style={{ objectFit: 'contain' }}
          />
        </div>
        
        <p className="temple-loader-malayalam">അമ്മേ നാരായണ</p>
        
        <h1 className="temple-loader-title">Nerathiri Sree Bhagavathi Temple</h1>
        
        <p className="temple-loader-location">Kodikuthiparamba</p>
        
        <div className="temple-loader-divider" />
        
        {/* Traditional Kerala Chiradu (Oil Lamp) */}
        <div className="chiradu-container">
          <svg viewBox="0 0 80 60" className="chiradu-svg" aria-hidden="true">
            <defs>
              <linearGradient id="chiradu-gold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#9e751e" />
                <stop offset="30%" stopColor="#e5c76b" />
                <stop offset="50%" stopColor="#c89b3c" />
                <stop offset="70%" stopColor="#fff0c6" />
                <stop offset="100%" stopColor="#9e751e" />
              </linearGradient>
              <linearGradient id="chiradu-gold-dark" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#553a08" />
                <stop offset="50%" stopColor="#9e751e" />
                <stop offset="100%" stopColor="#553a08" />
              </linearGradient>
              <radialGradient id="chiradu-flame-grad" cx="50%" cy="80%" r="80%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="25%" stopColor="#ffdf6d" />
                <stop offset="60%" stopColor="#ff8a00" />
                <stop offset="100%" stopColor="#ff2c00" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="chiradu-halo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffa800" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#ffa800" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Glow halo behind flame */}
            <circle cx="40" cy="11" r="14" fill="url(#chiradu-halo)" className="chiradu-halo" />

            {/* Flame (base at 40,18) */}
            <path 
              d="M 40 3 
                 C 43 9, 44.5 13, 40 18 
                 C 35.5 13, 37 9, 40 3 Z" 
              fill="url(#chiradu-flame-grad)" 
              className="chiradu-flame" 
            />

            {/* Pedestal Base */}
            <path d="M 32 45 L 48 45 C 48 45, 52 52, 53 52 L 27 52 C 28 52, 32 45, 32 45 Z" fill="url(#chiradu-gold)" />
            <ellipse cx="40" cy="52" rx="13" ry="1.5" fill="url(#chiradu-gold-dark)" />

            {/* Lamp Bowl Body */}
            <path d="M 15 28 C 15 28, 40 48, 65 28 C 62 46, 18 46, 15 28 Z" fill="url(#chiradu-gold-dark)" />
            <ellipse cx="40" cy="28" rx="25" ry="3.5" fill="url(#chiradu-gold)" />
            <ellipse cx="40" cy="29" rx="23" ry="2.5" fill="url(#chiradu-gold-dark)" />

            {/* Tiny wick peak */}
            <path d="M 39 27 L 41 27 L 40 29 Z" fill="url(#chiradu-gold)" />
          </svg>
        </div>
        
        {/* Shimmering Golden Loading Line */}
        <div className="temple-loader-shimmer-line" aria-hidden="true" />
      </div>
    </div>
  );
}
