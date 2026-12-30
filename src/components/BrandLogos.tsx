import React from 'react';

interface BrandLogoProps {
  className?: string;
}

export const InstagramLogoSvg: React.FC<BrandLogoProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 48 48"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="rr-ig-grad" cx="30%" cy="107%" r="150%">
        <stop offset="0%" stopColor="#fdf497" />
        <stop offset="5%" stopColor="#fdf497" />
        <stop offset="45%" stopColor="#fd5949" />
        <stop offset="60%" stopColor="#d6249f" />
        <stop offset="90%" stopColor="#285AEB" />
      </radialGradient>
    </defs>
    <rect x="2" y="2" width="44" height="44" rx="12" fill="url(#rr-ig-grad)" />
    <rect x="11" y="11" width="26" height="26" rx="7.5" stroke="#ffffff" strokeWidth="3.2" />
    <circle cx="24" cy="24" r="6.2" stroke="#ffffff" strokeWidth="3.2" />
    <circle cx="32" cy="16" r="2.1" fill="#ffffff" />
  </svg>
);

export const TelegramLogoSvg: React.FC<BrandLogoProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 48 48"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="rr-tg-grad" x1="24" y1="2" x2="24" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2AABEE" />
        <stop offset="100%" stopColor="#229ED9" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="22" fill="url(#rr-tg-grad)" />
    <path
      d="M11.6 23.6L34.7 14.7C35.8 14.3 36.7 15 36.4 16.5L32.4 35.1C32.1 36.4 31.3 36.7 30.2 36.1L24.1 31.6L21.1 34.4C20.8 34.8 20.5 35 19.9 35L20.3 28.8L31.6 18.6C32.1 18.2 31.5 17.9 30.8 18.3L16.9 27.1L10.9 25.2C9.6 24.8 9.6 23.9 11.6 23.6Z"
      fill="#ffffff"
    />
  </svg>
);

export const WhatsAppLogoSvg: React.FC<BrandLogoProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 48 48"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="rr-wa-grad" x1="24" y1="2" x2="24" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#25D366" />
        <stop offset="100%" stopColor="#128C7E" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="44" height="44" rx="12" fill="url(#rr-wa-grad)" />
    <path
      d="M24 10.5C16.6 10.5 10.6 16.4 10.6 23.7C10.6 26.2 11.3 28.5 12.5 30.6L10.5 37.5L17.6 35.6C19.6 36.6 21.7 37.1 24 37.1C31.4 37.1 37.4 31.1 37.4 23.8C37.4 16.4 31.4 10.5 24 10.5Z"
      fill="none"
      stroke="#ffffff"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    <path
      d="M19.4 17.5C19 17.5 18.4 17.7 17.9 18.2C17.4 18.7 16.3 19.7 16.3 21.9C16.3 24.1 17.9 26.2 18.1 26.5C18.3 26.8 21.2 31.4 25.7 33.1C29.4 34.5 30.2 34.2 31 34.1C31.8 34 33.6 33.1 33.9 32.1C34.2 31.1 34.2 30.3 34.1 30.1C34 29.9 33.7 29.8 33.2 29.6C32.8 29.4 30.5 28.3 30.1 28.1C29.7 27.9 29.4 27.9 29.1 28.3C28.8 28.8 27.9 29.8 27.7 30.1C27.4 30.4 27.1 30.4 26.7 30.2C26.2 30 24.8 29.5 23.1 28C21.8 26.8 20.9 25.3 20.7 24.9C20.5 24.4 20.7 24.2 20.9 24C21.1 23.8 21.4 23.4 21.6 23.1C21.8 22.8 21.9 22.6 22 22.3C22.2 22 22.1 21.7 22 21.5C21.9 21.3 21 19 20.6 18.1C20.3 17.5 19.9 17.5 19.4 17.5Z"
      fill="#ffffff"
    />
  </svg>
);

export const GlobeLogoSvg: React.FC<BrandLogoProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 48 48"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="rr-web-grad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#06B6D4" />
        <stop offset="50%" stopColor="#3B82F6" />
        <stop offset="100%" stopColor="#6366F1" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="44" height="44" rx="12" fill="url(#rr-web-grad)" />
    <circle cx="24" cy="24" r="13" stroke="#ffffff" strokeWidth="2.6" />
    <ellipse cx="24" cy="24" rx="6.2" ry="13" stroke="#ffffff" strokeWidth="2.4" />
    <line x1="11.5" y1="24" x2="36.5" y2="24" stroke="#ffffff" strokeWidth="2.4" />
    <path d="M13.5 17.2C16.5 19.1 20.1 20 24 20C27.9 20 31.5 19.1 34.5 17.2" stroke="#ffffff" strokeWidth="2.1" />
    <path d="M13.5 30.8C16.5 28.9 20.1 28 24 28C27.9 28 31.5 28.9 34.5 30.8" stroke="#ffffff" strokeWidth="2.1" />
  </svg>
);
