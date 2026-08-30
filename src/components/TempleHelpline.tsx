import React from 'react';
import { NavLink } from 'react-router-dom';
import { Phone, MessageCircle, Facebook, Instagram, ArrowRight } from 'lucide-react';

export interface TempleRepresentative {
  name: string;
  designation: string;
  phone: string;
  whatsapp?: string;
  facebook?: string;
  instagram?: string;
  image: string;
}

const representatives: TempleRepresentative[] = [
  {
    name: "Korukutty N",
    designation: "Chief Patron",
    phone: "+91 9847977907",
    image: "/asset/Korukutty_N.png"
  },
  {
    name: "Mohandas N",
    designation: "President",
    phone: "+91 9744818910",
    whatsapp: "https://wa.me/919744818910",
    facebook: "https://facebook.com/share/1AQuVVu62X/",
    image: "/asset/Mohandas.png"
  },
  {
    name: "Dr Biju N",
    designation: "Secretary",
    phone: "+91 8606403832",
    whatsapp: "https://wa.me/918606403832",
    facebook: "https://www.facebook.com/share/18sbaDbVLd/",
    instagram: "https://www.instagram.com/bijukottappuram?igsh=MW9nMjY5ZnQxNGlncA==",
    image: "/asset/BijuN.png"
  },
  {
    name: "Bose Srenivas N",
    designation: "Chief Mentor",
    phone: "+91 95267 80461",
    facebook: "https://www.facebook.com/share/1EtD5rfyPr/",
    instagram: "https://www.instagram.com/bosesreenivas?igsi=MWpkdWkyY2F0MGVnZQ==",
    image: "/asset/Bose.png"
  },
  {
    name: "Jishnu Lal N",
    designation: "Treasurer",
    phone: "+91 9947275220",
    whatsapp: "https://wa.me/919947275220",
    facebook: "https://www.facebook.com/share/1Bh4VRnDhf/",
    instagram: "https://www.instagram.com/_raavanan______?igsh=MTV1dmN5NWF0MG55ag==",
    image: "/asset/Jishnu.png"
  },
  {
    name: "Bajith N",
    designation: "Temple Coordinator",
    phone: "+91 8606533336",
    whatsapp: "https://wa.me/918606533336",
    facebook: "https://facebook.com/share/18BFZSYRQo/",
    instagram: "https://instagram.com/bajith___n?igsh=MXBudG5yM2JrMHIzZA==",
    image: "/asset/Bajith.png"
  }
];

// Clean phone numbers for tel: protocol (e.g. keep only '+' and digits)
const cleanPhone = (phone: string): string => {
  return phone.replace(/[^\d+]/g, '');
};

// Clean WhatsApp URL and remove spaces or invalid characters
const getWhatsAppHref = (whatsapp: string): string => {
  if (whatsapp.startsWith('http')) {
    const parts = whatsapp.split('/');
    const lastPart = parts[parts.length - 1] || '';
    const cleanNum = lastPart.replace(/[^\d]/g, '');
    return `https://wa.me/${cleanNum}`;
  }
  const cleanNum = whatsapp.replace(/[^\d]/g, '');
  return `https://wa.me/${cleanNum}`;
};

// Traditional Kerala Temple SVG Divider with Diya
const TempleDivider = () => (
  <div className="temple-heading-divider" aria-hidden="true">
    <div className="divider-line left"></div>
    <div className="divider-center">
      <svg viewBox="0 0 100 40" className="diya-divider-svg">
        <path d="M 5 20 L 38 20 Q 42 16, 45 15 Q 48 10, 50 10 Q 52 10, 55 15 Q 58 16, 62 20 L 95 20" stroke="var(--gold)" strokeWidth="1.5" fill="none" />
        <circle cx="50" cy="18" r="4.5" fill="var(--gold)" />
        {/* Flame of the central diya */}
        <path d="M 50 3 C 51.5 7, 52.5 9, 50 12 C 47.5 9, 48.5 7, 50 3 Z" fill="var(--gold)" className="shimmering-flame" />
        {/* Diya base */}
        <path d="M 43 18 C 43 18, 50 26, 57 18 Z" fill="var(--maroon)" />
        <path d="M 39 18 C 39 18, 50 25, 61 18 L 50 18 Z" fill="var(--gold)" />
      </svg>
    </div>
    <div className="divider-line right"></div>
  </div>
);

interface TempleHelplineProps {
  showFooter?: boolean;
  showHeader?: boolean;
  isNested?: boolean;
}

export function TempleHelpline({ showFooter = true, showHeader = true, isNested = false }: TempleHelplineProps) {
  const content = (
    <>
      {/* Decorative Traditional Border Detail */}
      {!isNested && <div className="helpline-decorative-bg" aria-hidden="true"></div>}

      {showHeader && (
        <div className="helpline-header-container simple-editorial">
          {/* Symmetrical Left Decorative Accent Motif */}
          <div className="header-edge-motif left" aria-hidden="true">
            <svg viewBox="0 0 40 100" width="30" height="80" fill="none" stroke="var(--gold)" strokeWidth="1">
              <path d="M 5 10 L 5 90 Q 20 90, 20 70 T 35 50 T 20 30 T 5 10 Z" opacity="0.3" />
              <circle cx="5" cy="50" r="2.5" fill="var(--gold)" opacity="0.4" />
            </svg>
          </div>
          
          {/* Center Content */}
          <div className="header-center-content">
            {/* Very small traditional gold lotus-inspired line icon */}
            <div className="header-traditional-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="var(--gold)" strokeWidth="1.5">
                <path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19" strokeWidth="0.75" strokeDasharray="1 3" opacity="0.4" />
                <path d="M12 5 C14 8, 17 11, 17 14 C17 17, 14 19, 12 19 C10 19, 7 17, 7 14 C7 11, 10 8, 12 5 Z" fill="none" />
                <path d="M12 9 C13 11, 15 13, 15 14 C15 16, 13 17, 12 17 C11 17, 9 16, 9 14 C9 13, 11 11, 12 9 Z" fill="var(--gold)" opacity="0.85" />
                <circle cx="12" cy="12" r="8" opacity="0.2" />
              </svg>
            </div>

            <span className="helpline-eyebrow">HELPLINE</span>
            <h2 className="helpline-title">TEMPLE HELPLINE</h2>
            
            {/* Small traditional gold ornamental divider with ❖ */}
            <div className="editorial-divider" aria-hidden="true">
              <div className="divider-line left"></div>
              <span className="divider-motif">❖</span>
              <div className="divider-line right"></div>
            </div>
            
            <p className="helpline-subtitle">
              For temple-related enquiries, pooja services, programmes and general assistance, please contact our temple representatives.
            </p>
          </div>
          
          {/* Symmetrical Right Decorative Accent Motif */}
          <div className="header-edge-motif right" aria-hidden="true">
            <svg viewBox="0 0 40 100" width="30" height="80" fill="none" stroke="var(--gold)" strokeWidth="1">
              <path d="M 35 10 L 35 90 Q 20 90, 20 70 T 5 50 T 20 30 T 35 10 Z" opacity="0.3" />
              <circle cx="35" cy="50" r="2.5" fill="var(--gold)" opacity="0.4" />
            </svg>
          </div>
        </div>
      )}

      {/* Transitional section title right before the cards */}
      <h3 className="grid-section-title">OUR TEMPLE REPRESENTATIVES</h3>

      <div className="helpline-grid">
        {representatives.map((rep, index) => (
          <div 
            key={rep.name} 
            className="helpline-card fade-up-anim"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <div className="rep-image-wrapper">
              <img 
                src={rep.image} 
                alt={`Portrait of ${rep.name}`} 
                className="rep-image" 
                loading="lazy"
              />
            </div>
            
            <div className="rep-info">
              <h3>{rep.name}</h3>
              <span className="designation">{rep.designation}</span>
              
              {/* Subtle gold decorative line */}
              <div className="card-ornament" aria-hidden="true">
                <span className="ornament-dot"></span>
                <span className="ornament-line"></span>
                <span className="ornament-dot"></span>
              </div>

              <a 
                href={`tel:${cleanPhone(rep.phone)}`} 
                className="phone-link"
                aria-label={`Call ${rep.name} at ${rep.phone}`}
              >
                <Phone size={13} aria-hidden="true" />
                <span>{rep.phone}</span>
              </a>

              <div className="social-links">
                {rep.whatsapp && (
                  <a 
                    href={getWhatsAppHref(rep.whatsapp)} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="social-btn whatsapp-btn" 
                    aria-label={`WhatsApp - ${rep.name}`}
                  >
                    <MessageCircle size={15} aria-hidden="true" />
                  </a>
                )}
                {rep.facebook && (
                  <a 
                    href={rep.facebook} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="social-btn facebook-btn" 
                    aria-label={`Facebook - ${rep.name}`}
                  >
                    <Facebook size={15} aria-hidden="true" />
                  </a>
                )}
                {rep.instagram && (
                  <a 
                    href={rep.instagram} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="social-btn instagram-btn" 
                    aria-label={`Instagram - ${rep.name}`}
                  >
                    <Instagram size={15} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Elegant Devotional Maroon Bottom Message Strip */}
      <div className="helpline-bottom-strip">
        <span className="strip-message">We are here to assist you with devotion and care.</span>
        
        {/* Subtle traditional diya icon */}
        <span className="strip-diya" aria-hidden="true">
          <svg viewBox="0 0 60 50" width="20" height="18" fill="none">
            <path d="M 30 5 C 33 11, 34 15, 30 20 C 26 15, 27 11, 30 5 Z" fill="var(--gold)" />
            <path d="M 10 25 C 10 25, 30 43, 50 25 C 47 38, 13 38, 10 25 Z" fill="#9e751e" />
            <ellipse cx="30" cy="25" rx="20" ry="3" fill="var(--gold)" />
          </svg>
        </span>
        
        <span className="strip-message emphasis">Seva is Worship. We serve with devotion.</span>
      </div>

      {showFooter && (
        <div className="helpline-footer">
          <NavLink to="/helpline" className="button gold">
            View All Contacts <ArrowRight size={16} aria-hidden="true" />
          </NavLink>
        </div>
      )}
    </>
  );

  if (isNested) {
    return <div className="helpline-nested-container">{content}</div>;
  }

  return (
    <section className="helpline-section cream">
      {content}
    </section>
  );
}
