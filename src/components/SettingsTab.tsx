import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Mail, Send, Trash2, X, ShieldCheck } from 'lucide-react';
import { StudioIcon3D } from './StudioIcon3D';
import { SlidingToggle } from './SlidingToggle';
import { WhatsAppLogoSvg } from './BrandLogos';
import { APP_SUITE_ITEMS, SOCIAL_CHANNELS, SocialBrandMark } from './HubSheet';
import type { Language, TranslationBundle } from '../i18n/translations';

const SUPPORT_HEADSET_PHOTO =
  '/src/assets/images/support_studio_headset_1798643611328.jpg';
const TICKET_SLIP_PHOTO =
  '/src/assets/images/ticket_slip_pen_1798643610793.jpg';

const QUALITY_PRESETS = [
  { id: 'full-hd', label: 'Full HD', value: 95 },
  { id: 'balanced', label: 'Balanced', value: 80 },
  { id: 'exam-compact', label: 'Exam Compact', value: 60 },
] as const;

interface BatteryStatusInfo {
  supported: boolean;
  levelPct: number | null;
  charging: boolean | null;
}

interface StoredTicket {
  id: string;
  issueType: string;
  subject: string;
  details: string;
  createdAt: string;
}

const TICKETS_STORAGE_KEY = 'rr_passport_tickets';
const ISSUE_TYPES = ['Bug Report', 'Feature Request', 'Display / UI', 'General Help'] as const;

interface SettingsTabProps {
  t: TranslationBundle;
  lang: Language;
  setLang: (l: Language) => void;
  defaultQualityPref: number;
  setDefaultQualityPref: (v: number) => void;
  defaultDopToggle: boolean;
  setDefaultDopToggle: (v: boolean) => void;
  hapticEnabled: boolean;
  setHapticEnabled: (v: boolean) => void;
  neonGlowPct: number;
  setNeonGlowPct: (v: number) => void;
  showInstallToast: boolean;
  onInstallClick: () => void;
  onClearLocalData: () => void;
  onTriggerHaptic: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  t,
  lang,
  setLang,
  defaultQualityPref,
  setDefaultQualityPref,
  defaultDopToggle,
  setDefaultDopToggle,
  hapticEnabled,
  setHapticEnabled,
  neonGlowPct,
  setNeonGlowPct,
  showInstallToast,
  onInstallClick,
  onClearLocalData,
  onTriggerHaptic,
}) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);
  const [isTicketOpen, setIsTicketOpen] = useState(false);
  const [issueType, setIssueType] = useState<string>('Bug Report');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDetails, setTicketDetails] = useState('');
  const [savedToast, setSavedToast] = useState(false);
  const [toastText, setToastText] = useState('Saved successfully');
  const [ticketError, setTicketError] = useState('');
  const [showSavedTickets, setShowSavedTickets] = useState(false);
  const [savedTickets, setSavedTickets] = useState<StoredTicket[]>(() => {
    try {
      const raw = localStorage.getItem(TICKETS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [battery, setBattery] = useState<BatteryStatusInfo>({
    supported: false,
    levelPct: null,
    charging: null,
  });

  useEffect(() => {
    let batteryManager: any = null;
    let isMounted = true;

    const updateBattery = (bm: any) => {
      if (!isMounted || !bm) return;
      setBattery({
        supported: true,
        levelPct: Math.round((bm.level ?? 1) * 100),
        charging: Boolean(bm.charging),
      });
    };

    const nav = navigator as Navigator & { getBattery?: () => Promise<any> };
    if (typeof nav.getBattery === 'function') {
      nav
        .getBattery()
        .then((bm) => {
          batteryManager = bm;
          updateBattery(bm);
          bm.addEventListener?.('levelchange', () => updateBattery(bm));
          bm.addEventListener?.('chargingchange', () => updateBattery(bm));
        })
        .catch(() => {
          if (isMounted) setBattery({ supported: false, levelPct: null, charging: null });
        });
    }

    return () => {
      isMounted = false;
      if (batteryManager) {
        batteryManager.onlevelchange = null;
        batteryManager.onchargingchange = null;
      }
    };
  }, []);

  const showSuccessToast = (msg = 'Saved successfully') => {
    setToastText(msg);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2600);
  };

  const handleCopyEmail = () => {
    onTriggerHaptic();
    navigator.clipboard?.writeText('royalrajawat247@gmail.com').catch(() => undefined);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleClearDataClick = () => {
    onTriggerHaptic();
    onClearLocalData();
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 2500);
  };

  const handleSaveTicket = () => {
    onTriggerHaptic();
    const subjectTrim = ticketSubject.trim();
    const detailsTrim = ticketDetails.trim();
    if (!subjectTrim || !detailsTrim) {
      setTicketError('Please enter both a subject and details.');
      return;
    }
    setTicketError('');
    const newTicket: StoredTicket = {
      id: `RR-${Date.now()}`,
      issueType,
      subject: subjectTrim,
      details: detailsTrim,
      createdAt: new Date().toISOString(),
    };
    const next = [newTicket, ...savedTickets].slice(0, 50);
    setSavedTickets(next);
    try {
      localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota failures
    }
    setTicketSubject('');
    setTicketDetails('');
    setIsTicketOpen(false);
    setShowSavedTickets(true);
    showSuccessToast('Saved successfully');
  };

  const handleDeleteTicket = (id: string) => {
    onTriggerHaptic();
    const next = savedTickets.filter((tk) => tk.id !== id);
    setSavedTickets(next);
    try {
      localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    showSuccessToast('Ticket deleted');
  };

  const handleSendSavedTicketEmail = (tk: StoredTicket) => {
    onTriggerHaptic();
    const subject = encodeURIComponent(`[${tk.issueType}] ${tk.subject}`);
    const body = encodeURIComponent(
      `Ticket ID: ${tk.id}\nIssue Type: ${tk.issueType}\nSubject: ${tk.subject}\n\nDetails:\n${tk.details}`
    );
    const mailtoLink = document.createElement('a');
    mailtoLink.href = `mailto:royalrajawat247@gmail.com?subject=${subject}&body=${body}`;
    document.body.appendChild(mailtoLink);
    mailtoLink.click();
    document.body.removeChild(mailtoLink);
  };

  const handleSendTicketEmail = () => {
    onTriggerHaptic();
    const subjText = ticketSubject.trim() || 'Passport Photo Resizer Support Request';
    const bodyText = ticketDetails.trim() || 'Hi RR Tech Labs team, I need help with: ';
    const subject = encodeURIComponent(`[${issueType}] ${subjText}`);
    const body = encodeURIComponent(
      `Issue Type: ${issueType}\nSubject: ${subjText}\n\nDetails:\n${bodyText}`
    );
    const mailtoLink = document.createElement('a');
    mailtoLink.href = `mailto:royalrajawat247@gmail.com?subject=${subject}&body=${body}`;
    document.body.appendChild(mailtoLink);
    mailtoLink.click();
    document.body.removeChild(mailtoLink);
  };

  return (
    <div className="space-y-3.5 relative">
      {/* Saved Toast */}
      {savedToast &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-full bg-emerald-600/95 border border-emerald-300/60 text-white text-xs font-bold shadow-[0_8px_24px_rgba(16,185,129,0.45)] flex items-center gap-2 whitespace-nowrap"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{toastText}</span>
          </div>,
          document.body
        )}

      {/* Card 1: App Controls */}
      <section className="smoked-glass-card rounded-2xl p-4 space-y-3.5" data-settings-card="app-controls">
        <h3 className="text-xs font-bold uppercase tracking-wider theme-gradient-text">
          {t.settingsTab.appControlsHeader}
        </h3>

        {/* Default Compression Quality — 3 Preset Boxes */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-200">
            <span>{t.settingsTab.defaultQuality}</span>
            <span className="font-mono font-bold text-amber-300">{defaultQualityPref}%</span>
          </div>
          <div
            role="radiogroup"
            aria-label={t.settingsTab.defaultQuality}
            className="grid grid-cols-3 gap-2"
          >
            {QUALITY_PRESETS.map((preset) => {
              const isSelected = defaultQualityPref === preset.value;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    onTriggerHaptic();
                    setDefaultQualityPref(preset.value);
                  }}
                  className={`py-2 px-1.5 rounded-xl border text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-br from-[#f97316]/30 to-[#ea580c]/25 border-amber-400 text-amber-100 shadow-[0_0_12px_rgba(249,115,22,0.35)]'
                      : 'bg-black/50 border-white/12 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div className="text-[11px] font-bold leading-tight whitespace-nowrap">
                    {preset.label}
                  </div>
                  <div className={`text-[10px] font-mono mt-0.5 ${isSelected ? 'text-amber-300' : 'text-slate-400'}`}>
                    {preset.value}%
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Enable Name & DOP Strip by Default Sliding Toggle */}
        <div className="flex items-center justify-between pt-2.5 border-t border-white/10 gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <StudioIcon3D iconKey="ctrl_sliders" alt="Default Strip" sizeClass="w-11 h-11" />
            <span className="text-xs font-medium text-slate-200 leading-snug">
              {t.settingsTab.defaultDopToggle}
            </span>
          </div>
          <SlidingToggle
            checked={defaultDopToggle}
            onChange={(val) => {
              onTriggerHaptic();
              setDefaultDopToggle(val);
            }}
            ariaLabel={t.settingsTab.defaultDopToggle}
          />
        </div>

        {/* Haptic Feedback Sliding Toggle */}
        <div className="flex items-center justify-between pt-2.5 border-t border-white/10 gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <StudioIcon3D iconKey="ctrl_haptics" alt="Haptic Feedback" sizeClass="w-11 h-11" />
            <span className="text-xs font-medium text-slate-200 leading-snug">
              {t.settingsTab.haptic}
            </span>
          </div>
          <SlidingToggle
            checked={hapticEnabled}
            onChange={(val) => {
              onTriggerHaptic();
              setHapticEnabled(val);
            }}
            ariaLabel={t.settingsTab.haptic}
          />
        </div>

        {/* Two-Segment EN / हिंदी Capsule Switch */}
        <div className="flex items-center justify-between pt-2.5 border-t border-white/10 gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <StudioIcon3D iconKey="ctrl_language" alt="Language" sizeClass="w-11 h-11" />
            <span className="text-xs font-medium text-slate-200 truncate">
              {t.settingsTab.language}
            </span>
          </div>
          <div
            role="group"
            aria-label={t.settingsTab.language}
            className="inline-flex items-center rounded-full bg-black/70 border border-white/15 p-0.5 shrink-0"
          >
            <button
              type="button"
              aria-pressed={lang === 'en'}
              onClick={() => {
                onTriggerHaptic();
                setLang('en');
              }}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                lang === 'en'
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-[0_0_12px_rgba(129,140,248,0.55)]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              aria-pressed={lang === 'hi'}
              onClick={() => {
                onTriggerHaptic();
                setLang('hi');
              }}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                lang === 'hi'
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-[0_0_12px_rgba(129,140,248,0.55)]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              हिंदी
            </button>
          </div>
        </div>

        {/* Share on WhatsApp */}
        <div className="pt-2.5 border-t border-white/10">
          <a
            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
              'Create exact 20KB/50KB passport photos & A4 8/12 print sheets offline with Passport Photo & Exam Form Resizer by RR Tech Labs! 100% Free & Zero Login.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onTriggerHaptic}
            className="shiny-3d-btn flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-emerald-600/30 to-teal-700/30 border border-emerald-500/35 hover:border-emerald-400 text-white"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 shadow-lg">
                <WhatsAppLogoSvg className="w-full h-full" />
              </div>
              <span className="text-xs font-bold">{t.settingsTab.shareApp}</span>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-white px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 border border-white/25 shadow-[0_0_12px_rgba(16,185,129,0.35)] shrink-0">
              <span>Share ↗</span>
            </span>
          </a>
        </div>

        {/* Clickable 1-Tap Install Button */}
        <div className="pt-2.5 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => {
              onTriggerHaptic();
              onInstallClick();
            }}
            className="shiny-3d-btn w-full flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-sky-600/30 to-indigo-700/30 border border-sky-500/40 text-white cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <StudioIcon3D iconKey="ctrl_install" alt="Install App" sizeClass="w-11 h-11" />
              <span className="text-xs font-bold truncate">{t.settingsTab.installApp}</span>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg theme-pill border shrink-0">
              Install
            </span>
          </button>
          {showInstallToast && (
            <div className="text-[11px] text-sky-200 bg-sky-500/15 border border-sky-500/35 rounded-xl px-3 py-2">
              {t.settingsTab.installTip}
            </div>
          )}
        </div>

        {/* Neon Glow Intensity Slider (0% to 200%, default 160%) */}
        <div className="pt-2.5 border-t border-white/10 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <StudioIcon3D iconKey="ctrl_glow" alt="Neon Glow" sizeClass="w-11 h-11" />
              <span className="text-xs font-medium text-slate-200">{t.settingsTab.neonGlow}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-amber-300">{neonGlowPct}%</span>
              <button
                type="button"
                onClick={() => {
                  onTriggerHaptic();
                  setNeonGlowPct(160);
                }}
                className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-200 border border-white/15 cursor-pointer"
              >
                {t.settingsTab.resetGlow}
              </button>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={200}
            step={5}
            value={neonGlowPct}
            onChange={(e) => setNeonGlowPct(Number(e.target.value))}
            className="w-full accent-orange-500 cursor-pointer"
          />
        </div>
      </section>

      {/* Card 2: Official Social Channels */}
      <section className="smoked-glass-card rounded-2xl p-4 space-y-3" data-settings-card="social-channels">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider theme-gradient-text">
              Official Social Channels
            </h3>
            <p className="text-[11px] text-slate-400">Official Social Networks</p>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 shrink-0 whitespace-nowrap">
            <ShieldCheck className="w-3 h-3 shrink-0" />
            <span>Verified ↗</span>
          </span>
        </div>

        <div className="space-y-2">
          {SOCIAL_CHANNELS.map((ch) => (
            <a
              key={ch.id}
              href={ch.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onTriggerHaptic}
              className={`shiny-3d-btn flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r ${ch.accentClass} border gap-2`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl shrink-0 shadow-lg overflow-hidden">
                  <SocialBrandMark id={ch.id} className="w-full h-full" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{ch.name}</div>
                  <div className="text-[11px] text-slate-300 truncate">{ch.subtitle}</div>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full text-white bg-gradient-to-r ${ch.pillGradientClass} border border-white/25 shrink-0 whitespace-nowrap`}
              >
                <SocialBrandMark id={ch.id} className="w-3.5 h-3.5 rounded-sm" />
                <span>{ch.cta}</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Card 3: RR Tech Labs • 24/7 Support */}
      <section className="smoked-glass-card rounded-2xl p-4 space-y-3" data-settings-card="support-desk">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={SUPPORT_HEADSET_PHOTO}
              alt="RR Tech Labs 24/7 Support"
              className="w-11 h-11 rounded-xl object-cover border border-white/15 shrink-0 shadow-lg"
              draggable={false}
            />
            <div className="min-w-0">
              <h3 className="text-xs font-bold text-white leading-tight truncate">
                RR Tech Labs • 24/7 Support
              </h3>
              <p className="text-[11px] text-slate-400 truncate">Help &amp; Complaint Desk</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-300 bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1 rounded-full shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Active</span>
          </span>
        </div>

        {/* Email display bar */}
        <div className="bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-center">
          <span className="text-xs font-mono font-bold text-amber-200 whitespace-nowrap select-all">
            royalrajawat247@gmail.com
          </span>
        </div>

        {/* Side-by-side Copy Email + Send Email */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="shiny-3d-btn flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-black/55 hover:bg-white/10 border border-white/20 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
          >
            {copiedEmail ? (
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            )}
            <span>{copiedEmail ? t.settingsTab.copiedEmail : 'Copy Email'}</span>
          </button>
          <a
            href="mailto:royalrajawat247@gmail.com"
            onClick={onTriggerHaptic}
            className="shiny-3d-btn flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#f97316] to-[#ea580c] border border-amber-300/40 shadow-[0_0_16px_rgba(249,115,22,0.4)] text-xs font-bold text-white whitespace-nowrap"
          >
            <Mail className="w-3.5 h-3.5 shrink-0" />
            <span>Send Email</span>
          </a>
        </div>

        {/* Bottom Row: Instant Ticket Desk */}
        <div className="flex items-center justify-between gap-2.5 bg-white/[0.04] border border-white/10 rounded-xl p-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={TICKET_SLIP_PHOTO}
              alt="Instant Ticket Desk"
              className="w-11 h-11 rounded-xl object-cover border border-white/15 shrink-0 shadow-lg"
              draggable={false}
            />
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">Instant Ticket Desk</div>
              <div className="text-[10px] text-slate-400 truncate">
                Save locally &amp; send via email
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onTriggerHaptic();
              setTicketError('');
              setIsTicketOpen(true);
            }}
            className="shiny-3d-btn px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500/25 to-orange-600/25 hover:from-amber-500/40 hover:to-orange-600/40 border border-amber-400/50 text-[11px] font-bold text-amber-200 cursor-pointer shrink-0 whitespace-nowrap"
          >
            Report Issue
          </button>
        </div>

        {/* Saved Tickets Viewer & Manager */}
        <div className="bg-black/45 border border-white/10 rounded-xl overflow-hidden">
          <button
            type="button"
            aria-expanded={showSavedTickets}
            onClick={() => {
              onTriggerHaptic();
              setShowSavedTickets((prev) => !prev);
            }}
            className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-white/[0.04] transition-colors"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[11px] font-bold text-slate-200">Saved Tickets</span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200">
                {savedTickets.length}
              </span>
            </div>
            <span
              className="css-chevron-10 transition-transform"
              style={{ transform: showSavedTickets ? 'rotate(225deg)' : 'rotate(45deg)' }}
              aria-hidden="true"
            />
          </button>
          {showSavedTickets && (
            <div className="px-3 pb-3 pt-2 border-t border-white/10 space-y-2">
              {savedTickets.length === 0 ? (
                <p className="text-[11px] text-slate-400 text-center py-2">
                  No tickets saved yet. Tap Report Issue above to create one locally.
                </p>
              ) : (
                savedTickets.map((tk) => (
                  <div
                    key={tk.id}
                    className="bg-white/[0.04] border border-white/10 rounded-xl p-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-200">
                        {tk.issueType}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {new Date(tk.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-white leading-snug">{tk.subject}</div>
                    <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-3">
                      {tk.details}
                    </p>
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSendSavedTicketEmail(tk)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-[10px] font-bold text-sky-200 cursor-pointer"
                      >
                        <Mail className="w-3 h-3" />
                        <span>Email</span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ticket ${tk.subject}`}
                        onClick={() => handleDeleteTicket(tk.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-[10px] font-bold text-rose-200 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>

      {/* Card 4: RR Tech Labs App Suite */}
      <section className="smoked-glass-card rounded-2xl p-4 space-y-2.5" data-settings-card="app-suite">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider theme-gradient-text">
            {t.settingsTab.appSuiteTitle}
          </h3>
          <span className="text-[11px] font-mono font-bold bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
            6 / 6 Live
          </span>
        </div>

        <div className="space-y-2">
          {APP_SUITE_ITEMS.map((app) =>
            app.isLive && app.domain ? (
              <a
                key={app.name}
                href={`https://${app.domain}/`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onTriggerHaptic}
                className="shiny-3d-btn flex items-center justify-between p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <StudioIcon3D iconKey={app.iconKey} alt={app.name} sizeClass="w-12 h-12" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{app.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {app.subtitle} · {app.domain}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg border shrink-0 whitespace-nowrap theme-pill">
                  Live ↗
                </span>
              </a>
            ) : (
              <div
                key={app.name}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/10"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <StudioIcon3D iconKey={app.iconKey} alt={app.name} sizeClass="w-12 h-12" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{app.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">{app.subtitle}</div>
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-amber-300 bg-amber-500/15 px-2.5 py-1 rounded-lg border border-amber-500/30 shrink-0 whitespace-nowrap">
                  Coming Soon
                </span>
              </div>
            )
          )}
        </div>
      </section>

      {/* Legal, Trust & Company Disclosure Hub (All Collapsed by Default, 10px CSS Chevrons) */}
      <section className="smoked-glass-card rounded-2xl p-4 space-y-2" data-settings-card="legal-hub">
        <h3 className="text-xs font-bold uppercase tracking-wider theme-gradient-text pb-1">
          {t.settingsTab.disclosureHubTitle}
        </h3>

        {/* 100% On-Device Privacy Policy */}
        <details className="studio-details bg-white/[0.03] border border-white/10 rounded-xl overflow-hidden">
          <summary className="px-3 py-2.5 flex items-center justify-between gap-3 cursor-pointer select-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <StudioIcon3D iconKey="ctrl_privacy" alt="Privacy Policy" sizeClass="w-11 h-11" />
              <span className="text-xs font-bold text-white truncate">
                {t.settingsTab.privacyPolicy}
              </span>
            </div>
            <span className="css-chevron-10" aria-hidden="true" />
          </summary>
          <div className="px-3 pb-3 pt-2 border-t border-white/10 space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
            <p>{t.settingsTab.privacyText1}</p>
            <p>{t.settingsTab.privacyText2}</p>
            <p>{t.settingsTab.privacyText3}</p>
            <p>{t.settingsTab.privacyText4}</p>
          </div>
        </details>

        {/* Terms & Conditions */}
        <details className="studio-details bg-white/[0.03] border border-white/10 rounded-xl overflow-hidden">
          <summary className="px-3 py-2.5 flex items-center justify-between gap-3 cursor-pointer select-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <StudioIcon3D iconKey="ctrl_terms" alt="Terms & Conditions" sizeClass="w-11 h-11" />
              <span className="text-xs font-bold text-white truncate">Terms &amp; Conditions</span>
            </div>
            <span className="css-chevron-10" aria-hidden="true" />
          </summary>
          <div className="px-3 pb-3 pt-2 border-t border-white/10 space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
            <p>
              Passport Photo &amp; Exam Form Resizer is provided 100% free for personal, educational, and exam portal preparation by RR Tech Labs without watermarks or login walls.
            </p>
            <p>
              You retain full ownership of every photo, signature, and print sheet processed locally on your device.
            </p>
          </div>
        </details>

        {/* Disclaimer */}
        <details className="studio-details bg-white/[0.03] border border-white/10 rounded-xl overflow-hidden">
          <summary className="px-3 py-2.5 flex items-center justify-between gap-3 cursor-pointer select-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <StudioIcon3D iconKey="ctrl_disclaimer" alt="Disclaimer" sizeClass="w-11 h-11" />
              <span className="text-xs font-bold text-white truncate">Disclaimer</span>
            </div>
            <span className="css-chevron-10" aria-hidden="true" />
          </summary>
          <div className="px-3 pb-3 pt-2 border-t border-white/10 space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
            <p>
              This independent utility tool by RR Tech Labs is not affiliated with SSC, UPSC, UP Police, IBPS, NSDL, or any government authority. Always verify the final portal instructions before submitting your form.
            </p>
          </div>
        </details>

        {/* Data Safety & Clear Local Data */}
        <details className="studio-details bg-white/[0.03] border border-white/10 rounded-xl overflow-hidden">
          <summary className="px-3 py-2.5 flex items-center justify-between gap-3 cursor-pointer select-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <StudioIcon3D iconKey="ctrl_datasafety" alt="Data Safety" sizeClass="w-11 h-11" />
              <span className="text-xs font-bold text-white truncate">
                Data Safety &amp; Clear Local Data
              </span>
            </div>
            <span className="css-chevron-10" aria-hidden="true" />
          </summary>
          <div className="px-3 pb-3 pt-2 border-t border-white/10 space-y-2.5 text-[11px] text-slate-300 leading-relaxed">
            <p>
              Zero photos are collected or uploaded. Only your theme, language, neon glow, and quality preferences are stored locally on this device.
            </p>
            <button
              type="button"
              onClick={handleClearDataClick}
              className="shiny-3d-btn flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-rose-600/25 hover:bg-rose-600/40 border border-rose-500/40 text-xs font-bold text-rose-200 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Local Data &amp; Reset Preferences</span>
            </button>
            {clearedNotice && (
              <div className="text-center text-emerald-300 font-semibold">
                Local preferences cleared &amp; reset to defaults.
              </div>
            )}
          </div>
        </details>

        {/* About RR Tech Labs (v3.0 badge + Multi-Color Gradient Pills with Inline Brand SVGs) */}
        <details className="studio-details bg-white/[0.03] border border-white/10 rounded-xl overflow-hidden">
          <summary className="px-3 py-2.5 flex items-center justify-between gap-3 cursor-pointer select-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <StudioIcon3D iconKey="ctrl_about" alt="About RR Tech Labs" sizeClass="w-11 h-11" />
              <span className="text-xs font-bold text-white truncate">About RR Tech Labs</span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full theme-pill border shrink-0">
                v3.0
              </span>
            </div>
            <span className="css-chevron-10" aria-hidden="true" />
          </summary>
          <div className="px-3 pb-3 pt-2 border-t border-white/10 space-y-2.5 text-[11px] text-slate-300 leading-relaxed">
            <p>
              RR Tech Labs builds fast, privacy-first offline utilities designed for Indian students, job applicants, and mobile productivity.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {SOCIAL_CHANNELS.map((ch) => (
                <a
                  key={ch.id}
                  href={ch.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-full text-white text-[11px] font-bold bg-gradient-to-r ${ch.pillGradientClass} border border-white/25 whitespace-nowrap`}
                >
                  <SocialBrandMark id={ch.id} className="w-4 h-4 rounded-sm shrink-0" />
                  <span>{ch.name === 'Telegram Channel' ? 'Telegram' : ch.name === 'WhatsApp Channel' ? 'WhatsApp' : ch.name} ↗</span>
                </a>
              ))}
            </div>
          </div>
        </details>

        {/* FAQs Accordion */}
        <details className="studio-details bg-white/[0.03] border border-white/10 rounded-xl overflow-hidden">
          <summary className="px-3 py-2.5 flex items-center justify-between gap-3 cursor-pointer select-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <StudioIcon3D iconKey="ctrl_faq" alt="FAQs" sizeClass="w-11 h-11" />
              <span className="text-xs font-bold text-white truncate">{t.settingsTab.faqs}</span>
            </div>
            <span className="css-chevron-10" aria-hidden="true" />
          </summary>
          <div className="px-3 pb-3 pt-2 border-t border-white/10 space-y-2">
            <details className="studio-details bg-black/40 border border-white/10 rounded-xl">
              <summary className="px-3 py-2 flex items-center justify-between gap-3 cursor-pointer text-xs font-semibold text-slate-100">
                <span>How does exact 20KB or 50KB compression work?</span>
                <span className="css-chevron-10" aria-hidden="true" />
              </summary>
              <p className="px-3 pb-2.5 pt-1.5 text-[11px] text-slate-300 leading-relaxed border-t border-white/10">
                The HTML5 Canvas engine runs a 6-step binary search across JPEG quality levels locally on your device until the exported file stays safely under your exact target KB.
              </p>
            </details>

            <details className="studio-details bg-black/40 border border-white/10 rounded-xl">
              <summary className="px-3 py-2 flex items-center justify-between gap-3 cursor-pointer text-xs font-semibold text-slate-100">
                <span>Are my passport photos uploaded to any server?</span>
                <span className="css-chevron-10" aria-hidden="true" />
              </summary>
              <p className="px-3 pb-2.5 pt-1.5 text-[11px] text-slate-300 leading-relaxed border-t border-white/10">
                Never. Cropping, Name &amp; DOP strip rendering, background color replacement, and A4 sheet PDF generation run 100% offline inside your device browser.
              </p>
            </details>

            <details className="studio-details bg-black/40 border border-white/10 rounded-xl">
              <summary className="px-3 py-2 flex items-center justify-between gap-3 cursor-pointer text-xs font-semibold text-slate-100">
                <span>How do I print A4 8 or 12 copies at a photo lab?</span>
                <span className="css-chevron-10" aria-hidden="true" />
              </summary>
              <p className="px-3 pb-2.5 pt-1.5 text-[11px] text-slate-300 leading-relaxed border-t border-white/10">
                Switch to the A4 Sheet tab, choose 8 or 12 copies, toggle A4 Sheet or 4x6 Lab format, and download the 300 DPI PDF or JPG sheet ready for printing.
              </p>
            </details>

            <details className="studio-details bg-black/40 border border-white/10 rounded-xl">
              <summary className="px-3 py-2 flex items-center justify-between gap-3 cursor-pointer text-xs font-semibold text-slate-100">
                <span>Does the 3D background drain battery?</span>
                <span className="css-chevron-10" aria-hidden="true" />
              </summary>
              <div className="px-3 pb-2.5 pt-2 border-t border-white/10 space-y-2">
                <div className="flex items-center gap-3 bg-black/60 border border-white/10 rounded-xl p-2">
                  <StudioIcon3D iconKey="faq_battery" alt="3D Battery Status" sizeClass="w-11 h-11" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-emerald-300">
                      {battery.supported && battery.levelPct !== null
                        ? `Battery ${battery.levelPct}% · ${
                            battery.charging ? 'Charging' : 'Discharging'
                          }`
                        : 'Auto-Pause Active'}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      DPR capped at 1.5 · Auto-paused when tab is hidden
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  The background canvas caps rendering at 1.5x devicePixelRatio, honors reduced-motion settings, and pauses animation loops whenever the browser tab is hidden.
                </p>
              </div>
            </details>
          </div>
        </details>
      </section>

      {/* Instant Ticket Desk Modal */}
      {isTicketOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Instant Ticket Desk"
            className="fixed inset-0 z-[60] bg-black/84 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div className="w-full max-w-sm bg-[#0b0b12]/95 border border-white/15 rounded-2xl p-4 space-y-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
              <div className="flex items-start justify-between border-b border-white/10 pb-2.5 gap-2">
                <div>
                  <h4 className="text-sm font-bold text-white leading-tight">Instant Ticket Desk</h4>
                  <span className="text-[11px] text-slate-400">
                    Saved locally on device • Zero login required
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsTicketOpen(false)}
                  aria-label="Close Instant Ticket Desk"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                {/* Issue Type 2x2 selectable pills */}
                <div>
                  <span className="text-[11px] font-semibold text-slate-300 block mb-1.5">
                    Issue Type
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {ISSUE_TYPES.map((typeLabel) => {
                      const active = issueType === typeLabel;
                      return (
                        <button
                          key={typeLabel}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            onTriggerHaptic();
                            setIssueType(typeLabel);
                          }}
                          className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                            active
                              ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                              : 'bg-black/50 border-white/12 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {typeLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label
                    htmlFor="rr-ticket-subject"
                    className="text-[11px] font-semibold text-slate-300 block mb-1"
                  >
                    Subject
                  </label>
                  <input
                    id="rr-ticket-subject"
                    type="text"
                    value={ticketSubject}
                    onChange={(e) => {
                      setTicketSubject(e.target.value);
                      if (ticketError) setTicketError('');
                    }}
                    placeholder="e.g. Photo size mismatch on exam form"
                    className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-amber-400"
                  />
                </div>

                {/* Details */}
                <div>
                  <label
                    htmlFor="rr-ticket-details"
                    className="text-[11px] font-semibold text-slate-300 block mb-1"
                  >
                    Details
                  </label>
                  <textarea
                    id="rr-ticket-details"
                    rows={3}
                    value={ticketDetails}
                    onChange={(e) => {
                      setTicketDetails(e.target.value);
                      if (ticketError) setTicketError('');
                    }}
                    placeholder="Tell us your device/app and what happened..."
                    className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-amber-400 resize-none"
                  />
                </div>

                {ticketError && (
                  <div className="text-[11px] text-rose-300 bg-rose-500/15 border border-rose-500/35 rounded-xl px-3 py-1.5">
                    {ticketError}
                  </div>
                )}

                {/* Bottom 2 buttons */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleSaveTicket}
                    className="shiny-3d-btn flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#f97316] to-[#ea580c] border border-amber-300/40 shadow-[0_0_14px_rgba(249,115,22,0.45)] text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>Save Ticket</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSendTicketEmail}
                    className="shiny-3d-btn flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-black/55 hover:bg-white/10 border border-white/20 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5 shrink-0 text-slate-300" />
                    <span>Send via Email</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
