import React from 'react';
import { StudioIcon3D } from './StudioIcon3D';
import {
  InstagramLogoSvg,
  TelegramLogoSvg,
  WhatsAppLogoSvg,
} from './BrandLogos';
import type { StudioIconKey } from '../utils/studioIcons3d';

export interface AppSuiteItem {
  name: string;
  subtitle: string;
  domain?: string;
  isLive: boolean;
  iconKey: StudioIconKey;
}

export const APP_SUITE_ITEMS: AppSuiteItem[] = [
  {
    name: 'JobReady CV',
    subtitle: 'Resume & CV Maker',
    domain: 'jobready-resume-cv-maker.web.app',
    isLive: true,
    iconKey: 'app_jobready',
  },
  {
    name: 'PurePDF Scanner',
    subtitle: 'Offline PDF & Scan',
    domain: 'purepdf-offline-pdf-scan-72f70.web.app',
    isLive: true,
    iconKey: 'app_purepdf',
  },
  {
    name: 'Royal Vault',
    subtitle: 'Calculator & Vault',
    domain: 'calculator-royal-vault.web.app',
    isLive: true,
    iconKey: 'app_royalvault',
  },
  {
    name: 'RR Digital Seva',
    subtitle: 'Sarkari Yojana & Citizen Hub',
    domain: 'rr-digital-seva.web.app',
    isLive: true,
    iconKey: 'app_digitalseva',
  },
  {
    name: 'Stylish Fonts & Nickname Generator',
    subtitle: 'Fancy Text & Bio',
    domain: 'stylish-fonts-nicknames.web.app',
    isLive: true,
    iconKey: 'app_stylishfonts',
  },
  {
    name: 'BillBook: GST & Udhaar Khata',
    subtitle: 'Billing & Ledger',
    domain: 'billbook-gst-udhaar-khata.web.app',
    isLive: true,
    iconKey: 'app_billbook',
  },
  {
    name: 'Royal Ludo: Apex Edition',
    subtitle: '3D Board Game',
    isLive: false,
    iconKey: 'app_royalludo',
  },
  {
    name: 'AstroVani: Desi Tarot & Kundli AI',
    subtitle: 'Desi Tarot & Kundli Guide',
    isLive: false,
    iconKey: 'app_astrovani',
  },
  {
    name: 'RR QuickTools Hub',
    subtitle: 'Offline Utilities & Packs',
    isLive: false,
    iconKey: 'app_quicktools',
  },
  {
    name: 'Royal Guard: 3D Smart Lock',
    subtitle: '3D Voice & PIN Lock',
    isLive: false,
    iconKey: 'app_royalguard',
  },
];

export const OFFICIAL_LINKS = {
  website: 'https://rr-tech-labs.web.app/',
  instagram: 'https://www.instagram.com/rrtech_labs_official?avpt=M2Roa2lvM2JwbW0x',
  telegram: 'https://t.me/rrtechlabs_official',
  whatsapp: 'https://whatsapp.com/channel/0029VbAJ6Hf7j6gE2eUF6a2Z',
} as const;

export const WEBSITE_LAPTOP_PHOTO =
  '/src/assets/images/social_website_laptop_1798643610561.jpg';

export type SocialChannelId = 'website' | 'instagram' | 'telegram' | 'whatsapp';

export interface SocialChannelItem {
  id: SocialChannelId;
  name: string;
  subtitle: string;
  cta: string;
  href: string;
  accentClass: string;
  pillGradientClass: string;
}

export const SOCIAL_CHANNELS: SocialChannelItem[] = [
  {
    id: 'website',
    name: 'Website',
    subtitle: 'rr-tech-labs.web.app',
    cta: 'Open ↗',
    href: OFFICIAL_LINKS.website,
    accentClass: 'from-cyan-600/20 via-blue-600/15 to-indigo-600/20 border-cyan-500/35 hover:border-cyan-400',
    pillGradientClass: 'from-cyan-500 via-blue-500 to-indigo-600 shadow-[0_0_12px_rgba(6,182,212,0.4)]',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    subtitle: '@rrtech_labs_official',
    cta: 'Follow ↗',
    href: OFFICIAL_LINKS.instagram,
    accentClass: 'from-pink-600/20 via-purple-600/15 to-orange-500/20 border-pink-500/35 hover:border-pink-400',
    pillGradientClass: 'from-pink-500 via-purple-500 to-orange-500 shadow-[0_0_12px_rgba(236,72,153,0.4)]',
  },
  {
    id: 'telegram',
    name: 'Telegram Channel',
    subtitle: 't.me/rrtechlabs_official',
    cta: 'Join ↗',
    href: OFFICIAL_LINKS.telegram,
    accentClass: 'from-sky-500/20 via-blue-600/15 to-indigo-600/20 border-sky-400/35 hover:border-sky-300',
    pillGradientClass: 'from-sky-400 via-blue-500 to-indigo-500 shadow-[0_0_12px_rgba(56,189,248,0.4)]',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Channel',
    subtitle: 'RR Tech Labs Updates',
    cta: 'Join ↗',
    href: OFFICIAL_LINKS.whatsapp,
    accentClass: 'from-emerald-500/20 via-green-600/15 to-teal-600/20 border-emerald-400/35 hover:border-emerald-300',
    pillGradientClass: 'from-emerald-500 via-green-500 to-teal-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]',
  },
];

export const SocialBrandMark: React.FC<{ id: SocialChannelId; className?: string }> = ({
  id,
  className = 'w-11 h-11',
}) => {
  switch (id) {
    case 'website':
      return (
        <img
          src={WEBSITE_LAPTOP_PHOTO}
          alt="Website"
          className={`${className} rounded-xl object-cover block`}
          draggable={false}
        />
      );
    case 'instagram':
      return <InstagramLogoSvg className={className} />;
    case 'telegram':
      return <TelegramLogoSvg className={className} />;
    case 'whatsapp':
      return <WhatsAppLogoSvg className={className} />;
  }
};

interface HubSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HubSheet: React.FC<HubSheetProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="RR Tech Labs Hub"
      className="fixed inset-0 z-50 bg-black/82 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full max-w-md bg-[#0a0a0f]/95 border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Sheet Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 via-purple-600 to-sky-500 flex items-center justify-center font-black text-white shadow-lg text-sm shrink-0">
              RR
            </div>
            <div>
              <h2 className="text-sm font-bold text-white leading-tight">RR Tech Labs Hub</h2>
              <span className="text-[11px] text-slate-400">Official Studio Ecosystem</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Hub"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center transition-colors text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content in Exact Order: 1) What's New -> 2) Official Social Channels -> 3) App Suite */}
        <div className="overflow-y-auto p-5 space-y-5 flex-1">
          {/* 1) What's New */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider theme-gradient-text">
              1. What's New
            </h3>
            <div className="relative rounded-2xl p-[1.5px] overflow-hidden shadow-[0_0_18px_rgba(34,211,238,0.16)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 w-[560px] h-[560px] animate-conic-border"
                style={{
                  background:
                    'conic-gradient(from 0deg, #22d3ee, #10b981, #fbbf24, #ec4899, #818cf8, #22d3ee)',
                }}
              />
              <div className="relative rounded-[14.5px] bg-[#0b0d14]/96 p-3.5 text-xs space-y-2 leading-relaxed font-medium">
                <p className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-teal-300 bg-clip-text text-transparent">
                  • Offline background color replacement (Pure White &amp; Royal Blue) on HTML5 Canvas.
                </p>
                <p className="bg-gradient-to-r from-emerald-300 via-amber-300 to-yellow-200 bg-clip-text text-transparent">
                  • Studio-lit portrait frame with toggleable Rule of Thirds facial grid &amp; Eye/Chin guides.
                </p>
                <p className="bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent">
                  • Exact 20KB/50KB binary-search compressor and 300 DPI A4 / 4x6 print sheets.
                </p>
              </div>
            </div>
          </section>

          {/* 2) Official Social Channels */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider theme-gradient-text">
              2. Official Social Channels
            </h3>
            <div className="space-y-2">
              {SOCIAL_CHANNELS.map((ch) => (
                <a
                  key={ch.id}
                  href={ch.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r ${ch.accentClass} border transition-all gap-2`}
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

          {/* 3) RR Tech Labs App Suite */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider theme-gradient-text">
                3. RR Tech Labs App Suite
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
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <StudioIcon3D iconKey={app.iconKey} alt={app.name} sizeClass="w-11 h-11" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{app.name}</div>
                        <div className="text-[10px] text-slate-400 truncate">{app.subtitle} · {app.domain}</div>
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
                      <StudioIcon3D iconKey={app.iconKey} alt={app.name} sizeClass="w-11 h-11" />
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
        </div>

        {/* Bottom Footer Row */}
        <div className="px-5 py-3 border-t border-white/10 bg-black/70 flex items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] text-slate-400 truncate">
            © 2026 RR Tech Labs • Passport Photo & Exam Form Resizer
          </span>
          <button
            type="button"
            onClick={onClose}
            className="shiny-3d-btn px-4 py-1.5 rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 text-white text-xs font-bold shrink-0"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
