import React, { useMemo } from 'react';
import { renderStudio3DIconDataUrl, type StudioIconKey } from '../utils/studioIcons3d';
import { InstagramLogoSvg, TelegramLogoSvg, WhatsAppLogoSvg } from './BrandLogos';

interface StudioIcon3DProps {
  iconKey: StudioIconKey | 'header_badge';
  alt: string;
  sizeClass?: string;
  className?: string;
}

const PHOTOGRAPHIC_ICON_MAP: Record<string, string> = {
  header_badge: '/src/assets/images/header_rr_badge_1798640420405.jpg',
  nav_photo: '/src/assets/images/pp_nav_photo_1798633423821.jpg',
  nav_a4: '/src/assets/images/pp_nav_a4_1798633424425.jpg',
  nav_tools: '/src/assets/images/pp_nav_tools_1798633422626.jpg',
  nav_settings: '/src/assets/images/pp_nav_settings_1798633423176.jpg',
  hero_zero_login: '/src/assets/images/hero_zero_login_padlock_1798640433854.jpg',
  hero_exact_kb: '/src/assets/images/vernier_caliper_film_1798632506453.jpg',
  hero_a4_print: '/src/assets/images/hero_a4_print_sheets_1798640434261.jpg',
  hero_on_device: '/src/assets/images/hero_on_device_smartphone_1798640446050.jpg',
  preset_passport: '/src/assets/images/passport_booklet_studio_1798632506541.jpg',
  preset_ssc: '/src/assets/images/preset_ssc_exam_1798640420233.jpg',
  preset_uppolice: '/src/assets/images/preset_uppolice_id_1798640420391.jpg',
  preset_signature: '/src/assets/images/preset_signature_ink_1798640419913.jpg',
  preset_thumb: '/src/assets/images/preset_thumb_pad_1798640433862.jpg',
  preset_pancard: '/src/assets/images/preset_pancard_id_1798640432551.jpg',
  preset_custom: '/src/assets/images/preset_custom_trimmer_1798640433687.jpg',
  ctrl_sliders: '/src/assets/images/ctrl_dop_stamp_roller_1798640446260.jpg',
  ctrl_haptics: '/src/assets/images/ctrl_haptics_button_macro_1798640446367.jpg',
  ctrl_language: '/src/assets/images/bg_replace_paper_rolls_1798640541560.jpg',
  ctrl_whatsapp: '/src/assets/images/social_whatsapp_logo_1798640459491.jpg',
  ctrl_install: '/src/assets/images/ctrl_install_phone_hand_1798640446831.jpg',
  ctrl_glow: '/src/assets/images/pp_neon_glow_1798633422184.jpg',
  ctrl_privacy: '/src/assets/images/privacy_policy_glass_1798640475061.jpg',
  ctrl_terms: '/src/assets/images/terms_conditions_book_1798640527144.jpg',
  ctrl_disclaimer: '/src/assets/images/disclaimer_utility_sign_1798640476283.jpg',
  ctrl_datasafety: '/src/assets/images/data_safety_shield_bolt_1798640541199.jpg',
  ctrl_about: '/src/assets/images/about_rr_labs_workspace_1798640540677.jpg',
  ctrl_faq: '/src/assets/images/camera_aperture_rr_1798632506285.jpg',
  faq_battery: '/src/assets/images/faq_battery_cell_macro_1798640540827.jpg',
  ctrl_support: '/src/assets/images/support_ticket_envelope_1798640542406.jpg',
  ctrl_crop: '/src/assets/images/dslr_lens_glass_1798632507006.jpg',
  ctrl_sig: '/src/assets/images/tools_sig_pen_1798640420972.jpg',
  ctrl_calc: '/src/assets/images/tools_dpi_ruler_1798640420294.jpg',
  social_instagram: '/src/assets/images/social_instagram_logo_1798640542075.jpg',
  social_telegram: '/src/assets/images/social_telegram_logo_1798640446642.jpg',
  social_whatsapp: '/src/assets/images/social_whatsapp_logo_1798640459491.jpg',
  app_jobready: '/src/assets/images/pp_jobready_1798633424381.jpg',
  app_purepdf: '/src/assets/images/scanner_light_bar_1798632508313.jpg',
  app_royalvault: '/src/assets/images/app_royalvault_dial_1798640461488.jpg',
  app_digitalseva: '/src/assets/images/app_digitalseva_pillars_1798640458981.jpg',
  app_stylishfonts: '/src/assets/images/app_stylishfonts_nibs_1798640461657.jpg',
  app_billbook: '/src/assets/images/app_billbook_ledger_1798640460121.jpg',
  app_royalludo: '/src/assets/images/app_royalludo_board_1798640460312.jpg',
  app_astrovani: '/src/assets/images/app_astrovani_ring_1798640476972.jpg',
  app_quicktools: '/src/assets/images/app_quicktools_bits_1798640525782.jpg',
  app_royalguard: '/src/assets/images/app_royalguard_scanner_1798640476281.jpg',
};

export const StudioIcon3D: React.FC<StudioIcon3DProps> = ({
  iconKey,
  alt,
  sizeClass = 'w-11 h-11',
  className = '',
}) => {
  const photoSrc = PHOTOGRAPHIC_ICON_MAP[iconKey];
  const fallbackSrc = useMemo(() => (iconKey !== 'header_badge' ? renderStudio3DIconDataUrl(iconKey as StudioIconKey) : ''), [iconKey]);
  const src = photoSrc || fallbackSrc;

  if (iconKey === 'social_instagram') {
    return (
      <div className={`${sizeClass} rounded-xl overflow-hidden shrink-0 shadow-lg flex items-center justify-center ${className}`}>
        <InstagramLogoSvg className="w-full h-full" />
      </div>
    );
  }
  if (iconKey === 'social_telegram') {
    return (
      <div className={`${sizeClass} rounded-xl overflow-hidden shrink-0 shadow-lg flex items-center justify-center ${className}`}>
        <TelegramLogoSvg className="w-full h-full" />
      </div>
    );
  }
  if (iconKey === 'social_whatsapp' || iconKey === 'ctrl_whatsapp') {
    return (
      <div className={`${sizeClass} rounded-xl overflow-hidden shrink-0 shadow-lg flex items-center justify-center ${className}`}>
        <WhatsAppLogoSvg className="w-full h-full" />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-xl overflow-hidden shrink-0 shadow-lg flex items-center justify-center border border-white/15 bg-black/40 ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover rounded-xl block"
          draggable={false}
        />
      ) : null}
    </div>
  );
};