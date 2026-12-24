import {useEffect,useState} from 'react';
import {Navigate,NavLink,Route,Routes,useLocation} from 'react-router-dom';
import {TempleLoader} from './components/TempleLoader';
import {TempleHelpline} from './components/TempleHelpline';
import {ArrowRight,CalendarDays,ChevronRight,Clock3,Image,Images,MapPin,Menu,Phone,Route as RouteIcon,ScrollText,X} from 'lucide-react';
import {BookingPage,CalendarPage,Dashboard,GalleryPage,InfoPage,LoginPage} from './pages';
import {FinancePage} from './pages/FinancePage';
import {mapsUrl,supabase} from './lib/supabase';
import {aboutParagraphsEn, aboutParagraphsMl} from './data';

const templeLocation = {
  name: "Nerathiri Sree Bhagavathi Kshethram",
  address: "Kodikuthiparamba, Kozhikode, Kerala, India",
  googleMapsUrl: "https://maps.app.goo.gl/SPbUJhadRTi69w4X7"
};

const nav=[['/','Home'],['/about','About'],['/pooja','Pooja'],['/ulsavam','Ulsavam'],['/calendar','Calendar'],['/how-to-reach','How To Reach'],['/gallery','Gallery'],['/booking','Booking'],['/helpline','Help Line']];

function Header(){
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  return (
    <header>
      <NavLink className="brand" to="/">
        <img src="/asset/nbk_logo.png" alt="Nerathiri Sree Bhagavathi Temple Logo" style={{ objectFit: 'contain' }}/>
        <span><b>Nerathiri Sree<br/>Bhagavathi Temple</b><i>Kodikuthiparamba</i></span>
      </NavLink>
      <nav className={open?'open':''}>
        {nav.map(([to,label])=><NavLink key={to} to={to}>{label}</NavLink>)}
        <NavLink to="/dos-and-donts">Do's & Don'ts</NavLink>
      </nav>
      <button className="menu" aria-label="Open menu" onClick={()=>setOpen(!open)}>
        {open?<X/>:<Menu/>}
      </button>
    </header>
  );
}

function Footer(){
  return (
    <footer>
      <div className="footer-brand">
        <img src="/asset/nbk_logo.png" alt="Nerathiri Sree Bhagavathi Temple Logo" style={{ objectFit: 'contain' }}/>
        <p>Nerathiri Sree Bhagavathi Temple<br/><small>Kodikuthiparamba</small></p>
      </div>
      <div>
        <h4>Quick links</h4>
        <NavLink to="/about">About the temple</NavLink><NavLink to="/pooja">Pooja & Vazhipadu</NavLink><NavLink to="/calendar">Temple calendar</NavLink><NavLink to="/booking">Online booking</NavLink>
      </div>
      <div>
        <h4>Devotional prayer</h4>
        <p className="ml font-malayalam">അമ്മ നാരായണ<br/>ദേവി നാരായണ<br/>ലക്ഷ്മി നാരായണ<br/>ഭദ്ര നാരായണ</p>
      </div>
      <div className="copyright-container">
        <small className="copyright">© {new Date().getFullYear()} Nerathiri Sree Bhagavathi Temple. All rights reserved.</small>
        
        <div className="dev-credit">
          <span className="dev-credit-label">PROGRAMMED BY</span>
          <a 
            href="https://rishnulaln.vercel.app" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="dev-credit-link"
            aria-label="Programmed by Rishnu Lal N"
          >
            <img src="/asset/surya_na.png" alt="Programmed by Rishnu Lal N" className="dev-logo-img" />
          </a>
          <span className="dev-company-label">SURYAPUTHRAN CREATIONS</span>
        </div>
      </div>
    </footer>
  );
}

const TempleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M2 22h20" />
    <path d="M10 22v-3.5a2 2 0 0 1 4 0v3.5" />
    <path d="M4 22V16h16v6" />
    <path d="M6 16V11h12v5" />
    <path d="M8 11V7h8v4" />
    <path d="M9 7c0-2.5 1.5-3.5 3-3.5s3 1 3 3.5" />
    <path d="M12 3.5V1" />
    <path d="M6 13.5h12" />
    <path d="M8 9h8" />
  </svg>
);

const DiyaIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M8 22h8c0-1.5-1.5-2.5-4-2.5s-4 1-4 2.5z" />
    <path d="M12 19.5v-8" />
    <path d="M10.5 15h3" />
    <path d="M4 11.5h16c0 2-3.5 3-8 3-4.5 0-8-1-8-3z" />
    <path d="M12 11.5c-1.2-1.8-1.2-3.5 0-5.5 1.2 2 1.2 3.7 0 5.5z" />
    <path d="M6 11.5c-0.6-1-0.3-2 0.4-2.7" />
    <path d="M18 11.5c0.6-1 0.3-2-0.4-2.7" />
  </svg>
);

const BookingIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    {/* Traditional Kerala Nilavilakku Lamp on the left */}
    {/* Base Stand */}
    <path d="M5 22h6c0-1-1-1.5-3-1.5s-3 0.5-3 1.5z" />
    {/* Stem */}
    <path d="M8 20.5v-8" />
    {/* Oil Tray */}
    <path d="M3 12.5h10c0 1.5-2 2-5 2s-5-0.5-5-2z" />
    {/* Center Flame */}
    <path d="M8 12.5c-0.8-1.2-0.8-2.2 0-3.5 0.8 1.3 0.8 2.3 0 3.5z" />
    
    {/* Calendar Page / Booking Pad on the right */}
    {/* Pad Outline */}
    <rect x="14" y="8" width="7" height="14" rx="1" />
    {/* Binder Rings at top */}
    <path d="M15.5 6v2" />
    <path d="M19.5 6v2" />
    {/* Horizontal divider line in pad */}
    <path d="M14 12h7" />
    {/* Checkmark representing booking */}
    <path d="M16 16.5l1.5 1.5 2-2" />
  </svg>
);

function Home(){
  const [language, setLanguage] = useState<'ml' | 'en'>('ml');
  const [expanded, setExpanded] = useState(false);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    setFade(false);
    const timer = setTimeout(() => setFade(true), 50);
    return () => clearTimeout(timer);
  }, [language]);

  const cards = [
    {
      to: '/about',
      title: 'About Temple',
      desc: 'Learn about this sacred place.',
      icon: <TempleIcon aria-hidden="true" />
    },
    {
      to: '/pooja',
      title: 'Pooja & Vazhipadu',
      desc: 'View offerings and observances.',
      icon: <DiyaIcon aria-hidden="true" />
    },
    {
      to: '/calendar',
      title: 'Temple Calendar',
      desc: 'Discover upcoming programmes.',
      icon: <CalendarDays aria-hidden="true" />
    },
    {
      to: '/booking',
      title: 'Online Booking',
      desc: 'Send a Vazhipadu request.',
      icon: <BookingIcon aria-hidden="true" />
    },
    {
      to: '/gallery',
      title: 'Gallery',
      desc: 'Moments from temple life.',
      icon: <Images aria-hidden="true" />
    },
    {
      to: '/how-to-reach',
      title: 'How To Reach',
      desc: 'Plan your visit.',
      icon: <RouteIcon aria-hidden="true" />
    }
  ];

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow ml">॥ അമ്മേ നാരായണ ദേവി നാരായണ ॥</p>
          <h1>Nerathiri Sree<br/><em>Bhagavathi Temple</em></h1>
          <p className="location">Kodikuthiparamba</p>
          <p className="lede">A sacred place of devotion, tradition and divine blessings, where devotees gather to offer prayers and seek the blessings of Sree Kurumba Bhagavathi.</p>
          <div className="actions">
            <NavLink className="button gold" to="/about">Explore Temple <ArrowRight/></NavLink>
            <NavLink className="button outline" to="/booking">Book Vazhipadu</NavLink>
          </div>
        </div>
        <div className="hero-logo">
          <img src="/asset/nbk_logo.png" alt="Nerathiri Sree Bhagavathi Temple Logo" style={{ objectFit: 'contain' }}/>
        </div>
      </section>

      <section className="cream">
        <div className="about-header-wrapper">
          <div className="section-title">
            <span className={language === 'ml' ? 'ml' : ''}>
              {language === 'ml' ? 'സ്വാഗതം' : 'Welcome'}
            </span>
            <h2 className={`${fade ? 'lang-fade-in' : ''} ${language === 'ml' ? 'ml' : ''}`} style={{ 
              fontSize: language === 'ml' ? 'clamp(20px, 4.5vw, 30px)' : 'clamp(20px, 4vw, 26px)',
              lineHeight: 1.4,
              maxWidth: '850px',
              margin: '10px auto 15px',
              fontWeight: language === 'ml' ? '700' : '600'
            }}>
              {language === 'ml' ? (
                <>ധീര ചേകവന്മാരുടെ ഐതീഹ്യമുറങ്ങുന്ന<br/>നെരത്തിരി ശ്രീഭഗവതി ക്ഷേത്രം</>
              ) : (
                <>Nerathiri Sree Bhagavathi Temple,<br/>Where the Legend of Brave Chekavars Sleeps</>
              )}
            </h2>
          </div>

          <div className="about-lang-toggle" role="tablist" aria-label="Select Language">
            <button
              type="button"
              role="tab"
              aria-pressed={language === 'ml' ? 'true' : 'false'}
              aria-selected={language === 'ml'}
              aria-label="മലയാളത്തിലേക്ക് മാറ്റുക"
              onClick={() => setLanguage('ml')}
              className={`lang-toggle-btn ml ${language === 'ml' ? 'active' : ''}`}
            >
              മലയാളം
            </button>
            <button
              type="button"
              role="tab"
              aria-pressed={language === 'en' ? 'true' : 'false'}
              aria-selected={language === 'en'}
              aria-label="Switch to English"
              onClick={() => setLanguage('en')}
              className={`lang-toggle-btn ${language === 'en' ? 'active' : ''}`}
            >
              English
            </button>
          </div>
        </div>

        <div className="welcome-history">
          <div className="gold-divider">
            <svg width="120" height="20" viewBox="0 0 120 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 10H45M120 10H75M60 2.5L67.5 10L60 17.5L52.5 10L60 2.5Z" stroke="#c89b3c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="48" cy="10" r="1.5" fill="#c89b3c"/>
              <circle cx="72" cy="10" r="1.5" fill="#c89b3c"/>
            </svg>
          </div>

          <div className={`welcome-history-content ${fade ? 'lang-fade-in' : ''}`}>
            {language === 'ml' ? (
              <>
                <p className="ml">{aboutParagraphsMl[0]}</p>
                <p className="ml">{aboutParagraphsMl[1]}</p>
                <p className="ml">{aboutParagraphsMl[2]}</p>
                {expanded && (
                  <>
                    <p className="ml fade-in">{aboutParagraphsMl[3]}</p>
                    <p className="ml fade-in">{aboutParagraphsMl[4]}</p>
                    <p className="ml fade-in">{aboutParagraphsMl[5]}</p>
                    <p className="ml fade-in">{aboutParagraphsMl[6]}</p>
                  </>
                )}
              </>
            ) : (
              <>
                <p>{aboutParagraphsEn[0]}</p>
                <p>{aboutParagraphsEn[1]}</p>
                <p>{aboutParagraphsEn[2]}</p>
                {expanded && (
                  <>
                    <p className="fade-in">{aboutParagraphsEn[3]}</p>
                    <p className="fade-in">{aboutParagraphsEn[4]}</p>
                    <p className="fade-in">{aboutParagraphsEn[5]}</p>
                    <p className="fade-in">{aboutParagraphsEn[6]}</p>
                  </>
                )}
              </>
            )}
          </div>

          <div className={`history-actions ${fade ? 'lang-fade-in' : ''}`}>
            <button 
              className="button outline"
              onClick={() => setExpanded(!expanded)}
              aria-label={language === 'ml' 
                ? (expanded ? 'കുറച്ചുമാത്രം കാണിക്കുക' : 'കൂടുതൽ വായിക്കുക') 
                : (expanded ? 'Read Less' : 'Read More')}
            >
              {language === 'ml' 
                ? (expanded ? 'ചുരുക്കി വായിക്കുക ↑' : 'കൂടുതൽ വായിക്കുക ↓') 
                : (expanded ? 'Read Less ↑' : 'Read More ↓')}
            </button>

            <NavLink 
              to="/about" 
              className="button gold"
            >
              {language === 'ml' ? 'ക്ഷേത്ര ചരിത്രം കൂടുതൽ അറിയാം →' : 'Learn more about Temple History →'}
            </NavLink>
          </div>
        </div>

        <div className="quick">
          {cards.map(({ to, title, desc, icon }) => (
            <NavLink key={to} to={to} className="quick-card">
              {icon}
              <h3>{title}</h3>
              <p>{desc}</p>
              <ChevronRight/>
            </NavLink>
          ))}
        </div>
      </section>

      <TempleHelpline />

      <section className="maroon feature">
        <div className="feature-intro">
          <span className="eyebrow">TEMPLE PROGRAMMES</span>
          <h2>PLAN YOUR VISIT WITH CARE</h2>
          <p>
            Explore temple programmes, Vazhipadu offerings and upcoming events. Please check the calendar for the latest updates before planning your visit.
          </p>
          <NavLink className="button gold" to="/calendar">VIEW CALENDAR →</NavLink>
        </div>
        
        <div className="feature-location-simple">
          <div className="simple-location-card">
            {/* LOCATION BLOCK */}
            <div className="location-section-block">
              <h3 className="location-title">
                <MapPin size={18} aria-hidden="true" />
                <span>LOCATION</span>
              </h3>
              <p className="location-name">{templeLocation.name}</p>
              <p className="location-address">{templeLocation.address}</p>
              <a 
                href={templeLocation.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="location-link-btn"
              >
                VIEW ON GOOGLE MAPS →
              </a>
            </div>

            {/* DIVIDER */}
            <div className="hours-divider-gold" aria-hidden="true"></div>

            {/* TEMPLE HOURS BLOCK */}
            <div className="hours-section-block">
              <h3 className="location-title">
                <Clock3 size={18} aria-hidden="true" />
                <span>TEMPLE HOURS</span>
              </h3>
              
              <div className="hours-time-slot">
                <span className="slot-day-title">FRIDAY MORNING</span>
                <span className="slot-time-val">7:00 AM – 9:00 AM</span>
                <p className="slot-note-val">Cleaning and temple activities</p>
              </div>

              <div className="hours-time-slot">
                <span className="slot-day-title">EVENING</span>
                <span className="slot-time-val">5:00 PM – 7:00 PM</span>
                <p className="slot-note-val">Temple access and evening worship</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Layout(){
  const loc = useLocation();
  const isFinance = loc.pathname === '/finance' || loc.pathname.startsWith('/finance/');
  return (
    <>
      {!isFinance && <Header/>}
      <main>
        <Routes>
          <Route path="/" element={<Home/>}/>
          <Route path="/booking" element={<BookingPage/>}/>
          <Route path="/calendar" element={<CalendarPage/>}/>
          <Route path="/gallery" element={<GalleryPage/>}/>
          <Route path="/login" element={<Navigate to="/admin/login" replace/>}/>
          <Route path="/dashboard" element={<Navigate to="/admin/dashboard" replace/>}/>
          <Route path="/admin/login" element={<LoginPage/>}/>
          <Route path="/admin/dashboard" element={<Dashboard/>}/>
          <Route path="/finance" element={<FinancePage/>}/>
          <Route path="/about" element={<InfoPage title="About the Temple" icon={<TempleIcon/>} about/>}/>
          <Route path="/pooja" element={<InfoPage title="Pooja & Vazhipadu" icon={<ScrollText/>} pooja/>}/>
          <Route path="/ulsavam" element={<InfoPage title="Annual Ulsavam" icon={<CalendarDays/>} ulsavam/>}/>
          <Route path="/how-to-reach" element={<InfoPage title="How To Reach" icon={<MapPin/>} reach/>}/>
          <Route path="/helpline" element={<InfoPage title="Need Assistance?" icon={<Phone/>} contact/>}/>
          <Route path="/dos-and-donts" element={<InfoPage title="Temple Etiquette" icon={<Image/>} dos/>}/>
          <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
      </main>
      {!isFinance && <Footer/>}
    </>
  );
}

export default function App(){
  const [showLoader, setShowLoader] = useState(true);
  return (
    <>
      {showLoader && <TempleLoader onFadeComplete={() => setShowLoader(false)}/>}
      <Layout/>
    </>
  );
}
