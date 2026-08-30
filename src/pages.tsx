import React, { FormEvent, useEffect, useMemo, useState, Fragment } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Lock,
  Minus,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
  X,
  FileText,
  Train,
  Bus,
  Plane,
  Car,
  MapPin,
  Clock3,
  ScrollText,
  Phone,
  CalendarDays,
  Image as ImageIcon
} from 'lucide-react';
import { money, programs as staticPrograms, vazhipadus as staticVazhipadus, aboutParagraphsEn, aboutParagraphsMl } from './data';
import {
  createBooking,
  fetchBookings,
  updateBookingStatus,
  uploadPaymentProof,
  getPaymentProofUrl,
  type BookingDb
} from './services/bookingService';
import {
  fetchPrograms,
  fetchVazhipadus,
  updateVazhipadu,
  updateProgramStatus,
  type ProgramDb,
  type VazhipaduDb
} from './services/vazhipadus';
import {
  fetchCalendarEvents,
  createCalendarEvent,
  deleteCalendarEvent,
  type CalendarEventDb
} from './services/calendar';
import {
  fetchGalleryItems,
  createGalleryItem,
  uploadMedia,
  deleteGalleryItem,
  type GalleryItemDb
} from './services/gallery';
import {
  fetchIncomeEntries,
  createIncomeEntry,
  uploadIncomeReceipt,
  getIncomeReceiptUrl,
  type IncomeEntryDb
} from './services/income';
import {
  fetchExpenseEntries,
  createExpenseEntry,
  uploadExpenseBill,
  getExpenseBillUrl,
  type ExpenseEntryDb
} from './services/expenses';
import { mapsUrl, supabase } from './lib/supabase';
import { TempleHelpline } from './components/TempleHelpline';

const TEMPLE_MAP_URL = "https://maps.app.goo.gl/h6bGsnQQtzMYCd2x7";

const Page = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <>
    <section className="page-hero">
      <p className="eyebrow">Narayathiri Sree Bagavathi Temple</p>
      <h1>{title}</h1>
    </section>
    <section className="page cream">{children}</section>
  </>
);

export function InfoPage({
  title,
  icon,
  pooja,
  reach,
  contact,
  dos,
  about,
  ulsavam
}: {
  title: string;
  icon: React.ReactNode;
  pooja?: boolean;
  reach?: boolean;
  contact?: boolean;
  dos?: boolean;
  about?: boolean;
  ulsavam?: boolean;
}) {
  const [language, setLanguage] = useState<'en' | 'ml'>('en');
  const [fade, setFade] = useState(true);

  useEffect(() => {
    setFade(false);
    const timer = setTimeout(() => setFade(true), 50);
    return () => clearTimeout(timer);
  }, [language]);

  if (pooja) return <Pooja language={language} setLanguage={setLanguage} fade={fade} />;
  if (ulsavam) return <Ulsavam language={language} setLanguage={setLanguage} fade={fade} />;
  return (
    <Page title={title}>
      <div className="info-icon">{icon}</div>
      {reach ? (
        <div className="reach-page-container">
          <p className="reach-page-subheading">
            Plan your journey to Nerayathiri Sree Bhagavathi Kshethram, Kodikuthiparamba.
          </p>

          <div className="reach-location-highlight">
            <div className="location-icon-circle">
              <MapPin size={24} aria-hidden="true" />
            </div>
            <div className="location-details">
              <h3>Nerayathiri Sree Bhagavathi Kshethram</h3>
              <p>Kodikuthiparamba, Kozhikode, Kerala, India</p>
            </div>
            <a 
              className="button gold" 
              target="_blank" 
              rel="noopener noreferrer" 
              href={TEMPLE_MAP_URL}
            >
              OPEN GOOGLE MAPS <ExternalLink size={14} />
            </a>
          </div>

          <div className="travel-grid">
            <article className="travel-card">
              <div className="travel-header">
                <Train className="travel-icon" size={24} />
                <h3>BY TRAIN</h3>
              </div>
              <p className="travel-description">
                Travel by train to a convenient railway station serving the Kozhikode region, then continue to Kodikuthiparamba by local taxi, auto-rickshaw or bus.
              </p>
              <a 
                className="btn-travel-maps" 
                target="_blank" 
                rel="noopener noreferrer" 
                href={TEMPLE_MAP_URL}
              >
                VIEW ROUTE ON GOOGLE MAPS →
              </a>
            </article>

            <article className="travel-card">
              <div className="travel-header">
                <Bus className="travel-icon" size={24} />
                <h3>BY BUS</h3>
              </div>
              <p className="travel-description">
                Bus services are available toward the Kodikuthiparamba/Kozhikode area. Please check the latest local bus schedules before travelling.
              </p>
              <a 
                className="btn-travel-maps" 
                target="_blank" 
                rel="noopener noreferrer" 
                href={TEMPLE_MAP_URL}
              >
                VIEW ROUTE ON GOOGLE MAPS →
              </a>
            </article>

            <article className="travel-card">
              <div className="travel-header">
                <Plane className="travel-icon" size={24} />
                <h3>BY AIR</h3>
              </div>
              <p className="travel-description">
                Air travellers can reach the Kozhikode region by air and continue to the temple by taxi or other local transportation.
              </p>
              <a 
                className="btn-travel-maps" 
                target="_blank" 
                rel="noopener noreferrer" 
                href={TEMPLE_MAP_URL}
              >
                VIEW ROUTE ON GOOGLE MAPS →
              </a>
            </article>

            <article className="travel-card">
              <div className="travel-header">
                <Car className="travel-icon" size={24} />
                <h3>BY ROAD / CAR</h3>
              </div>
              <p className="travel-description">
                The temple can be reached by road using Google Maps navigation. Enter Nerayathiri Sree Bhagavathi Kshethram, Kodikuthiparamba as the destination for the latest route.
              </p>
              <a 
                className="btn-travel-maps highlight-action" 
                target="_blank" 
                rel="noopener noreferrer" 
                href={TEMPLE_MAP_URL}
              >
                NAVIGATE WITH GOOGLE MAPS →
              </a>
            </article>
          </div>
        </div>
      ) : contact ? (
        <div style={{ marginTop: '-20px' }}>
          <TempleHelpline showHeader={false} showFooter={false} isNested={true} />
        </div>
      ) : dos ? (
        <div className="info-grid">
          <article className="info-card">
            <h3 className="ml">ക്ഷേത്രത്തിലേക്ക് കയറും മുൻപ് ഇവ പാലിക്കേണ്ടതാണ്</h3>
            <p>[Temple-approved Malayalam guidance to be added]</p>
          </article>
          <article className="info-card">
            <h3 className="ml">ക്ഷേത്രത്തിലേക്ക് കയറുമ്പോൾ ഇവ കൂടി കൊണ്ടു വരൂ</h3>
            <p>[Temple-approved Malayalam guidance to be added]</p>
          </article>
        </div>
      ) : about ? (
        <div className="history-card">
          <div className="about-header-wrapper">
            <div style={{ textAlign: 'center', flex: 1 }}>
              <div className={`${fade ? 'lang-fade-in' : ''} ${language === 'ml' ? 'ml label' : 'label'}`} style={{ color: 'var(--light)' }}>
                {language === 'ml' ? 'പാരമ്പര്യം' : 'OUR HERITAGE'}
              </div>
              <h2 className={`${fade ? 'lang-fade-in' : ''} ${language === 'ml' ? 'ml' : ''}`}>
                {language === 'ml' ? 'ക്ഷേത്ര ചരിത്രം' : 'Temple History'}
              </h2>
              <p className={`${fade ? 'lang-fade-in' : ''} ${language === 'ml' ? 'ml subtitle' : 'subtitle'}`}>
                {language === 'ml' ? 'ഭക്തിയുടെയും പാരമ്പര്യത്തിന്റെയും ഈശ്വരകൃപയുടെയും പവിത്രമായ പൈതൃകം' : 'A sacred heritage of devotion, tradition and divine grace'}
              </p>
            </div>

            <div className="about-lang-toggle" role="tablist" aria-label="Select Language">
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
            </div>
          </div>
          <div className="divider"></div>
          <div className={`history-content ${fade ? 'lang-fade-in' : ''}`}>
            {language === 'ml' ? (
              aboutParagraphsMl.map((para, idx) => (
                <p key={idx} className="ml">{para}</p>
              ))
            ) : (
              aboutParagraphsEn.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))
            )}
          </div>
        </div>
      ) : (
        <p className="intro">
          [Official temple history, traditions, and information to be added by the temple administration. This page is
          intentionally prepared without unverified historical claims.]
        </p>
      )}
    </Page>
  );
}

function Pooja({
  language,
  setLanguage,
  fade
}: {
  language: 'en' | 'ml';
  setLanguage: (lang: 'en' | 'ml') => void;
  fade: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText('+918606403832');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Page title={language === 'ml' ? 'പൂജകളും വഴിപാടുകളും' : 'Pooja & Vazhipadu'}>
      <div className="pooja-page-wrapper">
        <div className="about-header-wrapper" style={{ minHeight: 'auto', marginBottom: '15px', position: 'relative' }}>
          <p className={`intro ${fade ? 'lang-fade-in' : ''}`} style={{ margin: 0, paddingRight: '120px', fontSize: '14.5px' }}>
            {language === 'ml' 
              ? 'വഴിപാടുകളും ചടങ്ങുകളും വിവരങ്ങൾക്കായി നൽകിയിരിക്കുന്നു. ലഭ്യത ക്ഷേത്ര ഓഫീസിൽ നിന്നും സ്ഥിരീകരിക്കേണ്ടതാണ്.' 
              : 'Offerings and observances are listed for reference. Programme availability must be confirmed by the temple office.'}
          </p>
          <div className="about-lang-toggle" role="tablist" aria-label="Select Language" style={{ top: 0 }}>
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
          </div>
        </div>

        <div className="info-grid" style={{ gap: '20px' }}>
          {/* Card 1: Temple Opening Hours */}
          <article className={`info-card ${fade ? 'lang-fade-in' : ''}`} style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h3 className={language === 'ml' ? 'ml' : ''} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--maroon)', fontSize: '16px', margin: '0 0 10px 0' }}>
                <Clock3 size={18} aria-hidden="true" style={{ color: 'var(--gold)' }} />
                {language === 'ml' ? 'ക്ഷേത്ര സമയക്രമം' : 'Temple Opening Hours'}
              </h3>
              
              <p className={language === 'ml' ? 'ml' : ''} style={{ fontSize: '13.5px', lineHeight: '1.5', margin: '0 0 12px 0', color: '#573f37' }}>
                {language === 'ml' 
                  ? 'ശുചീകരണ പ്രവർത്തനങ്ങൾക്കും ക്ഷേത്ര പരിപാലനത്തിനുമായി എല്ലാ വെള്ളിയാഴ്ചയും രാവിലെ നട തുറക്കുന്നതാണ്. വൈകുന്നേരങ്ങളിൽ ഭക്തർക്ക് ദർശനത്തിനും വിളക്ക് തെളിക്കുന്നതിനുമുള്ള സൗകര്യം ഉണ്ടായിരിക്കും.' 
                  : 'The temple sanctum remains open every Friday morning for cleaning and maintenance. In the evening, the outer prayer area and lamp-lighting facilities are available for devotees to offer prayers.'}
              </p>
            </div>

            <div className="opening-hours-box">
              <h4 className={language === 'ml' ? 'ml' : ''}>{language === 'ml' ? 'സമയക്രമം' : 'Temple Timings'}</h4>
              <div className="opening-hours-row">
                <strong>{language === 'ml' ? 'വെള്ളി രാവിലെ:' : 'Friday Morning:'}</strong>
                <span className="time-val">7:00 AM – 9:00 AM</span>
                <span className="time-note">{language === 'ml' ? 'ശുചീകരണ പ്രവർത്തനങ്ങൾ' : 'Cleaning & temple activities'}</span>
              </div>
              <div className="opening-hours-row" style={{ marginTop: '10px' }}>
                <strong>{language === 'ml' ? 'വൈകുന്നേരം:' : 'Evening:'}</strong>
                <span className="time-val">5:30 PM – 7:00 PM</span>
                <span className="time-note">{language === 'ml' ? 'പ്രാർത്ഥനയും വിളക്ക് തെളിക്കലും' : 'Prayer & lamp lighting'}</span>
              </div>
              <p style={{ fontSize: '11.5px', lineHeight: '1.45', color: '#775e54', margin: '12px 0 0 0', fontStyle: 'italic' }}>
                {language === 'ml'
                  ? 'വൈകുന്നേരങ്ങളിൽ ശ്രീകോവിൽ തുറക്കുന്നതല്ല. ഭക്തർക്ക് പുറത്തെ പ്രാർത്ഥനാ സ്ഥലവും വിളക്ക് തെളിക്കാനുള്ള സൗകര്യവും ഉപയോഗിക്കാം.'
                  : 'During evening hours, the sanctum remains closed. Devotees may use the outer prayer area and lamp-lighting facilities.'}
              </p>
            </div>
          </article>

          {/* Card 2: Monthly Pooja */}
          <article className={`info-card ${fade ? 'lang-fade-in' : ''}`} style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h3 className={language === 'ml' ? 'ml' : ''} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--maroon)', fontSize: '16px', margin: '0 0 10px 0' }}>
                <ScrollText size={18} aria-hidden="true" style={{ color: 'var(--gold)' }} />
                {language === 'ml' ? 'മാസപൂജ' : 'Monthly Pooja'}
              </h3>
              <p className={language === 'ml' ? 'ml' : ''} style={{ fontSize: '13.5px', lineHeight: '1.5', margin: '0 0 12px 0', color: '#573f37' }}>
                {language === 'ml' 
                  ? 'എല്ലാ മലയാള മാസത്തെയും ആദ്യ വെള്ളിയാഴ്ച മാസപൂജ നടക്കുന്നു. ഈ ദിവസം ക്ഷേത്രം പൂർണ്ണമായി തുറക്കുകയും ഭൂരിഭാഗം വഴിപാടുകളും നടത്തപ്പെടുകയും ചെയ്യും.' 
                  : 'Conducted on the first Friday of every Malayalam month. The temple is fully opened and most regular vazhipadus are performed.'}
              </p>
            </div>

            <div>
              <div className="pooja-timing-schedule">
                <h4 className={language === 'ml' ? 'ml' : ''}>
                  {language === 'ml' ? 'മാസപൂജ സമയക്രമം' : 'Monthly Pooja Schedule'}
                </h4>
                <div className="pooja-timing-row">
                  <span>{language === 'ml' ? 'ക്ഷേത്രം തുറക്കുന്നത്:' : 'Temple Opens:'}</span>
                  <strong style={{ color: 'var(--maroon)' }}>5:00 PM</strong>
                </div>
                <div className="pooja-timing-row">
                  <span>{language === 'ml' ? 'പ്രധാന പൂജ ആരംഭിക്കുന്നത്:' : 'Main Pooja Begins:'}</span>
                  <strong style={{ color: 'var(--maroon)' }}>7:00 PM</strong>
                </div>
                <div className="pooja-timing-row">
                  <span>{language === 'ml' ? 'ക്ഷേത്രം അടയ്ക്കുന്നത്:' : 'Temple Closes:'}</span>
                  <strong style={{ color: 'var(--maroon)' }}>10:00 PM</strong>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <Link to="/booking" className="button gold" style={{ flex: 1, padding: '8px 12px', fontSize: '12.5px', textAlign: 'center', minWidth: 'auto' }}>
                  {language === 'ml' ? 'ഓൺലൈൻ ബുക്കിംഗ്' : 'Book Online'}
                </Link>
                <a href="#vazhipadu-table-section" className="button outline" style={{ flex: 1, padding: '8px 12px', fontSize: '12.5px', textAlign: 'center', minWidth: 'auto' }}>
                  {language === 'ml' ? 'വഴിപാടുകൾ' : 'View Offerings'}
                </a>
              </div>
            </div>
          </article>

          {/* Card 3: Choroonu Ceremony */}
          <article className={`info-card ${fade ? 'lang-fade-in' : ''}`} style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h3 className={language === 'ml' ? 'ml' : ''} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--maroon)', fontSize: '16px', margin: '0 0 10px 0' }}>
                <ImageIcon size={18} aria-hidden="true" style={{ color: 'var(--gold)' }} />
                {language === 'ml' ? 'ചോറൂണ് ചടങ്ങ്' : 'Choroonu Ceremony'}
              </h3>
              <p className={language === 'ml' ? 'ml' : ''} style={{ fontSize: '13.5px', lineHeight: '1.5', margin: '0 0 12px 0', color: '#573f37' }}>
                {language === 'ml' 
                  ? 'കുട്ടികളുടെ ചോറൂൺ (ആദ്യത്തെ ചോറ്റുകൊടുക്കൽ ചടങ്ങ്) പ്രത്യേക പ്രാർത്ഥനകളോടെ നടത്തുന്ന പവിത്രമായ ചടങ്ങാണ്. വിവരങ്ങൾക്ക് സെക്രട്ടറിയുമായി ബന്ധപ്പെടുക.' 
                  : 'Choroonu (First Feeding Ceremony) is a sacred ceremony for children, conducted with special prayers and blessings. Families may contact the Temple Secretary for arrangements.'}
              </p>
            </div>

            <div className="choroonu-booking-box">
              <h4 className={language === 'ml' ? 'ml' : ''}>
                {language === 'ml' ? 'ചോറൂൺ ബുക്കിംഗ്' : 'Choroonu Booking'}
              </h4>
              <p className={language === 'ml' ? 'ml' : ''} style={{ fontSize: '13px', margin: '0 0 10px 0' }}>
                {language === 'ml' ? 'ക്ഷേത്രം സെക്രട്ടറി' : 'Temple Secretary'}
                <strong style={{ display: 'block', fontSize: '14.5px', color: 'var(--maroon)', marginTop: '2px' }}>+91 86064 03832</strong>
              </p>
              <div style={{ display: 'flex', gap: '8px' }}>
                <a href="tel:+918606403832" className="button gold" style={{ flex: 1, padding: '8px 10px', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', minWidth: 'auto' }}>
                  <Phone size={12} />
                  {language === 'ml' ? 'വിളിക്കുക' : 'CALL SECRETARY'}
                </a>
                <button 
                  onClick={handleCopy} 
                  className="button outline" 
                  style={{ flex: 1, padding: '8px 10px', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', whiteSpace: 'nowrap', minWidth: 'auto' }}
                >
                  {copied ? '✓ ' : '📋 '}
                  {copied 
                    ? (language === 'ml' ? 'കോപ്പി ചെയ്തു' : 'COPIED') 
                    : (language === 'ml' ? 'കോപ്പി ചെയ്യുക' : 'COPY NUMBER')}
                </button>
              </div>
            </div>
          </article>
        </div>

        {/* Vazhipadu Offerings Table section */}
        <div id="vazhipadu-table-section" className={`history-card ${fade ? 'lang-fade-in' : ''}`} style={{ marginTop: '30px', background: 'var(--deep)', border: '1px solid var(--gold)', borderRadius: '12px', padding: 'clamp(15px, 3vw, 25px)' }}>
          <h2 className={language === 'ml' ? 'ml' : ''} style={{ color: 'var(--light)', textAlign: 'center', marginBottom: '15px', fontSize: 'clamp(20px, 3vw, 24px)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <span>🌺</span> {language === 'ml' ? 'വഴിപാട് നിരക്കുകൾ' : 'VAZHIPADU LIST'}
          </h2>
          
          <div className="table-wrap" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', borderRadius: '6px' }}>
            <table className="vazhipadu-table-custom">
              <thead>
                <tr>
                  <th className="align-center" style={{ width: '8%' }}>
                    {language === 'ml' ? 'ക്രമ നം.' : 'NO.'}
                  </th>
                  <th className="align-left" style={{ width: '38%' }}>
                    {language === 'ml' ? 'വഴിപാട് (മലയാളം)' : 'VAZHIPADU (MALAYALAM)'}
                  </th>
                  <th className="align-left" style={{ width: '32%' }}>
                    {language === 'ml' ? 'ഇംഗ്ലീഷ് പേര്' : 'ENGLISH NAME'}
                  </th>
                  <th className="align-right" style={{ width: '22%' }}>
                    {language === 'ml' ? 'തുക' : 'AMOUNT'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {/* Category 1: Monthly Pooja */}
                <tr className="table-section-row">
                  <td colSpan={4}>
                    {language === 'ml' ? 'മാസപൂജ വഴിപാടുകൾ' : 'Monthly Pooja Offerings'}
                  </td>
                </tr>
                {staticVazhipadus.filter(v => v.category === 'monthly').map((v, i) => (
                  <tr key={v.id}>
                    <td className="align-center">{i + 1}</td>
                    <td className="ml align-left">{v.nameMl}</td>
                    <td className="align-left en-name">{v.nameEn}</td>
                    <td className="align-right">
                      {v.amount > 0 ? money(v.amount) : '—'}
                    </td>
                  </tr>
                ))}

                {/* Category 2: Ulsavam */}
                <tr className="table-section-row">
                  <td colSpan={4}>
                    {language === 'ml' ? 'ഉത്സവത്തിനോട് അനുബന്ധിച്ചുള്ള വഴിപാടുകൾ' : 'Annual Ulsavam Offerings'}
                  </td>
                </tr>
                {staticVazhipadus.filter(v => v.category === 'ulsavam').map((v, i) => (
                  <tr key={v.id}>
                    <td className="align-center">{i + 30}</td>
                    <td className="ml align-left">{v.nameMl}</td>
                    <td className="align-left en-name">{v.nameEn}</td>
                    <td className="align-right">
                      {v.amount > 0 ? money(v.amount) : '—'}
                    </td>
                  </tr>
                ))}

                {/* Category 3: Other */}
                <tr className="table-section-row">
                  <td colSpan={4}>
                    {language === 'ml' ? 'മറ്റ് വഴിപാടുകൾ' : 'Other Offerings'}
                  </td>
                </tr>
                {staticVazhipadus.filter(v => v.category === 'other').map((v, i) => (
                  <tr key={v.id}>
                    <td className="align-center">{i + 35}</td>
                    <td className="ml align-left">{v.nameMl}</td>
                    <td className="align-left en-name">{v.nameEn}</td>
                    <td className="align-right">
                      {v.amount > 0 ? money(v.amount) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Note */}
          <div className="vazhipadu-note-box" style={{ marginTop: '20px', padding: '15px' }}>
            <strong style={{ color: 'var(--gold)', fontSize: '15px', margin: '0 0 6px 0' }}>
              {language === 'ml' ? 'ശ്രദ്ധിക്കുക:' : 'Please Note:'}
            </strong>
            <p style={{ margin: 0, fontSize: '13.5px', lineHeight: '1.7', color: 'rgba(255,255,255,0.85)' }}>
              {language === 'ml'
                ? 'മുകളിൽ പട്ടികയിൽ നൽകിയിരിക്കുന്ന എല്ലാ വഴിപാടുകളും വാർഷിക ഉത്സവകാലത്ത് നടത്താവുന്നതാണ്. മാസപൂജ ദിവസങ്ങളിലും ലഭ്യമായ വഴിപാടുകൾ നടത്തുന്നതാണ്. കൂടുതൽ വിവരങ്ങൾക്ക് ക്ഷേത്ര ഭാരവാഹികളുമായി ബന്ധപ്പെടുക.'
                : 'All offerings listed above can be performed during the Annual Ulsavam period. Regular offerings are also available on Monthly Pooja days. For booking and enquiries, please contact the temple office.'}
            </p>
          </div>
        </div>

        {/* Booking & Enquiry Card */}
        <div className={`info-card ${fade ? 'lang-fade-in' : ''}`} style={{ marginTop: '25px', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', border: '1px solid var(--gold)' }}>
          <h3 className={language === 'ml' ? 'ml' : ''} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--maroon)', fontSize: '16px', margin: '0 0 8px 0' }}>
            <Phone size={18} aria-hidden="true" style={{ color: 'var(--gold)' }} />
            {language === 'ml' ? 'ബുക്കിംഗും അന്വേഷണങ്ങളും' : 'Booking & Enquiry'}
          </h3>
          <p className={language === 'ml' ? 'ml' : ''} style={{ fontSize: '13.5px', margin: '0 0 15px 0', maxWidth: '600px', lineHeight: '1.5', color: '#573f37' }}>
            {language === 'ml'
              ? 'എല്ലാ പൂജ ബുക്കിംഗുകൾക്കും, വഴിപാട് വിവരങ്ങൾക്കും, ചോറൂൺ ചടങ്ങുകൾക്കും, ഉത്സവ സംശയങ്ങൾക്കും ദയവായി ക്ഷേത്ര ഓഫീസുമായി ബന്ധപ്പെടുക.'
              : 'For all pooja bookings, vazhipadu details, choroonu arrangements and festival enquiries, please contact the temple office.'}
          </p>
          <a href="tel:+918606403832" className="button gold" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 20px', fontSize: '13.5px', minWidth: 'auto' }}>
            <Phone size={14} />
            <span>{language === 'ml' ? 'ഫോൺ: +91 86064 03832' : 'Call Office: +91 86064 03832'}</span>
          </a>
        </div>
      </div>
    </Page>
  );
}

function Ulsavam({
  language,
  setLanguage,
  fade
}: {
  language: 'en' | 'ml';
  setLanguage: (lang: 'en' | 'ml') => void;
  fade: boolean;
}) {
  return (
    <Page title={language === 'ml' ? 'വാർഷിക ഉത്സവം' : 'Annual Ulsavam'}>
      <div className="pooja-page-wrapper">
        <div className="about-header-wrapper" style={{ minHeight: 'auto', marginBottom: '15px', position: 'relative' }}>
          <p className={`intro ${fade ? 'lang-fade-in' : ''}`} style={{ margin: 0, paddingRight: '120px', fontSize: '14.5px' }}>
            {language === 'ml' 
              ? 'നെരത്തിരി ഭഗവതി ക്ഷേത്രത്തിലെ പ്രധാന ഉത്സവം വിവരങ്ങൾ താഴെ നൽകുന്നു.' 
              : 'Festival schedule, associated rituals, and online booking information are detailed below.'}
          </p>
          <div className="about-lang-toggle" role="tablist" aria-label="Select Language" style={{ top: 0 }}>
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
          </div>
        </div>

        <div className="info-grid" style={{ gap: '20px' }}>
          {/* Card 1: Annual Ulsavam Overview */}
          <article className={`info-card span-2 ${fade ? 'lang-fade-in' : ''}`} style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h3 className={language === 'ml' ? 'ml' : ''} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--maroon)', fontSize: '16px', margin: '0 0 10px 0' }}>
                <CalendarDays size={18} aria-hidden="true" style={{ color: 'var(--gold)' }} />
                {language === 'ml' ? 'വാർഷിക ഉത്സവം' : 'Annual Ulsavam'}
              </h3>
              
              <p className={language === 'ml' ? 'ml' : ''} style={{ fontSize: '13.5px', lineHeight: '1.5', margin: '0 0 12px 0', color: '#573f37' }}>
                {language === 'ml' 
                  ? 'വർഷത്തിലൊരിക്കൽ രണ്ടു ദിവസങ്ങളിലായി ഭക്തിനിർഭരമായ പൂജകൾ, ചടങ്ങുകൾ, എഴുന്നള്ളത്ത്, കലാപരിപാടികൾ എന്നിവയോടെ നടത്തുന്ന ക്ഷേത്രത്തിലെ പ്രധാന ഉത്സവമാണിത്.' 
                  : 'The Annual Ulsavam is the temple\'s principal festival, conducted once each year over two days with special poojas, rituals, devotional programmes and processions.'}
              </p>
            </div>

            <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
              <Link to="/booking" className="button gold" style={{ padding: '8px 16px', fontSize: '13px', minWidth: 'auto' }}>
                {language === 'ml' ? 'ഓൺലൈൻ ബുക്കിംഗ്' : 'Online Booking'}
              </Link>
              <Link to="/pooja" className="button outline" style={{ padding: '8px 16px', fontSize: '13px', minWidth: 'auto' }}>
                {language === 'ml' ? 'വഴിപാട് നിരക്കുകൾ കാണുക' : 'View Offerings'}
              </Link>
            </div>
          </article>

          {/* Card 2: Festival Schedule */}
          <article className={`info-card ${fade ? 'lang-fade-in' : ''}`} style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h3 className={language === 'ml' ? 'ml' : ''} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--maroon)', fontSize: '16px', margin: '0 0 10px 0' }}>
                <Clock3 size={18} aria-hidden="true" style={{ color: 'var(--gold)' }} />
                {language === 'ml' ? 'ഉത്സവ സമയക്രമം' : 'Annual Ulsavam Schedule'}
              </h3>
              
              <div className="ulsavam-schedule-box">
                <div className="ulsavam-schedule-row">
                  <strong>{language === 'ml' ? 'തുടങ്ങുന്നത്:' : 'BEGINS'}</strong>
                  <span className="time-val">4:30 AM — {language === 'ml' ? 'ഒന്നാം ദിവസം' : 'Day 1'}</span>
                </div>
                <div className="ulsavam-schedule-row">
                  <strong>{language === 'ml' ? 'കാലാവധി:' : 'DURATION'}</strong>
                  <span className="time-val">{language === 'ml' ? 'രണ്ടു ദിവസം' : 'Two Days'}</span>
                </div>
                <div className="ulsavam-schedule-row">
                  <strong>{language === 'ml' ? 'സമാപിക്കുന്നത്:' : 'CONCLUDES'}</strong>
                  <span className="time-val">10:00 AM — {language === 'ml' ? 'രണ്ടാം ദിവസം' : 'Day 2'}</span>
                </div>
              </div>
            </div>
          </article>

          {/* Card 3: Special Associated Rituals */}
          <article className={`info-card ${fade ? 'lang-fade-in' : ''}`} style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h3 className={language === 'ml' ? 'ml' : ''} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--maroon)', fontSize: '16px', margin: '0 0 10px 0' }}>
                <ScrollText size={18} aria-hidden="true" style={{ color: 'var(--gold)' }} />
                {language === 'ml' ? 'പ്രത്യേക ചടങ്ങുകൾ' : 'Special Associated Rituals'}
              </h3>

              <div className="ulsavam-rituals-box">
                <div className="ulsavam-ritual-item">
                  <strong>{language === 'ml' ? 'മണ്ഡല പൂജ' : 'Mandala Pooja'}</strong>
                  <span>{language === 'ml' ? 'ഉത്സവത്തിന് 41 ദിവസങ്ങൾക്ക് മുൻപ്' : '41 days prior to Ulsavam'}</span>
                </div>
                <div className="ulsavam-ritual-item">
                  <strong>{language === 'ml' ? 'ഗുളികൻ പൂജ' : 'Kuligan Pooja'}</strong>
                  <span>{language === 'ml' ? 'പരമ്പരാഗത പ്രീ-ഉത്സവ ചടങ്ങ്' : 'Traditional pre-Ulsavam ritual'}</span>
                </div>
                <div className="ulsavam-ritual-item">
                  <strong>{language === 'ml' ? 'യാഴം പൂജ' : 'Yazham Pooja'}</strong>
                  <span>{language === 'ml' ? 'ഉത്സവ സമാപന ചടങ്ങ്' : 'Performed after the Ulsavam'}</span>
                </div>
              </div>
            </div>
          </article>
        </div>

        {/* Booking & Enquiry Card */}
        <div className={`info-card ${fade ? 'lang-fade-in' : ''}`} style={{ marginTop: '25px', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', border: '1px solid var(--gold)' }}>
          <h3 className={language === 'ml' ? 'ml' : ''} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--maroon)', fontSize: '16px', margin: '0 0 8px 0' }}>
            <Phone size={18} aria-hidden="true" style={{ color: 'var(--gold)' }} />
            {language === 'ml' ? 'ബുക്കിംഗും അന്വേഷണങ്ങളും' : 'Booking & Enquiry'}
          </h3>
          <p className={language === 'ml' ? 'ml' : ''} style={{ fontSize: '13.5px', margin: '0 0 15px 0', maxWidth: '600px', lineHeight: '1.5', color: '#573f37' }}>
            {language === 'ml'
              ? 'എല്ലാ പൂജ ബുക്കിംഗുകൾക്കും, വഴിപാട് വിവരങ്ങൾക്കും, ചോറൂൺ ചടങ്ങുകൾക്കും, ഉത്സവ സംശയങ്ങൾക്കും ദയവായി ക്ഷേത്ര ഓഫീസുമായി ബന്ധപ്പെടുക.'
              : 'For all pooja bookings, vazhipadu details, choroonu arrangements and festival enquiries, please contact the temple office.'}
          </p>
          <a href="tel:+918606403832" className="button gold" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 20px', fontSize: '13.5px', minWidth: 'auto' }}>
            <Phone size={14} />
            <span>{language === 'ml' ? 'ഫോൺ: +91 86064 03832' : 'Call Office: +91 86064 03832'}</span>
          </a>
        </div>
      </div>
    </Page>
  );
}
export function BookingPage() {
  const [program, setProgram] = useState('01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f1'); // Default Monthly Pooja UUID
  const [selected, setSelected] = useState<any[]>([]);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const [dbPrograms, setDbPrograms] = useState<ProgramDb[]>([]);
  const [dbVazhipadus, setDbVazhipadus] = useState<VazhipaduDb[]>([]);

  useEffect(() => {
    Promise.all([
      fetchPrograms(),
      fetchVazhipadus()
    ])
      .then(([progs, vazhis]) => {
        if (progs.length > 0) {
          setDbPrograms(progs);
          // Set first program as default instead of hardcoded string if available
          setProgram(progs[0]?.id || '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f1');
        }
        if (vazhis.length > 0) setDbVazhipadus(vazhis);
      })
      .catch(console.error);
  }, []);

  const activePrograms = dbPrograms.length > 0 ? dbPrograms : staticPrograms.map(p => {
    // Map short IDs to seeded UUIDs
    let seededId = '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f1';
    if (p.id === 'ulsavam') seededId = '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f2';
    else if (p.id === 'mandalam') seededId = '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f3';
    else if (p.id === 'kuligan') seededId = '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f4';
    else if (p.id === 'yazham') seededId = '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f5';

    return {
      id: seededId,
      name: p.name,
      description: p.description,
      is_active: true
    };
  });

  const available = useMemo(() => {
    if (dbPrograms.length > 0 && dbVazhipadus.length > 0) {
      return dbVazhipadus.filter(v => v.program_id === program);
    }
    // Fallback to static mapping
    let staticShortId = 'monthly';
    if (program === '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f2') staticShortId = 'ulsavam';
    else if (program === '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f3') staticShortId = 'mandalam';
    else if (program === '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f4') staticShortId = 'kuligan';
    else if (program === '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f5') staticShortId = 'yazham';

    return staticVazhipadus
      .filter(v => v.programs.includes(staticShortId))
      .map(v => ({
        id: v.id,
        program_id: program,
        name: v.nameEn,
        name_ml: v.nameMl,
        description: null,
        amount: v.amount,
        is_active: true
      }));
  }, [program, dbPrograms, dbVazhipadus]);

  const [choice, setChoice] = useState(available[0]?.id || '');

  useEffect(() => {
    setSelected([]);
    setChoice(available[0]?.id || '');
  }, [program, available]);

  const add = () => {
    const v = available.find(x => x.id === choice);
    if (v && !selected.some(x => x.id === v.id)) {
      setSelected(s => [...s, v]);
    }
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    if (!selected.length) return setNotice('Please add at least one Vazhipadu offering.');

    const f = new FormData(e.currentTarget);
    const screenshot = f.get('payment_proof') as File | null;
    
    if (!screenshot || screenshot.size === 0) {
      return setNotice('Please upload a screenshot of your payment receipt.');
    }

    setNotice('');
    setBusy(true);

    try {
      setNotice('Uploading payment receipt...');
      const proofPath = await uploadPaymentProof(screenshot);

      setNotice('Submitting booking details...');
      const r = await createBooking({
        programId: program,
        name: String(f.get('name')),
        nakshatra: String(f.get('star')),
        phone: String(f.get('phone')),
        email: String(f.get('email')),
        bookingDate: String(f.get('booking_date')),
        bookingTime: String(f.get('booking_time')),
        paymentProofPath: proofPath,
        items: selected.map(item => ({ id: item.id, quantity: 1, amount: item.amount }))
      });

      setNotice(`Booking request submitted! Reference ID: ${r.reference}`);
      e.currentTarget.reset();
      setSelected([]);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const total = selected.reduce((s, x) => s + x.amount, 0);

  return (
    <Page title="Online Vazhipadu Booking">
      <div className="booking-layout">
        <form className="booking-form" onSubmit={submit}>
          <label>
            Select programme
            <select value={program} onChange={e => setProgram(e.target.value)}>
              {activePrograms.map(p => (
                <option value={p.id} key={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <article className="program-card">
            <b>{activePrograms.find(p => p.id === program)?.name}</b>
            <p>{activePrograms.find(p => p.id === program)?.description}</p>
            <small>
              Available Vazhipadus: {available.length} · Booking status:{' '}
              {activePrograms.find(p => p.id === program)?.is_active ? 'Open' : 'Closed'}
            </small>
          </article>
          
          <div className="form-grid">
            <label>
              Full name of Devotee
              <input name="name" required />
            </label>
            <label>
              Birth star / Nakshatram
              <input name="star" required />
            </label>
            <label>
              Phone number
              <input name="phone" inputMode="tel" required />
            </label>
            <label>
              Email address
              <input name="email" type="email" required />
            </label>
            <label>
              Booking Date
              <input name="booking_date" type="date" required defaultValue={new Date().toISOString().split('T')[0]} />
            </label>
            <label>
              Pooja Time Slot
              <select name="booking_time" required>
                <option value="Morning (5:30 AM - 10:30 AM)">Morning (5:30 AM - 10:30 AM)</option>
                <option value="Evening (5:30 PM - 8:00 PM)">Evening (5:30 PM - 8:00 PM)</option>
              </select>
            </label>
          </div>

          <div style={{ marginTop: '18px', borderTop: '1px dashed #ead9b1', paddingTop: '15px' }}>
            <label style={{ display: 'grid', gap: '8px' }}>
              <strong>Upload Payment Proof / Screenshot (Required)</strong>
              <small style={{ fontWeight: 'normal', color: '#7c6255', marginTop: '-4px' }}>
                Please scan the temple UPI code and upload the payment confirmation screenshot.
              </small>
              <input name="payment_proof" type="file" accept="image/*" required style={{ border: 'none', background: 'transparent', padding: 0 }} />
            </label>
          </div>

          <div className="add-line" style={{ marginTop: '15px' }}>
            <label>
              Select Vazhipadu
              <select value={choice} onChange={e => setChoice(e.target.value)}>
                {available.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.name_ml} — {money(v.amount)}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="button outline" onClick={add}>
              <Plus /> Add
            </button>
          </div>
          
          {notice && <p className="notice">{notice}</p>}
          
          <button
            className="button gold"
            disabled={busy || !activePrograms.find(p => p.id === program)?.is_active}
            style={{ marginTop: '20px' }}
          >
            {busy ? 'Processing…' : 'Confirm booking & Upload Proof'} <ArrowRight />
          </button>
        </form>
        <aside className="summary">
          <h3>Selected Vazhipadus</h3>
          {selected.length === 0 ? (
            <p>No offerings added yet.</p>
          ) : (
            selected.map(v => (
              <div className="item" key={v.id}>
                <span>
                  <b className="ml">{v.name_ml}</b>
                  <small>{v.name}</small>
                </span>
                <b>{money(v.amount)}</b>
                <button aria-label="Remove offering" onClick={() => setSelected(s => s.filter(x => x.id !== v.id))}>
                  <X />
                </button>
              </div>
            ))
          )}
          <div className="total">
            <span>Total amount</span>
            <b>{money(total)}</b>
          </div>
          <p className="muted">This uploads your receipt for manual verification. Bookings are confirmed post-check.</p>
        </aside>
      </div>
    </Page>
  );
}

export function CalendarPage() {
  const [d, setD] = useState(new Date(2026, 0, 1));
  const [events, setEvents] = useState<CalendarEventDb[]>([]);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const start = new Date(d.getFullYear(), d.getMonth(), 1).getDay();
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();

  useEffect(() => {
    fetchCalendarEvents()
      .then(setEvents)
      .catch(console.error);
  }, []);

  const activeEvents = useMemo(() => {
    return events.filter(e => {
      const evDate = new Date(e.event_date);
      return evDate.getFullYear() === d.getFullYear() && evDate.getMonth() === d.getMonth();
    });
  }, [events, d]);

  const eventDays = useMemo(() => {
    const set = new Set<number>();
    activeEvents.forEach(e => {
      const day = new Date(e.event_date).getDate();
      set.add(day);
    });
    return set;
  }, [activeEvents]);

  const selectedDayEvents = useMemo(() => {
    if (selectedDay === null) return [];
    return activeEvents.filter(e => new Date(e.event_date).getDate() === selectedDay);
  }, [selectedDay, activeEvents]);

  useEffect(() => {
    setSelectedDay(null);
  }, [d]);

  return (
    <Page title="Temple Calendar 2026">
      <div className="calendar-head">
        <button onClick={() => setD(new Date(d.getFullYear(), d.getMonth() - 1, 1))}>
          <ArrowLeft />
        </button>
        <h2>{d.toLocaleString('en-IN', { month: 'long', year: 'numeric' })}</h2>
        <button onClick={() => setD(new Date(d.getFullYear(), d.getMonth() + 1, 1))}>
          <ArrowRight />
        </button>
      </div>
      <div className="calendar">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(x => (
          <b key={x}>{x}</b>
        ))}
        {Array.from({ length: start }, (_, i) => (
          <span key={'z' + i} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const dayNum = i + 1;
          const hasEvent = eventDays.has(dayNum);
          const isSelected = selectedDay === dayNum;
          return (
            <button
              key={i}
              className={hasEvent ? 'event' : ''}
              onClick={() => setSelectedDay(dayNum)}
              style={isSelected ? { border: '2px solid var(--gold)', fontWeight: 'bold' } : {}}
            >
              {dayNum}
            </button>
          );
        })}
      </div>
      <article className="program-card">
        <b>Programme information</b>
        {selectedDay === null ? (
          <p>Select a highlighted date when official calendar events are added.</p>
        ) : selectedDayEvents.length === 0 ? (
          <p>No events scheduled for {selectedDay} {d.toLocaleString('en-IN', { month: 'long', year: 'numeric' })}.</p>
        ) : (
          <div style={{ display: 'grid', gap: '14px', marginTop: '10px' }}>
            {selectedDayEvents.map(e => (
              <div key={e.id} style={{ borderLeft: '3px solid var(--gold)', paddingLeft: '12px' }}>
                <h4 style={{ margin: '0 0 4px 0', color: 'var(--maroon)' }}>
                  {e.title} {e.title_ml && <span className="ml" style={{ fontSize: '14px', marginLeft: '6px' }}>({e.title_ml})</span>}
                </h4>
                {e.event_time && <small style={{ color: 'var(--gold)', fontWeight: 'bold' }}>🕒 {e.event_time}</small>}
                {e.description && <p style={{ margin: '6px 0 0 0', fontSize: '13px' }}>{e.description}</p>}
              </div>
            ))}
          </div>
        )}
      </article>
    </Page>
  );
}

const placeholderPhotos = [
  'Temple gallery photo 1',
  'Temple gallery photo 2',
  'Temple gallery photo 3',
  'Temple gallery photo 4',
  'Temple gallery photo 5',
  'Temple gallery photo 6'
];

export function GalleryPage() {
  const [active, setActive] = useState<number | null>(null);
  const [items, setItems] = useState<GalleryItemDb[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGalleryItems()
      .then(setItems)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const list = items.length > 0 ? items : placeholderPhotos.map((p, i) => ({
    id: String(i),
    title: p,
    description: '[Official image to be added]',
    media_type: 'photo' as const,
    storage_path: '',
    published: true,
    created_at: '',
    updated_at: ''
  }));

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(null);
      if (active !== null && e.key === 'ArrowRight') setActive((active + 1) % list.length);
      if (active !== null && e.key === 'ArrowLeft') setActive((active + list.length - 1) % list.length);
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, [active, list]);

  const activeItem = active !== null ? list[active] : null;

  return (
    <Page title="Temple Gallery">
      <p className="intro">A space prepared for official temple photographs and videos.</p>
      {loading ? (
        <p style={{ textAlign: 'center', margin: '20px' }}>Loading media...</p>
      ) : (
        <div className="gallery">
          {list.map((item, i) => (
            <button aria-label={`View ${item.title}`} onClick={() => setActive(i)} key={item.id} style={{ padding: '10px' }}>
              {item.storage_path ? (
                item.media_type === 'photo' ? (
                  <img
                    src={item.storage_path}
                    alt={item.title}
                    style={{ width: '100%', height: '110px', objectFit: 'cover', borderRadius: '4px', marginBottom: '8px' }}
                  />
                ) : (
                  <div
                    style={{
                      width: '100%',
                      height: '110px',
                      background: '#170404',
                      borderRadius: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '8px'
                    }}
                  >
                    <span style={{ fontSize: '32px' }}>🎥</span>
                  </div>
                )
              ) : (
                <span>🪔</span>
              )}
              <small>{item.title}</small>
            </button>
          ))}
        </div>
      )}

      {active !== null && activeItem && (
        <div className="lightbox" role="dialog" aria-modal="true">
          <button onClick={() => setActive(null)}>
            <X />
          </button>
          <button onClick={() => setActive((active + list.length - 1) % list.length)}>
            <ArrowLeft />
          </button>
          <div>
            {activeItem.storage_path ? (
              activeItem.media_type === 'photo' ? (
                <img
                  src={activeItem.storage_path}
                  alt={activeItem.title}
                  style={{ maxWidth: '90vw', maxHeight: '65vh', objectFit: 'contain', display: 'block', margin: 'auto' }}
                />
              ) : (
                <video
                  src={activeItem.storage_path}
                  controls
                  style={{ maxWidth: '90vw', maxHeight: '65vh', display: 'block', margin: 'auto' }}
                />
              )
            ) : (
              <span>🪔</span>
            )}
            <p style={{ marginTop: '15px' }}>
              {activeItem.title}
              <br />
              <small>{activeItem.description || '[Official image to be added]'}</small>
            </p>
          </div>
          <button onClick={() => setActive((active + 1) % list.length)}>
            <ArrowRight />
          </button>
        </div>
      )}
    </Page>
  );
}

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  
  const nav = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state && (location.state as any).error) {
      setNote((location.state as any).error);
      // Clear location state to prevent repeating error on refresh
      nav(location.pathname, { replace: true, state: {} });
    }
  }, [location, nav]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;

    if (!email.trim() || !pass.trim()) {
      return setNote('Please enter both email and password.');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return setNote('Please enter a valid email address.');
    }

    if (!supabase) return setNote('Supabase is not configured. Add your environment values first.');
    
    setNote('');
    setBusy(true);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: pass
      });
      
      if (error) {
        setBusy(false);
        if (error.message.includes('Invalid login credentials') || error.message.includes('Email not confirmed')) {
          setNote('Invalid email or password.');
        } else {
          setNote('An error occurred during sign in. Please try again.');
        }
      } else {
        const user = data.user;
        if (user && user.email !== 'suryaputhran2006@gmail.com') {
          await supabase.auth.signOut();
          setBusy(false);
          setNote('Access denied. This account is not authorized to access the temple administration.');
        } else {
          setBusy(false);
          nav('/admin/dashboard');
        }
      }
    } catch (err) {
      setBusy(false);
      setNote('An unexpected error occurred. Please try again.');
    }
  };

  return (
    <Page title="Admin Login">
      <form className="auth" onSubmit={submit}>
        <label style={{ display: 'grid', gap: '6px' }}>
          Email
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            placeholder="admin@example.com"
          />
        </label>
        <label style={{ display: 'grid', gap: '6px', position: 'relative' }}>
          Password
          <input
            type={showPassword ? 'text' : 'password'}
            value={pass}
            onChange={e => setPass(e.target.value)}
            required
            placeholder="••••••••"
            style={{ paddingRight: '55px' }}
          />
          <button
            type="button"
            onClick={() => setShowPassword(s => !s)}
            style={{
              position: 'absolute',
              right: '12px',
              bottom: '10px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '12px',
              color: 'var(--gold)',
              fontWeight: 'bold'
            }}
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </label>
        {note && <p className="notice">{note}</p>}
        <button className="button gold" disabled={busy} type="submit">
          <Lock /> {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </Page>
  );
}

export function Dashboard() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [tab, setTab] = useState<'dashboard' | 'bookings' | 'vazhipadus' | 'programs' | 'calendar' | 'gallery' | 'income' | 'expenses' | 'summary'>('dashboard');
  const [loading, setLoading] = useState(true);
  
  const nav = useNavigate();

  // Data states
  const [bookings, setBookings] = useState<BookingDb[]>([]);
  const [vazhipadusList, setVazhipadusList] = useState<VazhipaduDb[]>([]);
  const [programsList, setProgramsList] = useState<ProgramDb[]>([]);
  const [calendarEventsList, setCalendarEventsList] = useState<CalendarEventDb[]>([]);
  const [galleryItemsList, setGalleryItemsList] = useState<GalleryItemDb[]>([]);
  
  // Separate Income and Expenses states
  const [incomeEntries, setIncomeEntries] = useState<IncomeEntryDb[]>([]);
  const [expenseEntries, setExpenseEntries] = useState<ExpenseEntryDb[]>([]);

  // Stats state
  const [stats, setStats] = useState({
    todayBookings: 0,
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0
  });

  // UI action states
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled'>('all');
  const [expandedBooking, setExpandedBooking] = useState<string | null>(null);
  const [bookingNotes, setBookingNotes] = useState('');
  const [editingPrice, setEditingPrice] = useState<{ [key: string]: number }>({});
  
  // Secure screenshot viewer
  const [screenshotUrl, setScreenshotUrl] = useState<string>('');
  const [loadingScreenshot, setLoadingScreenshot] = useState(false);

  // Calendar form states
  const [calDate, setCalDate] = useState('');
  const [calTitle, setCalTitle] = useState('');
  const [calTitleMl, setCalTitleMl] = useState('');
  const [calTime, setCalTime] = useState('');
  const [calDesc, setCalDesc] = useState('');
  const [calType, setCalType] = useState('general');

  // Gallery form states
  const [gallTitle, setGallTitle] = useState('');
  const [gallDesc, setGallDesc] = useState('');
  const [gallType, setGallType] = useState<'photo' | 'video'>('photo');
  const [gallFile, setGallFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Income form states
  const [incName, setIncName] = useState('');
  const [incCategory, setIncCategory] = useState('vazhipadu');
  const [incAmount, setIncAmount] = useState('');
  const [incDate, setIncDate] = useState(new Date().toISOString().split('T')[0]);
  const [incDesc, setIncDesc] = useState('');
  const [incReceipt, setIncReceipt] = useState<File | null>(null);
  const [loggingIncome, setLoggingIncome] = useState(false);

  // Expense form states
  const [expName, setExpName] = useState('');
  const [expCategory, setExpCategory] = useState('materials');
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState(new Date().toISOString().split('T')[0]);
  const [expDesc, setExpDesc] = useState('');
  const [expBill, setExpBill] = useState<File | null>(null);
  const [loggingExpense, setLoggingExpense] = useState(false);

  // Financial summary filters
  const [sumMonth, setSumMonth] = useState('all');
  const [sumYear, setSumYear] = useState('all');
  const [sumCategory, setSumCategory] = useState('all');

  useEffect(() => {
    if (!supabase) {
      setAllowed(false);
      setCheckingAuth(false);
      nav('/admin/login');
      return;
    }
    
    // Check current session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
        setAllowed(false);
        setCheckingAuth(false);
        nav('/admin/login');
        return;
      }
      
      const user = session.user;
      if (user.email !== 'suryaputhran2006@gmail.com') {
        await supabase!.auth.signOut();
        setAllowed(false);
        setCheckingAuth(false);
        nav('/admin/login', { state: { error: 'Access denied. This account is not authorized to access the temple administration.' } });
        return;
      }
      
      setAllowed(true);
      setCheckingAuth(false);
    });

    const { data: { subscription } } = supabase!.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        setAllowed(false);
        nav('/admin/login');
      } else if (session) {
        const user = session.user;
        if (user.email !== 'suryaputhran2006@gmail.com') {
          await supabase!.auth.signOut();
          setAllowed(false);
          nav('/admin/login', { state: { error: 'Access denied. This account is not authorized to access the temple administration.' } });
        } else {
          setAllowed(true);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [nav]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [bookingsData, vazhiData, progData, calData, gallData, incomeData, expenseData] = await Promise.all([
        fetchBookings(),
        fetchVazhipadus(true),
        fetchPrograms(true),
        fetchCalendarEvents(),
        fetchGalleryItems(true),
        fetchIncomeEntries(),
        fetchExpenseEntries()
      ]);

      setBookings(bookingsData);
      setVazhipadusList(vazhiData);
      setProgramsList(progData);
      setCalendarEventsList(calData);
      setGalleryItemsList(gallData);
      setIncomeEntries(incomeData);
      setExpenseEntries(expenseData);

      const totalInc = incomeData.reduce((sum, e) => sum + Number(e.amount), 0);
      const totalExp = expenseData.reduce((sum, e) => sum + Number(e.amount), 0);

      const today = new Date().toISOString().split('T')[0];
      const todayBks = bookingsData.filter(b => b.created_at.startsWith(today)).length;
      const totalBks = bookingsData.length;
      const pendingBks = bookingsData.filter(b => b.booking_status === 'pending').length;
      const confirmedBks = bookingsData.filter(b => b.booking_status === 'confirmed').length;

      setStats({
        todayBookings: todayBks,
        totalBookings: totalBks,
        pendingBookings: pendingBks,
        confirmedBookings: confirmedBks,
        totalIncome: totalInc,
        totalExpenses: totalExp,
        balance: totalInc - totalExp
      });
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (allowed) {
      loadDashboardData();
    }
  }, [allowed]);

  // Booking Actions
  const toggleExpandBooking = async (id: string, proofPath: string | null) => {
    if (expandedBooking === id) {
      setExpandedBooking(null);
      setScreenshotUrl('');
    } else {
      setExpandedBooking(id);
      const b = bookings.find(x => x.id === id);
      setBookingNotes(b?.admin_note || '');
      setScreenshotUrl('');

      if (proofPath) {
        setLoadingScreenshot(true);
        try {
          const url = await getPaymentProofUrl(proofPath);
          setScreenshotUrl(url);
        } catch (err) {
          console.error('Error creating signed proof URL:', err);
        } finally {
          setLoadingScreenshot(false);
        }
      }
    }
  };

  const handleBookingVerify = async (id: string, verifyStatus: 'verified' | 'rejected') => {
    try {
      await updateBookingStatus(id, { payment_status: verifyStatus });
      loadDashboardData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error updating payment status');
    }
  };

  const handleBookingStatusChange = async (id: string, newStatus: 'pending' | 'confirmed' | 'completed' | 'cancelled') => {
    try {
      // If we confirm the booking, let's also auto-verify payment just in case, or keep separate
      const updates: any = { booking_status: newStatus };
      if (newStatus === 'confirmed') {
        updates.payment_status = 'verified';
      }
      await updateBookingStatus(id, updates);
      loadDashboardData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error updating booking status');
    }
  };

  const handleSaveNotes = async (id: string) => {
    try {
      await updateBookingStatus(id, { admin_note: bookingNotes });
      alert('Notes saved successfully');
      loadDashboardData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error saving notes');
    }
  };

  // Offering Actions
  const handlePriceChange = (id: string, val: string) => {
    const num = Number(val);
    if (!isNaN(num)) {
      setEditingPrice(prev => ({ ...prev, [id]: num }));
    }
  };

  const handleSavePrice = async (id: string) => {
    const price = editingPrice[id];
    if (price !== undefined) {
      try {
        await updateVazhipadu(id, { amount: price });
        alert('Price updated successfully');
        loadDashboardData();
      } catch (err) {
        alert(err instanceof Error ? err.message : 'Error updating price');
      }
    }
  };

  const handleToggleVazhipadu = async (id: string, currentStatus: boolean) => {
    try {
      await updateVazhipadu(id, { is_active: !currentStatus });
      loadDashboardData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error toggling offering');
    }
  };

  // Program Actions
  const handleToggleProgram = async (id: string, currentStatus: boolean) => {
    try {
      await updateProgramStatus(id, !currentStatus);
      loadDashboardData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error toggling program');
    }
  };

  // Calendar Actions
  const handleAddCalendarEvent = async (e: FormEvent) => {
    e.preventDefault();
    if (!calDate || !calTitle) return alert('Date and English Title are required');
    try {
      await createCalendarEvent({
        event_date: calDate,
        title: calTitle,
        title_ml: calTitleMl || null,
        event_time: calTime || null,
        description: calDesc || null,
        event_type: calType
      });
      alert('Event added successfully');
      setCalDate('');
      setCalTitle('');
      setCalTitleMl('');
      setCalTime('');
      setCalDesc('');
      setCalType('general');
      loadDashboardData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error adding event');
    }
  };

  const handleDeleteCalendarEvent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    try {
      await deleteCalendarEvent(id);
      loadDashboardData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error deleting event');
    }
  };

  // Gallery Actions
  const handleAddGalleryItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!gallTitle) return alert('Title is required');
    if (!gallFile) return alert('Please select a media file');
    
    setUploading(true);
    try {
      const { publicUrl, storagePath } = await uploadMedia(gallFile);
      await createGalleryItem({
        title: gallTitle,
        description: gallDesc || null,
        media_type: gallType,
        storage_path: publicUrl,
        published: true
      });
      
      alert('Gallery item uploaded successfully');
      setGallTitle('');
      setGallDesc('');
      setGallType('photo');
      setGallFile(null);
      
      const fileInput = document.getElementById('gallFileInput') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
      loadDashboardData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error uploading gallery item');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteGalleryItem = async (id: string, storagePath: string) => {
    if (!confirm('Are you sure you want to delete this media item?')) return;
    try {
      await deleteGalleryItem(id, storagePath);
      loadDashboardData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error deleting item');
    }
  };

  // Income Actions
  const handleAddIncome = async (e: FormEvent) => {
    e.preventDefault();
    const amt = Number(incAmount);
    if (!incName || isNaN(amt) || amt <= 0) return alert('Please enter valid name and amount');

    setLoggingIncome(true);
    try {
      let receiptPath = null;
      if (incReceipt) {
        receiptPath = await uploadIncomeReceipt(incReceipt);
      }

      await createIncomeEntry({
        income_name: incName,
        category: incCategory,
        amount: amt,
        income_date: incDate,
        description: incDesc,
        receipt_path: receiptPath
      });

      alert('Income logged successfully');
      setIncName('');
      setIncAmount('');
      setIncDesc('');
      setIncReceipt(null);
      const fileInput = document.getElementById('incReceiptInput') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
      loadDashboardData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error logging income');
    } finally {
      setLoggingIncome(false);
    }
  };

  // Expense Actions
  const handleAddExpense = async (e: FormEvent) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!expName || isNaN(amt) || amt <= 0) return alert('Please enter valid name and amount');

    setLoggingExpense(true);
    try {
      let billPath = null;
      if (expBill) {
        billPath = await uploadExpenseBill(expBill);
      }

      await createExpenseEntry({
        expense_name: expName,
        category: expCategory,
        amount: amt,
        expense_date: expDate,
        description: expDesc,
        bill_path: billPath
      });

      alert('Expense logged successfully');
      setExpName('');
      setExpAmount('');
      setExpDesc('');
      setExpBill(null);
      const fileInput = document.getElementById('expBillInput') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      loadDashboardData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error logging expense');
    } finally {
      setLoggingExpense(false);
    }
  };

  const handleViewReceipt = async (path: string) => {
    try {
      const url = await getIncomeReceiptUrl(path);
      window.open(url, '_blank');
    } catch (err) {
      alert('Error fetching receipt link');
    }
  };

  const handleViewBill = async (path: string) => {
    try {
      const url = await getExpenseBillUrl(path);
      window.open(url, '_blank');
    } catch (err) {
      alert('Error fetching bill link');
    }
  };

  // Filters for Bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      const matchesSearch =
        b.devotee_name.toLowerCase().includes(search.toLowerCase()) ||
        b.booking_reference.toLowerCase().includes(search.toLowerCase()) ||
        b.phone.includes(search);
      const matchesStatus = statusFilter === 'all' ? true : b.booking_status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  // Financial filtering calculations
  const filteredIncome = useMemo(() => {
    return incomeEntries.filter(e => {
      const date = new Date(e.income_date);
      const matchesMonth = sumMonth === 'all' ? true : (date.getMonth() + 1) === Number(sumMonth);
      const matchesYear = sumYear === 'all' ? true : date.getFullYear() === Number(sumYear);
      const matchesCat = sumCategory === 'all' ? true : e.category === sumCategory;
      return matchesMonth && matchesYear && matchesCat;
    });
  }, [incomeEntries, sumMonth, sumYear, sumCategory]);

  const filteredExpenses = useMemo(() => {
    return expenseEntries.filter(e => {
      const date = new Date(e.expense_date);
      const matchesMonth = sumMonth === 'all' ? true : (date.getMonth() + 1) === Number(sumMonth);
      const matchesYear = sumYear === 'all' ? true : date.getFullYear() === Number(sumYear);
      const matchesCat = sumCategory === 'all' ? true : e.category === sumCategory;
      return matchesMonth && matchesYear && matchesCat;
    });
  }, [expenseEntries, sumMonth, sumYear, sumCategory]);

  const sumTotalIncome = useMemo(() => filteredIncome.reduce((s, x) => s + Number(x.amount), 0), [filteredIncome]);
  const sumTotalExpenses = useMemo(() => filteredExpenses.reduce((s, x) => s + Number(x.amount), 0), [filteredExpenses]);

  if (checkingAuth) return <Page title="Dashboard"><p style={{ textAlign: 'center', margin: '40px' }}>Verifying credentials…</p></Page>;
  
  if (!allowed) {
    return (
      <Page title="Restricted">
        <p className="intro">
          This area is available only to authorised temple administrators. Database policies also enforce this requirement.
        </p>
        <Link className="button gold" to="/admin/login">
          Admin login
        </Link>
      </Page>
    );
  }

  return (
    <Page title="Admin Dashboard">
      <style>{`
        .dash-nav-link {
          cursor: pointer;
          padding: 8px 12px;
          border-radius: 4px;
          transition: all 0.2s;
          opacity: 0.8;
          display: block;
        }
        .dash-nav-link:hover {
          background: rgba(200, 155, 60, 0.15);
          opacity: 1;
        }
        .dash-nav-link.active {
          background: var(--gold);
          color: #260606 !important;
          font-weight: 700;
          opacity: 1;
        }
        .dash-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 15px;
          font-size: 13px;
        }
        .dash-table th, .dash-table td {
          border: 1px solid #ead9b1;
          padding: 10px;
          text-align: left;
        }
        .dash-table th {
          background: #4a0e0e;
          color: #fff1cb;
        }
        .dash-btn {
          padding: 4px 8px;
          font-size: 11px;
          border-radius: 3px;
          border: none;
          cursor: pointer;
        }
        .dash-btn.confirm { background: #d4edda; color: #155724; }
        .dash-btn.complete { background: #cce5ff; color: #004085; }
        .dash-btn.cancel { background: #f8d7da; color: #721c24; }
        .dash-form {
          display: grid;
          gap: 12px;
          background: #fffdf5;
          border: 1px solid #d6b66d;
          padding: 18px;
          border-radius: 4px;
          margin-top: 15px;
        }
        .status-badge {
          display: inline-block;
          padding: 3px 6px;
          border-radius: 3px;
          font-size: 11px;
          font-weight: bold;
        }
        .status-badge.verified { background: #d4edda; color: #155724; }
        .status-badge.pending { background: #fff3cd; color: #856404; }
        .status-badge.rejected { background: #f8d7da; color: #721c24; }
      `}</style>

      <div className="dash">
        <aside>
          <b>Temple Admin</b>
          <a className={tab === 'dashboard' ? 'dash-nav-link active' : 'dash-nav-link'} onClick={() => setTab('dashboard')}>
            Dashboard
          </a>
          <a className={tab === 'bookings' ? 'dash-nav-link active' : 'dash-nav-link'} onClick={() => setTab('bookings')}>
            Bookings
          </a>
          <a className={tab === 'vazhipadus' ? 'dash-nav-link active' : 'dash-nav-link'} onClick={() => setTab('vazhipadus')}>
            Vazhipadus
          </a>
          <a className={tab === 'programs' ? 'dash-nav-link active' : 'dash-nav-link'} onClick={() => setTab('programs')}>
            Programs
          </a>
          <a className={tab === 'calendar' ? 'dash-nav-link active' : 'dash-nav-link'} onClick={() => setTab('calendar')}>
            Calendar
          </a>
          <a className={tab === 'gallery' ? 'dash-nav-link active' : 'dash-nav-link'} onClick={() => setTab('gallery')}>
            Gallery
          </a>
          <a className={tab === 'income' ? 'dash-nav-link active' : 'dash-nav-link'} onClick={() => setTab('income')}>
            Temple Income
          </a>
          <a className={tab === 'expenses' ? 'dash-nav-link active' : 'dash-nav-link'} onClick={() => setTab('expenses')}>
            Temple Expenses
          </a>
          <a className={tab === 'summary' ? 'dash-nav-link active' : 'dash-nav-link'} onClick={() => setTab('summary')}>
            Financial Summary
          </a>
          <button
            onClick={async () => {
              await supabase?.auth.signOut();
              window.location.reload();
            }}
            className="button outline"
            style={{ marginTop: '20px', width: '100%', padding: '6px' }}
          >
            Sign Out
          </button>
        </aside>

        <div>
          {loading && tab === 'dashboard' ? (
            <p>Loading dashboard metrics…</p>
          ) : (
            <>
              {tab === 'dashboard' && (
                <div>
                  <div className="metrics">
                    <article>
                      <small>Today’s Bookings</small>
                      <strong>{stats.todayBookings}</strong>
                    </article>
                    <article>
                      <small>Total Bookings</small>
                      <strong>{stats.totalBookings}</strong>
                    </article>
                    <article>
                      <small>Pending Bookings</small>
                      <strong>{stats.pendingBookings}</strong>
                    </article>
                    <article>
                      <small>Confirmed Bookings</small>
                      <strong>{stats.confirmedBookings}</strong>
                    </article>
                    <article>
                      <small>Total Income</small>
                      <strong>{money(stats.totalIncome)}</strong>
                    </article>
                    <article>
                      <small>Total Expenses</small>
                      <strong>{money(stats.totalExpenses)}</strong>
                    </article>
                    <article style={{ border: '2px solid var(--gold)' }}>
                      <small>Current Balance</small>
                      <strong style={{ color: stats.balance >= 0 ? '#155724' : '#721c24' }}>{money(stats.balance)}</strong>
                    </article>
                  </div>
                  <article className="info-card" style={{ marginTop: '20px' }}>
                    <h3>Secure Admin Dashboard</h3>
                    <p>
                      Welcome to the Narayathiri Sree Bhagavathi Temple administration panel. Here you can manage bookings,
                      offerings, finances, gallery media, and calendar programs. All database records are secured with
                      Row Level Security (RLS).
                    </p>
                  </article>
                </div>
              )}

              {tab === 'bookings' && (
                <div>
                  <h3>Bookings Management</h3>
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '15px', flexWrap: 'wrap' }}>
                    <input
                      placeholder="Search devotee, reference, phone..."
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      style={{ flex: 1, padding: '8px' }}
                    />
                    <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)}>
                      <option value="all">All Statuses</option>
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <div className="table-wrap">
                    <table className="dash-table">
                      <thead>
                        <tr>
                          <th>Reference</th>
                          <th>Devotee Name</th>
                          <th>Star</th>
                          <th>Phone</th>
                          <th>Total Amount</th>
                          <th>Payment</th>
                          <th>Booking</th>
                          <th>Pooja Date/Time</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredBookings.map(b => (
                          <Fragment key={b.id}>
                            <tr>
                              <td>
                                <button
                                  onClick={() => toggleExpandBooking(b.id, b.payment_proof_path)}
                                  style={{
                                    fontWeight: 'bold',
                                    color: 'var(--maroon)',
                                    border: 'none',
                                    background: 'none',
                                    padding: 0,
                                    cursor: 'pointer'
                                  }}
                                >
                                  {b.booking_reference} {expandedBooking === b.id ? '▲' : '▼'}
                                </button>
                              </td>
                              <td>{b.devotee_name}</td>
                              <td>{b.nakshatra}</td>
                              <td>{b.phone}</td>
                              <td>{money(b.total_amount)}</td>
                              <td>
                                <span className={`status-badge ${b.payment_status}`}>
                                  {b.payment_status.toUpperCase()}
                                </span>
                              </td>
                              <td>
                                <span
                                  style={{
                                    padding: '3px 6px',
                                    borderRadius: '3px',
                                    fontSize: '11px',
                                    fontWeight: 'bold',
                                    background:
                                      b.booking_status === 'confirmed'
                                        ? '#d4edda'
                                        : b.booking_status === 'completed'
                                        ? '#cce5ff'
                                        : b.booking_status === 'cancelled'
                                        ? '#f8d7da'
                                        : '#fff3cd',
                                    color:
                                      b.booking_status === 'confirmed'
                                        ? '#155724'
                                        : b.booking_status === 'completed'
                                        ? '#004085'
                                        : b.booking_status === 'cancelled'
                                        ? '#721c24'
                                        : '#856404'
                                  }}
                                >
                                  {b.booking_status.toUpperCase()}
                                </span>
                              </td>
                              <td>
                                <small>
                                  {new Date(b.booking_date).toLocaleDateString('en-IN')}
                                  <br />
                                  {b.booking_time}
                                </small>
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '5px' }}>
                                  {b.booking_status === 'pending' && (
                                    <button className="dash-btn confirm" onClick={() => handleBookingStatusChange(b.id, 'confirmed')}>
                                      Confirm
                                    </button>
                                  )}
                                  {b.booking_status === 'confirmed' && (
                                    <button className="dash-btn complete" onClick={() => handleBookingStatusChange(b.id, 'completed')}>
                                      Complete
                                    </button>
                                  )}
                                  {b.booking_status !== 'cancelled' && b.booking_status !== 'completed' && (
                                    <button className="dash-btn cancel" onClick={() => handleBookingStatusChange(b.id, 'cancelled')}>
                                      Cancel
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                            {expandedBooking === b.id && (
                              <tr>
                                <td colSpan={9} style={{ background: '#fffdf9', padding: '15px' }}>
                                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                    <div>
                                      <strong>Selected offerings:</strong>
                                      <div style={{ display: 'grid', gap: '4px', marginTop: '6px' }}>
                                        {b.booking_items?.map(item => (
                                          <div
                                            key={item.id}
                                            style={{
                                              display: 'flex',
                                              justifyContent: 'space-between',
                                              maxWidth: '350px',
                                              fontSize: '12px',
                                              borderBottom: '1px dotted #ead9b1',
                                              paddingBottom: '2px'
                                            }}
                                          >
                                            <span>
                                              - {item.vazhipadus?.name} ({item.vazhipadus?.name_ml}) x {item.quantity}
                                            </span>
                                            <strong>{money(item.total_amount)}</strong>
                                          </div>
                                        ))}
                                      </div>
                                      <div style={{ marginTop: '15px' }}>
                                        <strong>Email:</strong> {b.email}
                                      </div>
                                      <div style={{ marginTop: '15px' }}>
                                        <strong>UPI / Payment verification:</strong>
                                        <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                                          <button className="dash-btn confirm" onClick={() => handleBookingVerify(b.id, 'verified')}>Verify Payment</button>
                                          <button className="dash-btn cancel" onClick={() => handleBookingVerify(b.id, 'rejected')}>Reject Payment</button>
                                        </div>
                                      </div>
                                      <div style={{ marginTop: '15px' }}>
                                        <label style={{ display: 'grid', gap: '4px', width: '100%', maxWidth: '400px' }}>
                                          <strong>Admin notes:</strong>
                                          <div style={{ display: 'flex', gap: '8px' }}>
                                            <input
                                              value={bookingNotes}
                                              onChange={e => setBookingNotes(e.target.value)}
                                              style={{ padding: '6px', flex: 1 }}
                                            />
                                            <button
                                              className="button gold"
                                              onClick={() => handleSaveNotes(b.id)}
                                              style={{ padding: '6px 12px', fontSize: '12px' }}
                                            >
                                              Save Notes
                                            </button>
                                          </div>
                                        </label>
                                      </div>
                                    </div>
                                    <div style={{ borderLeft: '1px dashed #ead9b1', paddingLeft: '20px' }}>
                                      <strong>Payment Receipt Screenshot:</strong>
                                      <div style={{ marginTop: '8px' }}>
                                        {loadingScreenshot ? (
                                          <p>Generating secure image URL…</p>
                                        ) : screenshotUrl ? (
                                          <a href={screenshotUrl} target="_blank" rel="noreferrer">
                                            <img
                                              src={screenshotUrl}
                                              alt="Devotee payment screenshot"
                                              style={{ maxWidth: '100%', maxHeight: '250px', border: '1px solid #d6b66d', objectFit: 'contain' }}
                                            />
                                            <br />
                                            <small style={{ color: 'var(--maroon)', textDecoration: 'underline' }}>Open full screen ↗</small>
                                          </a>
                                        ) : (
                                          <p style={{ color: '#721c24' }}>No payment receipt uploaded.</p>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'vazhipadus' && (
                <div>
                  <h3>Vazhipadu Offering Management</h3>
                  <div className="table-wrap">
                    <table className="dash-table">
                      <thead>
                        <tr>
                          <th>Name (ML)</th>
                          <th>Name (EN)</th>
                          <th>Program</th>
                          <th>Price (₹)</th>
                          <th>Active</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {vazhipadusList.map(v => (
                          <tr key={v.id}>
                            <td className="ml">{v.name_ml}</td>
                            <td>{v.name}</td>
                            <td>{programsList.find(p => p.id === v.program_id)?.name || 'General'}</td>
                            <td>
                              <input
                                type="number"
                                value={editingPrice[v.id] !== undefined ? editingPrice[v.id] : v.amount}
                                onChange={e => handlePriceChange(v.id, e.target.value)}
                                style={{ width: '80px', padding: '4px' }}
                              />
                            </td>
                            <td>
                              <span style={{ fontWeight: 'bold', color: v.is_active ? '#155724' : '#721c24' }}>
                                {v.is_active ? 'Yes' : 'No'}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                  className="button gold"
                                  onClick={() => handleSavePrice(v.id)}
                                  style={{ padding: '4px 8px', fontSize: '11px' }}
                                >
                                  Save Price
                                </button>
                                <button
                                  className="button outline"
                                  onClick={() => handleToggleVazhipadu(v.id, v.is_active)}
                                  style={{ padding: '4px 8px', fontSize: '11px' }}
                                >
                                  {v.is_active ? 'Deactivate' : 'Activate'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'programs' && (
                <div>
                  <h3>Programs / Pooja Subscriptions</h3>
                  <div className="table-wrap">
                    <table className="dash-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Program Name</th>
                          <th>Description</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {programsList.map(p => (
                          <tr key={p.id}>
                            <td>
                              <code style={{ fontSize: '10px' }}>{p.id}</code>
                            </td>
                            <td>
                              <strong>{p.name}</strong>
                            </td>
                            <td>{p.description}</td>
                            <td>
                              <span style={{ fontWeight: 'bold', color: p.is_active ? '#155724' : '#721c24' }}>
                                {p.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td>
                              <button
                                className="button outline"
                                onClick={() => handleToggleProgram(p.id, p.is_active)}
                                style={{ padding: '4px 8px', fontSize: '11px' }}
                              >
                                {p.is_active ? 'Deactivate' : 'Activate'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'calendar' && (
                <div>
                  <h3>Manage Temple Calendar Events</h3>
                  <form onSubmit={handleAddCalendarEvent} className="dash-form">
                    <strong>Add New Calendar Event</strong>
                    <div className="form-grid">
                      <label>
                        Event Date
                        <input type="date" value={calDate} onChange={e => setCalDate(e.target.value)} required />
                      </label>
                      <label>
                        Event Title (English)
                        <input value={calTitle} onChange={e => setCalTitle(e.target.value)} required />
                      </label>
                      <label>
                        Event Title (Malayalam)
                        <input value={calTitleMl} onChange={e => setCalTitleMl(e.target.value)} className="ml" />
                      </label>
                      <label>
                        Event Time (e.g. 5:30 PM)
                        <input value={calTime} onChange={e => setCalTime(e.target.value)} placeholder="Optional" />
                      </label>
                      <label>
                        Event Type
                        <select value={calType} onChange={e => setCalType(e.target.value)}>
                          <option value="general">General Pooja</option>
                          <option value="festival">Festival</option>
                          <option value="special">Special Observance</option>
                        </select>
                      </label>
                    </div>
                    <label>
                      Description
                      <input value={calDesc} onChange={e => setCalDesc(e.target.value)} placeholder="Event details..." />
                    </label>
                    <button className="button gold" style={{ maxWidth: '200px' }}>
                      <Plus /> Add Event
                    </button>
                  </form>

                  <h4 style={{ marginTop: '25px' }}>Existing Events</h4>
                  <div className="table-wrap">
                    <table className="dash-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Title (EN)</th>
                          <th>Title (ML)</th>
                          <th>Time</th>
                          <th>Description</th>
                          <th>Type</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {calendarEventsList.map(e => (
                          <tr key={e.id}>
                            <td>{new Date(e.event_date).toLocaleDateString('en-IN')}</td>
                            <td>{e.title}</td>
                            <td className="ml">{e.title_ml || '—'}</td>
                            <td>{e.event_time || '—'}</td>
                            <td>{e.description || '—'}</td>
                            <td>{e.event_type}</td>
                            <td>
                              <button
                                onClick={() => handleDeleteCalendarEvent(e.id)}
                                style={{ color: '#721c24', background: 'none', border: 'none', cursor: 'pointer' }}
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'gallery' && (
                <div>
                  <h3>Temple Gallery Management</h3>
                  <form onSubmit={handleAddGalleryItem} className="dash-form">
                    <strong>Upload New Gallery Image / Video</strong>
                    <div className="form-grid">
                      <label>
                        Media Title
                        <input value={gallTitle} onChange={e => setGallTitle(e.target.value)} required />
                      </label>
                      <label>
                        Description
                        <input value={gallDesc} onChange={e => setGallDesc(e.target.value)} />
                      </label>
                      <label>
                        Media Type
                        <select value={gallType} onChange={e => setGallType(e.target.value as any)}>
                          <option value="photo">Photo</option>
                          <option value="video">Video</option>
                        </select>
                      </label>
                      <label>
                        Select Media File
                        <input
                          id="gallFileInput"
                          type="file"
                          accept={gallType === 'photo' ? 'image/*' : 'video/*'}
                          onChange={e => setGallFile(e.target.files ? e.target.files[0] : null)}
                          required
                        />
                      </label>
                    </div>
                    <button className="button gold" disabled={uploading} style={{ maxWidth: '200px' }}>
                      <Upload /> {uploading ? 'Uploading…' : 'Upload Media'}
                    </button>
                  </form>

                  <h4 style={{ marginTop: '25px' }}>Existing Media Items</h4>
                  <div className="table-wrap">
                    <table className="dash-table">
                      <thead>
                        <tr>
                          <th>Media preview</th>
                          <th>Title</th>
                          <th>Description</th>
                          <th>Type</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {galleryItemsList.map(item => (
                          <tr key={item.id}>
                            <td>
                              {item.storage_path ? (
                                item.media_type === 'photo' ? (
                                  <img src={item.storage_path} alt={item.title} style={{ width: '60px', height: '40px', objectFit: 'cover' }} />
                                ) : (
                                  <div
                                    style={{
                                      width: '60px',
                                      height: '40px',
                                      background: '#170404',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center'
                                    }}
                                  >
                                    🎥
                                  </div>
                                )
                              ) : (
                                '🪔'
                              )}
                            </td>
                            <td>{item.title}</td>
                            <td>{item.description || '—'}</td>
                            <td>{item.media_type.toUpperCase()}</td>
                            <td>
                              <button
                                onClick={() => handleDeleteGalleryItem(item.id, item.storage_path)}
                                style={{ color: '#721c24', background: 'none', border: 'none', cursor: 'pointer' }}
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'income' && (
                <div>
                  <h3>Temple Income Ledger</h3>
                  <form onSubmit={handleAddIncome} className="dash-form">
                    <strong>Log Income Record</strong>
                    <div className="form-grid">
                      <label>
                        Income Name
                        <input value={incName} onChange={e => setIncName(e.target.value)} required placeholder="e.g. Festival Donation" />
                      </label>
                      <label>
                        Category
                        <select value={incCategory} onChange={e => setIncCategory(e.target.value)}>
                          <option value="vazhipadu">Vazhipadu Collection</option>
                          <option value="donation">Donation</option>
                          <option value="festival">Festival Donation</option>
                          <option value="annadanam">Annadanam Donation</option>
                          <option value="other">Other Income</option>
                        </select>
                      </label>
                      <label>
                        Amount (₹)
                        <input type="number" value={incAmount} onChange={e => setIncAmount(e.target.value)} required />
                      </label>
                      <label>
                        Income Date
                        <input type="date" value={incDate} onChange={e => setIncDate(e.target.value)} required />
                      </label>
                      <label>
                        Upload Receipt (Optional)
                        <input id="incReceiptInput" type="file" accept="image/*,application/pdf" onChange={e => setIncReceipt(e.target.files ? e.target.files[0] : null)} style={{ border: 'none', background: 'transparent', padding: 0 }} />
                      </label>
                    </div>
                    <label>
                      Description / Payer details
                      <input value={incDesc} onChange={e => setIncDesc(e.target.value)} placeholder="Name of payer, context..." required />
                    </label>
                    <button className="button gold" disabled={loggingIncome} style={{ maxWidth: '200px' }}>
                      <Plus /> {loggingIncome ? 'Logging…' : 'Log Income'}
                    </button>
                  </form>

                  <h4 style={{ marginTop: '25px' }}>Logged Income Items</h4>
                  <div className="table-wrap">
                    <table className="dash-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Income Source</th>
                          <th>Category</th>
                          <th>Description</th>
                          <th>Amount</th>
                          <th>Receipt File</th>
                        </tr>
                      </thead>
                      <tbody>
                        {incomeEntries.map(entry => (
                          <tr key={entry.id}>
                            <td>{new Date(entry.income_date).toLocaleDateString('en-IN')}</td>
                            <td><strong>{entry.income_name}</strong></td>
                            <td>{entry.category.toUpperCase()}</td>
                            <td>{entry.description}</td>
                            <td>{money(entry.amount)}</td>
                            <td>
                              {entry.receipt_path ? (
                                <button onClick={() => handleViewReceipt(entry.receipt_path!)} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', border: 'none', background: 'none', color: 'var(--maroon)', cursor: 'pointer', fontWeight: 'bold' }}>
                                  <FileText size={14} /> View Receipt
                                </button>
                              ) : (
                                'None'
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'expenses' && (
                <div>
                  <h3>Temple Expenditure Ledger</h3>
                  <form onSubmit={handleAddExpense} className="dash-form">
                    <strong>Log Expense Record</strong>
                    <div className="form-grid">
                      <label>
                        Expense Name
                        <input value={expName} onChange={e => setExpName(e.target.value)} required placeholder="e.g. Pooja Materials purchase" />
                      </label>
                      <label>
                        Category
                        <select value={expCategory} onChange={e => setExpCategory(e.target.value)}>
                          <option value="flowers">Flowers</option>
                          <option value="oil">Oil</option>
                          <option value="electricity">Electricity</option>
                          <option value="materials">Pooja Materials</option>
                          <option value="cleaning">Cleaning</option>
                          <option value="festival">Festival Decoration</option>
                          <option value="maintenance">Maintenance</option>
                          <option value="other">Other Expenses</option>
                        </select>
                      </label>
                      <label>
                        Amount (₹)
                        <input type="number" value={expAmount} onChange={e => setExpAmount(e.target.value)} required />
                      </label>
                      <label>
                        Expense Date
                        <input type="date" value={expDate} onChange={e => setExpDate(e.target.value)} required />
                      </label>
                      <label>
                        Upload Bill / Voucher (Optional)
                        <input id="expBillInput" type="file" accept="image/*,application/pdf" onChange={e => setExpBill(e.target.files ? e.target.files[0] : null)} style={{ border: 'none', background: 'transparent', padding: 0 }} />
                      </label>
                    </div>
                    <label>
                      Description / Vendor details
                      <input value={expDesc} onChange={e => setExpDesc(e.target.value)} placeholder="Vendor name, bill description..." required />
                    </label>
                    <button className="button gold" disabled={loggingExpense} style={{ maxWidth: '200px' }}>
                      <Plus /> {loggingExpense ? 'Logging…' : 'Log Expense'}
                    </button>
                  </form>

                  <h4 style={{ marginTop: '25px' }}>Logged Expense Items</h4>
                  <div className="table-wrap">
                    <table className="dash-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Expense Destination</th>
                          <th>Category</th>
                          <th>Description</th>
                          <th>Amount</th>
                          <th>Invoice Bill</th>
                        </tr>
                      </thead>
                      <tbody>
                        {expenseEntries.map(entry => (
                          <tr key={entry.id}>
                            <td>{new Date(entry.expense_date).toLocaleDateString('en-IN')}</td>
                            <td><strong>{entry.expense_name}</strong></td>
                            <td>{entry.category.toUpperCase()}</td>
                            <td>{entry.description}</td>
                            <td>{money(entry.amount)}</td>
                            <td>
                              {entry.bill_path ? (
                                <button onClick={() => handleViewBill(entry.bill_path!)} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', border: 'none', background: 'none', color: 'var(--maroon)', cursor: 'pointer', fontWeight: 'bold' }}>
                                  <FileText size={14} /> View Bill
                                </button>
                              ) : (
                                'None'
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'summary' && (
                <div>
                  <h3>Detailed Financial Summary</h3>
                  
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', background: '#fffdf5', border: '1px solid #d6b66d', padding: '15px', borderRadius: '4px', flexWrap: 'wrap' }}>
                    <label style={{ flex: 1, minWidth: '150px' }}>
                      Filter Month
                      <select value={sumMonth} onChange={e => setSumMonth(e.target.value)}>
                        <option value="all">All Months</option>
                        {Array.from({ length: 12 }, (_, i) => (
                          <option key={i} value={String(i + 1)}>
                            {new Date(2026, i, 1).toLocaleString('en-IN', { month: 'long' })}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label style={{ flex: 1, minWidth: '150px' }}>
                      Filter Year
                      <select value={sumYear} onChange={e => setSumYear(e.target.value)}>
                        <option value="all">All Years</option>
                        <option value="2026">2026</option>
                        <option value="2027">2027</option>
                      </select>
                    </label>
                    <label style={{ flex: 1, minWidth: '150px' }}>
                      Filter Category
                      <select value={sumCategory} onChange={e => setSumCategory(e.target.value)}>
                        <option value="all">All Categories</option>
                        <optgroup label="Income Categories">
                          <option value="vazhipadu">Vazhipadu Collection</option>
                          <option value="donation">Donation</option>
                          <option value="festival">Festival Donation</option>
                          <option value="annadanam">Annadanam Donation</option>
                        </optgroup>
                        <optgroup label="Expense Categories">
                          <option value="flowers">Flowers</option>
                          <option value="oil">Oil</option>
                          <option value="electricity">Electricity</option>
                          <option value="materials">Pooja Materials</option>
                          <option value="cleaning">Cleaning</option>
                          <option value="festival">Festival Decoration</option>
                          <option value="maintenance">Maintenance</option>
                          <option value="other">Other Expenses</option>
                        </optgroup>
                      </select>
                    </label>
                  </div>

                  <div className="metrics" style={{ marginBottom: '20px' }}>
                    <article>
                      <small>Filtered Income</small>
                      <strong style={{ color: '#155724' }}>{money(sumTotalIncome)}</strong>
                    </article>
                    <article>
                      <small>Filtered Expenses</small>
                      <strong style={{ color: '#721c24' }}>{money(sumTotalExpenses)}</strong>
                    </article>
                    <article style={{ border: '2px solid var(--gold)' }}>
                      <small>Filtered Net Balance</small>
                      <strong style={{ color: (sumTotalIncome - sumTotalExpenses) >= 0 ? '#155724' : '#721c24' }}>
                        {money(sumTotalIncome - sumTotalExpenses)}
                      </strong>
                    </article>
                  </div>

                  <article className="info-card">
                    <h4>Income breakdown (by filtered items)</h4>
                    <div style={{ display: 'grid', gap: '8px', marginTop: '10px' }}>
                      {['vazhipadu', 'donation', 'festival', 'annadanam', 'other'].map(cat => {
                        const total = filteredIncome
                          .filter(e => e.category === cat)
                          .reduce((sum, e) => sum + Number(e.amount), 0);
                        return (
                          <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dotted #ead9b1' }}>
                            <span>{cat.toUpperCase()}</span>
                            <strong>{money(total)}</strong>
                          </div>
                        );
                      })}
                    </div>
                  </article>

                  <article className="info-card" style={{ marginTop: '20px' }}>
                    <h4>Expense breakdown (by filtered items)</h4>
                    <div style={{ display: 'grid', gap: '8px', marginTop: '10px' }}>
                      {['flowers', 'oil', 'electricity', 'materials', 'cleaning', 'festival', 'maintenance', 'other'].map(cat => {
                        const total = filteredExpenses
                          .filter(e => e.category === cat)
                          .reduce((sum, e) => sum + Number(e.amount), 0);
                        return (
                          <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dotted #ead9b1' }}>
                            <span>{cat.toUpperCase()}</span>
                            <strong>{money(total)}</strong>
                          </div>
                        );
                      })}
                    </div>
                  </article>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Page>
  );
}
