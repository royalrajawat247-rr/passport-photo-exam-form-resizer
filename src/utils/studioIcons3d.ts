/**
 * Offline 256x256 full-frame multi-pass 3D studio icon renderer.
 * Fills 100% edge-to-edge (no inner box padding) with vibrant Emissive Maps,
 * Volumetric Fog light shafts, Planar Reflections, extruded 3D geometry,
 * and top glass specular highlight arcs.
 */

export type StudioIconKey =
  | 'nav_photo'
  | 'nav_a4'
  | 'nav_tools'
  | 'nav_settings'
  | 'hero_zero_login'
  | 'hero_exact_kb'
  | 'hero_a4_print'
  | 'hero_on_device'
  | 'preset_passport'
  | 'preset_ssc'
  | 'preset_uppolice'
  | 'preset_signature'
  | 'preset_thumb'
  | 'preset_pancard'
  | 'preset_custom'
  | 'ctrl_sliders'
  | 'ctrl_haptics'
  | 'ctrl_language'
  | 'ctrl_whatsapp'
  | 'ctrl_install'
  | 'ctrl_glow'
  | 'ctrl_privacy'
  | 'ctrl_terms'
  | 'ctrl_disclaimer'
  | 'ctrl_datasafety'
  | 'ctrl_about'
  | 'ctrl_faq'
  | 'faq_battery'
  | 'ctrl_support'
  | 'ctrl_crop'
  | 'ctrl_sig'
  | 'ctrl_calc'
  | 'social_instagram'
  | 'social_telegram'
  | 'social_whatsapp'
  | 'app_jobready'
  | 'app_purepdf'
  | 'app_royalvault'
  | 'app_digitalseva'
  | 'app_stylishfonts'
  | 'app_billbook'
  | 'app_royalludo'
  | 'app_astrovani'
  | 'app_quicktools'
  | 'app_royalguard';

interface IconPalette {
  bgTop: string;
  bgBottom: string;
  rim: string;
  glow: string;
  accentA: string;
  accentB: string;
}

const ICON_PALETTES: Record<StudioIconKey, IconPalette> = {
  nav_photo: { bgTop: '#0284c7', bgBottom: '#0f172a', rim: '#7dd3fc', glow: '#38bdf8', accentA: '#e0f2fe', accentB: '#38bdf8' },
  nav_a4: { bgTop: '#6d28d9', bgBottom: '#1e1b4b', rim: '#c4b5fd', glow: '#a78bfa', accentA: '#ede9fe', accentB: '#38bdf8' },
  nav_tools: { bgTop: '#ea580c', bgBottom: '#431407', rim: '#fdba74', glow: '#f97316', accentA: '#ffedd5', accentB: '#fbbf24' },
  nav_settings: { bgTop: '#0d9488', bgBottom: '#042f2e', rim: '#5eead4', glow: '#2dd4bf', accentA: '#ccfbf1', accentB: '#38bdf8' },

  hero_zero_login: { bgTop: '#059669', bgBottom: '#022c22', rim: '#6ee7b7', glow: '#10b981', accentA: '#ecfdf5', accentB: '#34d399' },
  hero_exact_kb: { bgTop: '#ea580c', bgBottom: '#431407', rim: '#fdba74', glow: '#f97316', accentA: '#fef08a', accentB: '#fb923c' },
  hero_a4_print: { bgTop: '#0284c7', bgBottom: '#082f49', rim: '#7dd3fc', glow: '#0ea5e9', accentA: '#f0f9ff', accentB: '#60a5fa' },
  hero_on_device: { bgTop: '#7e22ce', bgBottom: '#2e1065', rim: '#e879f9', glow: '#a855f7', accentA: '#fae8ff', accentB: '#818cf8' },

  preset_passport: { bgTop: '#1d4ed8', bgBottom: '#0f172a', rim: '#93c5fd', glow: '#3b82f6', accentA: '#eff6ff', accentB: '#fbbf24' },
  preset_ssc: { bgTop: '#6d28d9', bgBottom: '#1e1b4b', rim: '#c4b5fd', glow: '#8b5cf6', accentA: '#f5f3ff', accentB: '#38bdf8' },
  preset_uppolice: { bgTop: '#be123c', bgBottom: '#4c0519', rim: '#fda4af', glow: '#f43f5e', accentA: '#fff1f2', accentB: '#fbbf24' },
  preset_signature: { bgTop: '#0891b2', bgBottom: '#083344', rim: '#67e8f9', glow: '#06b6d4', accentA: '#ecfeff', accentB: '#34d399' },
  preset_thumb: { bgTop: '#d97706', bgBottom: '#451a03', rim: '#fcd34d', glow: '#f59e0b', accentA: '#fef3c7', accentB: '#fb7185' },
  preset_pancard: { bgTop: '#2563eb', bgBottom: '#0c1938', rim: '#93c5fd', glow: '#3b82f6', accentA: '#dbeafe', accentB: '#2dd4bf' },
  preset_custom: { bgTop: '#a21caf', bgBottom: '#3b0764', rim: '#f0abfc', glow: '#d946ef', accentA: '#fdf4ff', accentB: '#38bdf8' },

  ctrl_sliders: { bgTop: '#0284c7', bgBottom: '#082f49', rim: '#7dd3fc', glow: '#0ea5e9', accentA: '#e0f2fe', accentB: '#818cf8' },
  ctrl_haptics: { bgTop: '#ea580c', bgBottom: '#431407', rim: '#fdba74', glow: '#f97316', accentA: '#ffedd5', accentB: '#fb7185' },
  ctrl_language: { bgTop: '#4f46e5', bgBottom: '#1e1b4b', rim: '#a5b4fc', glow: '#6366f1', accentA: '#e0e7ff', accentB: '#38bdf8' },
  ctrl_whatsapp: { bgTop: '#059669', bgBottom: '#022c22', rim: '#6ee7b7', glow: '#10b981', accentA: '#dcfce7', accentB: '#34d399' },
  ctrl_install: { bgTop: '#2563eb', bgBottom: '#0f172a', rim: '#93c5fd', glow: '#3b82f6', accentA: '#eff6ff', accentB: '#22d3ee' },
  ctrl_glow: { bgTop: '#db2777', bgBottom: '#500724', rim: '#f9a8d4', glow: '#ec4899', accentA: '#fce7f3', accentB: '#38bdf8' },
  ctrl_privacy: { bgTop: '#0d9488', bgBottom: '#042f2e', rim: '#5eead4', glow: '#14b8a6', accentA: '#ccfbf1', accentB: '#38bdf8' },
  ctrl_terms: { bgTop: '#3b82f6', bgBottom: '#172554', rim: '#93c5fd', glow: '#2563eb', accentA: '#eff6ff', accentB: '#60a5fa' },
  ctrl_disclaimer: { bgTop: '#d97706', bgBottom: '#451a03', rim: '#fde68a', glow: '#f59e0b', accentA: '#fef3c7', accentB: '#fbbf24' },
  ctrl_datasafety: { bgTop: '#059669', bgBottom: '#064e3b', rim: '#6ee7b7', glow: '#10b981', accentA: '#d1fae5', accentB: '#34d399' },
  ctrl_about: { bgTop: '#6366f1', bgBottom: '#1e1b4b', rim: '#c7d2fe', glow: '#818cf8', accentA: '#eef2ff', accentB: '#38bdf8' },
  ctrl_faq: { bgTop: '#7c3aed', bgBottom: '#2e1065', rim: '#c4b5fd', glow: '#8b5cf6', accentA: '#f5f3ff', accentB: '#f472b6' },
  faq_battery: { bgTop: '#059669', bgBottom: '#022c22', rim: '#6ee7b7', glow: '#10b981', accentA: '#6ee7b7', accentB: '#10b981' },
  ctrl_support: { bgTop: '#0891b2', bgBottom: '#083344', rim: '#67e8f9', glow: '#06b6d4', accentA: '#ecfeff', accentB: '#34d399' },
  ctrl_crop: { bgTop: '#0284c7', bgBottom: '#0c1f3a', rim: '#7dd3fc', glow: '#0ea5e9', accentA: '#e0f2fe', accentB: '#a78bfa' },
  ctrl_sig: { bgTop: '#9333ea', bgBottom: '#2e1065', rim: '#e9d5ff', glow: '#a855f7', accentA: '#faf5ff', accentB: '#38bdf8' },
  ctrl_calc: { bgTop: '#d97706', bgBottom: '#451a03', rim: '#fde047', glow: '#f59e0b', accentA: '#fef9c3', accentB: '#fb923c' },

  social_instagram: { bgTop: '#db2777', bgBottom: '#581c87', rim: '#f9a8d4', glow: '#ec4899', accentA: '#fde047', accentB: '#ffffff' },
  social_telegram: { bgTop: '#0ea5e9', bgBottom: '#1e3a8a', rim: '#7dd3fc', glow: '#38bdf8', accentA: '#ffffff', accentB: '#bae6fd' },
  social_whatsapp: { bgTop: '#10b981', bgBottom: '#064e3b', rim: '#6ee7b7', glow: '#34d399', accentA: '#ffffff', accentB: '#a7f3d0' },

  app_jobready: { bgTop: '#2563eb', bgBottom: '#0f172a', rim: '#93c5fd', glow: '#3b82f6', accentA: '#ffffff', accentB: '#93c5fd' },
  app_purepdf: { bgTop: '#ef4444', bgBottom: '#450a0a', rim: '#fca5a5', glow: '#ef4444', accentA: '#ffffff', accentB: '#fecaca' },
  app_royalvault: { bgTop: '#d97706', bgBottom: '#1c1917', rim: '#fcd34d', glow: '#f59e0b', accentA: '#fef3c7', accentB: '#fbbf24' },
  app_digitalseva: { bgTop: '#059669', bgBottom: '#022c22', rim: '#6ee7b7', glow: '#10b981', accentA: '#ffffff', accentB: '#fbbf24' },
  app_stylishfonts: { bgTop: '#9333ea', bgBottom: '#3b0764', rim: '#f0abfc', glow: '#c026d3', accentA: '#ffffff', accentB: '#f472b6' },
  app_billbook: { bgTop: '#0284c7', bgBottom: '#082f49', rim: '#67e8f9', glow: '#06b6d4', accentA: '#ffffff', accentB: '#38bdf8' },
  app_royalludo: { bgTop: '#e11d48', bgBottom: '#4c0519', rim: '#fda4af', glow: '#f43f5e', accentA: '#fde047', accentB: '#4ade80' },
  app_astrovani: { bgTop: '#7c3aed', bgBottom: '#1e1b4b', rim: '#fde047', glow: '#a855f7', accentA: '#fde047', accentB: '#e9d5ff' },
  app_quicktools: { bgTop: '#0891b2', bgBottom: '#083344', rim: '#67e8f9', glow: '#06b6d4', accentA: '#ffffff', accentB: '#38bdf8' },
  app_royalguard: { bgTop: '#b45309', bgBottom: '#271306', rim: '#fcd34d', glow: '#f59e0b', accentA: '#fef3c7', accentB: '#fbbf24' },
};

const iconCache = new Map<StudioIconKey, string>();

function roundedRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawGlyph(ctx: CanvasRenderingContext2D, key: StudioIconKey, pal: IconPalette, isShadow: boolean) {
  const s = 256;
  const cx = s / 2;
  const cy = s / 2;

  const fgGrad = ctx.createLinearGradient(cx - 72, cy - 72, cx + 72, cy + 72);
  fgGrad.addColorStop(0, pal.accentA);
  fgGrad.addColorStop(1, pal.accentB);

  const fillStyle = isShadow ? 'rgba(0,0,0,0.55)' : fgGrad;
  const strokeStyle = isShadow ? 'rgba(0,0,0,0.55)' : '#ffffff';

  ctx.save();
  // Scale glyphs up ~1.28x around center so icons fill the 44x44 tile boldly
  ctx.translate(cx, cy);
  ctx.scale(1.26, 1.26);
  ctx.translate(-cx, -cy);

  if (isShadow) {
    ctx.translate(4, 9);
  } else {
    ctx.shadowColor = pal.glow;
    ctx.shadowBlur = 24;
  }

  switch (key) {
    case 'nav_photo':
    case 'ctrl_crop': {
      ctx.fillStyle = fillStyle;
      roundedRectPath(ctx, cx - 54, cy - 42, 108, 84, 18);
      ctx.fill();
      if (!isShadow) {
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 4;
        ctx.stroke();
        const lensGrad = ctx.createRadialGradient(cx - 6, cy - 6, 4, cx, cy, 32);
        lensGrad.addColorStop(0, '#ffffff');
        lensGrad.addColorStop(0.35, pal.accentA);
        lensGrad.addColorStop(1, '#090d1a');
        ctx.fillStyle = lensGrad;
        ctx.beginPath();
        ctx.arc(cx, cy + 2, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      break;
    }

    case 'nav_a4':
    case 'hero_a4_print': {
      ctx.fillStyle = isShadow ? 'rgba(0,0,0,0.55)' : '#ffffff';
      roundedRectPath(ctx, cx - 44, cy - 54, 88, 108, 12);
      ctx.fill();
      if (!isShadow) {
        const cellColors = [pal.bgTop, pal.glow, pal.glow, pal.bgTop];
        const coords = [
          [cx - 32, cy - 40],
          [cx + 4, cy - 40],
          [cx - 32, cy + 4],
          [cx + 4, cy + 4],
        ];
        coords.forEach(([x, y], idx) => {
          ctx.fillStyle = cellColors[idx];
          roundedRectPath(ctx, x, y, 28, 36, 5);
          ctx.fill();
        });
      }
      break;
    }

    case 'nav_tools':
    case 'ctrl_sig':
    case 'app_quicktools': {
      ctx.strokeStyle = isShadow ? 'rgba(0,0,0,0.55)' : strokeStyle;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 38, cy + 38);
      ctx.lineTo(cx + 34, cy - 34);
      ctx.stroke();
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      ctx.arc(cx + 32, cy - 32, 22, 0, Math.PI * 2);
      ctx.fill();
      if (!isShadow) {
        ctx.fillStyle = pal.bgBottom;
        ctx.beginPath();
        ctx.arc(cx + 38, cy - 38, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'nav_settings':
    case 'ctrl_sliders': {
      ctx.fillStyle = fillStyle;
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((i * Math.PI) / 4);
        roundedRectPath(ctx, -10, -54, 20, 22, 5);
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 40, 0, Math.PI * 2);
      ctx.fill();
      if (!isShadow) {
        ctx.fillStyle = pal.bgBottom;
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      break;
    }

    case 'hero_zero_login':
    case 'ctrl_privacy':
    case 'ctrl_datasafety':
    case 'app_royalguard': {
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 56);
      ctx.lineTo(cx + 46, cy - 34);
      ctx.quadraticCurveTo(cx + 46, cy + 26, cx, cy + 56);
      ctx.quadraticCurveTo(cx - 46, cy + 26, cx - 46, cy - 34);
      ctx.closePath();
      ctx.fill();
      if (!isShadow) {
        ctx.strokeStyle = pal.bgBottom;
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 18, cy + 2);
        ctx.lineTo(cx - 4, cy + 16);
        ctx.lineTo(cx + 22, cy - 14);
        ctx.stroke();
      }
      break;
    }

    case 'hero_exact_kb':
    case 'ctrl_glow': {
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      ctx.moveTo(cx + 8, cy - 56);
      ctx.lineTo(cx - 34, cy + 6);
      ctx.lineTo(cx - 4, cy + 6);
      ctx.lineTo(cx - 14, cy + 56);
      ctx.lineTo(cx + 36, cy - 8);
      ctx.lineTo(cx + 6, cy - 8);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'hero_on_device': {
      ctx.fillStyle = fillStyle;
      roundedRectPath(ctx, cx - 36, cy - 36, 72, 72, 14);
      ctx.fill();
      if (!isShadow) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.fillStyle = pal.bgBottom;
        roundedRectPath(ctx, cx - 18, cy - 18, 36, 36, 6);
        ctx.fill();
        ctx.fillStyle = pal.accentA;
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'social_instagram': {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 11;
      roundedRectPath(ctx, cx - 50, cy - 50, 100, 100, 28);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.stroke();
      if (!isShadow) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx + 30, cy - 30, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'social_telegram': {
      ctx.fillStyle = isShadow ? 'rgba(0,0,0,0.55)' : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(cx + 52, cy - 42);
      ctx.lineTo(cx - 56, cy + 2);
      ctx.lineTo(cx - 16, cy + 16);
      ctx.lineTo(cx + 32, cy - 22);
      ctx.lineTo(cx - 4, cy + 24);
      ctx.lineTo(cx + 28, cy + 44);
      ctx.closePath();
      ctx.fill();
      if (!isShadow) {
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.moveTo(cx - 16, cy + 16);
        ctx.lineTo(cx - 4, cy + 44);
        ctx.lineTo(cx + 8, cy + 30);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'social_whatsapp':
    case 'ctrl_whatsapp': {
      ctx.fillStyle = isShadow ? 'rgba(0,0,0,0.55)' : '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy - 2, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 34, cy + 30);
      ctx.lineTo(cx - 46, cy + 50);
      ctx.lineTo(cx - 18, cy + 42);
      ctx.closePath();
      ctx.fill();
      if (!isShadow) {
        ctx.fillStyle = pal.bgTop;
        ctx.beginPath();
        ctx.arc(cx, cy - 2, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx - 10, cy - 2, 5, 0, Math.PI * 2);
        ctx.arc(cx, cy - 2, 5, 0, Math.PI * 2);
        ctx.arc(cx + 10, cy - 2, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'app_jobready':
    case 'app_billbook':
    case 'app_purepdf':
    case 'preset_passport':
    case 'preset_ssc':
    case 'preset_uppolice':
    case 'preset_pancard':
    case 'ctrl_terms': {
      ctx.fillStyle = isShadow ? 'rgba(0,0,0,0.55)' : '#ffffff';
      roundedRectPath(ctx, cx - 42, cy - 52, 84, 104, 14);
      ctx.fill();
      if (!isShadow) {
        ctx.fillStyle = pal.bgTop;
        roundedRectPath(ctx, cx - 28, cy - 36, 26, 28, 6);
        ctx.fill();
        ctx.fillStyle = pal.bgBottom;
        roundedRectPath(ctx, cx + 6, cy - 32, 22, 7, 3);
        ctx.fill();
        roundedRectPath(ctx, cx + 6, cy - 18, 16, 7, 3);
        ctx.fill();
        ctx.fillStyle = pal.glow;
        roundedRectPath(ctx, cx - 28, cy + 6, 56, 9, 4);
        ctx.fill();
        roundedRectPath(ctx, cx - 28, cy + 23, 42, 9, 4);
        ctx.fill();
      }
      break;
    }

    case 'app_royalvault':
    case 'ctrl_calc': {
      ctx.fillStyle = fillStyle;
      roundedRectPath(ctx, cx - 44, cy - 48, 88, 96, 16);
      ctx.fill();
      if (!isShadow) {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(cx, cy + 6, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.fillStyle = pal.accentA;
        ctx.beginPath();
        ctx.arc(cx, cy + 6, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'app_digitalseva':
    case 'ctrl_language':
    case 'ctrl_about': {
      ctx.strokeStyle = isShadow ? 'rgba(0,0,0,0.55)' : '#ffffff';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, 22, 44, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 44, cy);
      ctx.lineTo(cx + 44, cy);
      ctx.stroke();
      break;
    }

    case 'app_stylishfonts':
    case 'preset_signature': {
      ctx.fillStyle = isShadow ? 'rgba(0,0,0,0.55)' : '#ffffff';
      ctx.font = '900 84px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('A', cx, cy + 4);
      break;
    }

    case 'app_royalludo': {
      const qSize = 36;
      const cols = ['#ef4444', '#22c55e', '#eab308', '#3b82f6'];
      const qPos = [
        [cx - 40, cy - 40],
        [cx + 4, cy - 40],
        [cx - 40, cy + 4],
        [cx + 4, cy + 4],
      ];
      qPos.forEach(([x, y], i) => {
        ctx.fillStyle = isShadow ? 'rgba(0,0,0,0.55)' : cols[i];
        roundedRectPath(ctx, x, y, qSize, qSize, 8);
        ctx.fill();
      });
      break;
    }

    case 'app_astrovani': {
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const radius = i % 2 === 0 ? 48 : 20;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const px = cx + Math.cos(a) * radius;
        const py = cy + Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'faq_battery': {
      ctx.fillStyle = isShadow ? 'rgba(0,0,0,0.55)' : '#cbd5e1';
      roundedRectPath(ctx, cx - 18, cy - 58, 36, 12, 5);
      ctx.fill();
      ctx.fillStyle = isShadow ? 'rgba(0,0,0,0.55)' : '#0f172a';
      roundedRectPath(ctx, cx - 38, cy - 46, 76, 102, 14);
      ctx.fill();
      if (!isShadow) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.stroke();
        const barColors = ['#a7f3d0', '#6ee7b7', '#34d399'];
        [0, 1, 2].forEach((b) => {
          ctx.fillStyle = barColors[b];
          roundedRectPath(ctx, cx - 26, cy - 32 + b * 27, 52, 20, 5);
          ctx.fill();
        });
      }
      break;
    }

    case 'ctrl_install': {
      ctx.strokeStyle = isShadow ? 'rgba(0,0,0,0.55)' : '#ffffff';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 42);
      ctx.lineTo(cx, cy + 16);
      ctx.moveTo(cx - 24, cy - 6);
      ctx.lineTo(cx, cy + 18);
      ctx.lineTo(cx + 24, cy - 6);
      ctx.moveTo(cx - 40, cy + 36);
      ctx.lineTo(cx + 40, cy + 36);
      ctx.stroke();
      break;
    }

    case 'ctrl_disclaimer': {
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 52);
      ctx.lineTo(cx + 50, cy + 44);
      ctx.lineTo(cx - 50, cy + 44);
      ctx.closePath();
      ctx.fill();
      if (!isShadow) {
        ctx.fillStyle = pal.bgBottom;
        roundedRectPath(ctx, cx - 5, cy - 18, 10, 32, 5);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy + 26, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    default: {
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 6;
        const px = cx + Math.cos(a) * 44;
        const py = cy + Math.sin(a) * 44;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      if (!isShadow) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      break;
    }
  }
  ctx.restore();
}

export function renderStudio3DIconDataUrl(key: StudioIconKey): string {
  const cached = iconCache.get(key);
  if (cached) return cached;
  if (typeof document === 'undefined') return '';

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const pal = ICON_PALETTES[key] || ICON_PALETTES.nav_photo;

  // Full-frame edge-to-edge fill (zero outer dark padding)
  const baseGrad = ctx.createLinearGradient(0, 0, size, size);
  baseGrad.addColorStop(0, pal.bgTop);
  baseGrad.addColorStop(1, pal.bgBottom);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  // Volumetric Fog light shafts (diagonal upper-left to lower-right)
  ctx.save();
  const shaftGrad = ctx.createLinearGradient(0, 0, size * 0.95, size * 0.95);
  shaftGrad.addColorStop(0, 'rgba(255,255,255,0.28)');
  shaftGrad.addColorStop(0.5, `${pal.glow}44`);
  shaftGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shaftGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size * 0.68, 0);
  ctx.lineTo(size, size * 0.78);
  ctx.lineTo(size * 0.25, size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Emissive center bloom
  const bloom = ctx.createRadialGradient(size / 2, size / 2 - 10, 10, size / 2, size / 2, 136);
  bloom.addColorStop(0, `${pal.glow}88`);
  bloom.addColorStop(0.65, `${pal.glow}22`);
  bloom.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, size, size);

  // Planar Reflection floor sheen at bottom 28%
  ctx.save();
  const floorGrad = ctx.createLinearGradient(0, size * 0.72, 0, size);
  floorGrad.addColorStop(0, `${pal.rim}33`);
  floorGrad.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, size * 0.72, size, size * 0.28);
  ctx.strokeStyle = `${pal.rim}66`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.72);
  ctx.lineTo(size, size * 0.72);
  ctx.stroke();
  ctx.restore();

  // Extruded shadow + Emissive 3D icon foreground
  drawGlyph(ctx, key, pal, true);
  drawGlyph(ctx, key, pal, false);

  // Top glass specular highlight arc + crisp edge rim
  ctx.save();
  const specGrad = ctx.createLinearGradient(0, 0, 0, size * 0.44);
  specGrad.addColorStop(0, 'rgba(255,255,255,0.42)');
  specGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = specGrad;
  ctx.beginPath();
  ctx.ellipse(size / 2, 18, size * 0.54, 48, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = `${pal.rim}99`;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, size - 6, size - 6);
  ctx.restore();

  const url = canvas.toDataURL('image/png');
  iconCache.set(key, url);
  return url;
}
