import React, { useEffect, useRef } from 'react';

export interface SceneTheme {
  id: 'brahmand' | 'leaves' | 'glasscube';
  name: string;
  accent1: string;
  accent2: string;
  accent3: string;
}

export const SCENE_THEMES: SceneTheme[] = [
  {
    id: 'brahmand',
    name: 'Rotating Brahmand 3D',
    accent1: '#fbbf24', // Cosmic Gold
    accent2: '#a855f7', // Nebula Violet
    accent3: '#38bdf8', // Starlight Cyan
  },
  {
    id: 'leaves',
    name: '3D Falling Leaves',
    accent1: '#10b981', // Emerald
    accent2: '#fbbf24', // Autumn Gold
    accent3: '#2dd4bf', // Soft Teal
  },
  {
    id: 'glasscube',
    name: 'Rotating 3D Glass Cube & Aperture',
    accent1: '#38bdf8', // Optical Cyan
    accent2: '#818cf8', // Studio Indigo
    accent3: '#f472b6', // Prism Rose
  },
];

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function rotate3D(p: Vec3, ax: number, ay: number, az: number): Vec3 {
  // Rotate X
  const y1 = p.y * Math.cos(ax) - p.z * Math.sin(ax);
  const z1 = p.y * Math.sin(ax) + p.z * Math.cos(ax);
  // Rotate Y
  const x2 = p.x * Math.cos(ay) + z1 * Math.sin(ay);
  const z2 = -p.x * Math.sin(ay) + z1 * Math.cos(ay);
  // Rotate Z
  const x3 = x2 * Math.cos(az) - y1 * Math.sin(az);
  const y3 = x2 * Math.sin(az) + y1 * Math.cos(az);
  return { x: x3, y: y3, z: z2 };
}

function project3D(p: Vec3, cx: number, cy: number, fov: number, dist: number) {
  const scale = fov / Math.max(40, dist + p.z);
  return { x: cx + p.x * scale, y: cy + p.y * scale, scale, z: p.z };
}

interface BackgroundSceneCanvasProps {
  sceneIndex: number;
  neonGlowPct: number;
}

export const BackgroundSceneCanvas: React.FC<BackgroundSceneCanvasProps> = ({
  sceneIndex,
  neonGlowPct,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const theme = SCENE_THEMES[sceneIndex % SCENE_THEMES.length];
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isHidden = document.hidden;
    let animId = 0;
    let t = 0;

    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Scene 1: Deep cosmic starfield (3D depth layers)
    const stars = Array.from({ length: 78 }, (_, i) => ({
      angle: ((i * 2.39996) % (Math.PI * 2)),
      radiusFactor: 0.1 + ((i * 19) % 100) / 100 * 0.92,
      z: -0.6 + ((i * 37) % 100) / 100 * 1.4,
      speed: 0.08 + (i % 5) * 0.032,
      size: 0.9 + (i % 4) * 0.55,
      twinkle: i * 0.7,
    }));

    // Scene 2: Depth-layered 3D Falling Leaves + warm ambient light motes
    const leaves = Array.from({ length: 28 }, (_, i) => {
      const depth = 0.45 + ((i * 29) % 100) / 100 * 0.9; // 0.45 far .. 1.35 near
      return {
        x: ((i * 97) % 100) / 100 * window.innerWidth,
        y: ((i * 61) % 100) / 100 * window.innerHeight,
        vy: (0.35 + (i % 5) * 0.14) * depth,
        drift: 0.4 + (i % 4) * 0.22,
        size: (5 + (i % 4) * 2.2) * depth,
        depth,
        phase: i * 0.9,
        hue: i % 3 === 0 ? 'gold' : i % 3 === 1 ? 'emerald' : 'teal',
      };
    });

    const motes = Array.from({ length: 18 }, (_, i) => ({
      x: ((i * 73) % 100) / 100 * window.innerWidth,
      y: ((i * 41) % 100) / 100 * window.innerHeight,
      r: 12 + (i % 5) * 9,
      phase: i * 1.1,
    }));

    // Scene 3: Unit 3D Glass Cube vertices & faces
    const cubeVerts: Vec3[] = [
      { x: -1, y: -1, z: -1 },
      { x: 1, y: -1, z: -1 },
      { x: 1, y: 1, z: -1 },
      { x: -1, y: 1, z: -1 },
      { x: -1, y: -1, z: 1 },
      { x: 1, y: -1, z: 1 },
      { x: 1, y: 1, z: 1 },
      { x: -1, y: 1, z: 1 },
    ];
    const cubeEdges: [number, number][] = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    const cubeFaces: { idx: number[]; color: string }[] = [
      { idx: [0, 1, 2, 3], color: 'rgba(56, 189, 248, 0.08)' },
      { idx: [4, 5, 6, 7], color: 'rgba(129, 140, 248, 0.10)' },
      { idx: [0, 1, 5, 4], color: 'rgba(244, 114, 182, 0.07)' },
      { idx: [2, 3, 7, 6], color: 'rgba(56, 189, 248, 0.07)' },
      { idx: [1, 2, 6, 5], color: 'rgba(129, 140, 248, 0.09)' },
      { idx: [0, 3, 7, 4], color: 'rgba(244, 114, 182, 0.06)' },
    ];

    const onVisibility = () => {
      isHidden = document.hidden;
    };
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    const drawFrame = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Pure AMOLED Black base kept strictly untouched by using transparent overlays
      const intensity = Math.min(1, Math.max(0.12, neonGlowPct / 180));

      if (theme.id === 'brahmand') {
        const cx = w * 0.5;
        const cy = h * 0.42;
        const baseR = Math.min(w, h) * 0.46;

        // Deep cosmic nebula core
        const neb = ctx.createRadialGradient(cx, cy, 4, cx, cy, baseR * 1.15);
        neb.addColorStop(0, `rgba(168, 85, 247, ${(0.18 * intensity).toFixed(3)})`);
        neb.addColorStop(0.45, `rgba(251, 191, 36, ${(0.08 * intensity).toFixed(3)})`);
        neb.addColorStop(0.75, `rgba(56, 189, 248, ${(0.04 * intensity).toFixed(3)})`);
        neb.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = neb;
        ctx.fillRect(0, 0, w, h);

        // Glowing tilted primary orbital ring + orbiting beacon
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.18);
        ctx.strokeStyle = theme.accent1;
        ctx.globalAlpha = 0.34 * intensity;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, baseR * 0.92, baseR * 0.34, 0.38, 0, Math.PI * 2);
        ctx.stroke();

        const orbA = t * 0.7;
        const bx = Math.cos(orbA) * baseR * 0.92;
        const by = Math.sin(orbA) * baseR * 0.34;
        ctx.rotate(0.38);
        ctx.fillStyle = '#fde68a';
        ctx.globalAlpha = 0.9 * intensity;
        ctx.beginPath();
        ctx.arc(bx, by, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Outer dashed nebula ring
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-t * 0.12);
        ctx.setLineDash([7, 9]);
        ctx.strokeStyle = theme.accent2;
        ctx.globalAlpha = 0.3 * intensity;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, baseR * 1.15, baseR * 0.56, -0.34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Inner cyan gyro ring
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.25);
        ctx.strokeStyle = theme.accent3;
        ctx.globalAlpha = 0.24 * intensity;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(0, 0, baseR * 0.54, baseR * 0.22, -0.58, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Cosmic depth starfield
        stars.forEach((s, idx) => {
          const a = s.angle + t * s.speed * (s.z > 0 ? 1.2 : 0.7);
          const sx = cx + Math.cos(a) * baseR * s.radiusFactor * 1.55;
          const sy = cy + Math.sin(a) * baseR * s.radiusFactor * 1.15;
          const alpha = (0.28 + 0.42 * (0.5 + 0.5 * Math.sin(t * 1.9 + s.twinkle))) * intensity;
          ctx.fillStyle = idx % 4 === 0 ? theme.accent1 : idx % 4 === 1 ? theme.accent3 : idx % 4 === 2 ? theme.accent2 : '#ffffff';
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      } else if (theme.id === 'leaves') {
        // Soft ambient canopy light glow
        const canopyGlow = ctx.createRadialGradient(w * 0.78, h * 0.14, 10, w * 0.65, h * 0.28, Math.max(w, h) * 0.7);
        canopyGlow.addColorStop(0, `rgba(251, 191, 36, ${(0.12 * intensity).toFixed(3)})`);
        canopyGlow.addColorStop(0.5, `rgba(16, 185, 129, ${(0.08 * intensity).toFixed(3)})`);
        canopyGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = canopyGlow;
        ctx.fillRect(0, 0, w, h);

        // Soft drifting light motes
        motes.forEach((m, i) => {
          const pulse = 0.5 + 0.5 * Math.sin(t * 0.9 + m.phase);
          ctx.save();
          ctx.fillStyle = i % 2 === 0 ? theme.accent2 : theme.accent1;
          ctx.globalAlpha = (0.03 + pulse * 0.05) * intensity;
          ctx.beginPath();
          ctx.arc(m.x + Math.sin(t * 0.35 + m.phase) * 14, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Depth-layered drifting 3D leaves with mid-vein sheen
        leaves.forEach((leaf) => {
          if (!reducedMotion) {
            leaf.y += leaf.vy;
            leaf.x += Math.sin(t * 0.95 + leaf.phase) * leaf.drift;
            if (leaf.y > h + 30) {
              leaf.y = -28;
              leaf.x = ((leaf.x + w * 0.37) % w + w) % w;
            }
          }
          ctx.save();
          ctx.translate(leaf.x, leaf.y);
          ctx.rotate(Math.sin(t * 1.15 + leaf.phase) * 1.15);
          const tumble = 0.38 + 0.62 * Math.abs(Math.cos(t * 1.35 + leaf.phase));
          ctx.scale(1, tumble);

          const fill =
            leaf.hue === 'gold'
              ? theme.accent2
              : leaf.hue === 'teal'
              ? theme.accent3
              : theme.accent1;
          ctx.fillStyle = fill;
          ctx.globalAlpha = Math.min(0.42, (0.18 + leaf.depth * 0.14) * intensity);
          ctx.beginPath();
          ctx.moveTo(-leaf.size * 1.6, 0);
          ctx.quadraticCurveTo(0, -leaf.size * 0.95, leaf.size * 1.6, 0);
          ctx.quadraticCurveTo(0, leaf.size * 0.95, -leaf.size * 1.6, 0);
          ctx.fill();

          // Subtle luminous central leaf vein
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(-leaf.size * 1.25, 0);
          ctx.lineTo(leaf.size * 1.35, 0);
          ctx.stroke();
          ctx.restore();
        });
      } else {
        // Scene 3: Rotating 3D Glass Cube + Camera Aperture Iris Ring
        const cx = w * 0.5;
        const cy = h * 0.42;
        const minSide = Math.min(w, h);
        const cubeRadius = minSide * 0.25;

        // Soft optical studio aura
        const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, minSide * 0.56);
        aura.addColorStop(0, `rgba(56, 189, 248, ${(0.18 * intensity).toFixed(3)})`);
        aura.addColorStop(0.45, `rgba(129, 140, 248, ${(0.11 * intensity).toFixed(3)})`);
        aura.addColorStop(0.8, `rgba(244, 114, 182, ${(0.05 * intensity).toFixed(3)})`);
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, w, h);

        // Spinning outer camera aperture iris blades (subtle precision studio ring)
        const apR = minSide * 0.42;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.14);
        ctx.strokeStyle = theme.accent1;
        ctx.globalAlpha = 0.18 * intensity;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, apR, 0, Math.PI * 2);
        ctx.stroke();

        const blades = 8;
        for (let i = 0; i < blades; i++) {
          const a = (i / blades) * Math.PI * 2;
          const x1 = Math.cos(a) * apR;
          const y1 = Math.sin(a) * apR;
          const x2 = Math.cos(a + 0.65) * (apR * 0.68);
          const y2 = Math.sin(a + 0.65) * (apR * 0.68);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.restore();

        // Project 3D rotating glass cube
        const ax = t * 0.42 + 0.45;
        const ay = t * 0.62;
        const az = t * 0.18;
        const projected = cubeVerts.map((v) => {
          const scaled = { x: v.x * cubeRadius, y: v.y * cubeRadius, z: v.z * cubeRadius };
          const rot = rotate3D(scaled, ax, ay, az);
          return project3D(rot, cx, cy, 480, 520);
        });

        // Sort faces back-to-front for crisp translucent glass layering
        const sortedFaces = cubeFaces
          .map((face) => {
            const avgZ = face.idx.reduce((sum, id) => sum + projected[id].z, 0) / 4;
            return { ...face, avgZ };
          })
          .sort((a, b) => b.avgZ - a.avgZ);

        sortedFaces.forEach((face) => {
          ctx.save();
          ctx.globalAlpha = intensity;
          ctx.fillStyle = face.color;
          ctx.beginPath();
          face.idx.forEach((vid, i) => {
            const pt = projected[vid];
            if (i === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });

        // Crisp glowing wireframe edges + vertex specular beads
        ctx.save();
        ctx.lineWidth = 1.45;
        cubeEdges.forEach(([a, b], idx) => {
          const p1 = projected[a];
          const p2 = projected[b];
          const depthAlpha = (0.28 + (1 - Math.max(0, (p1.z + p2.z + cubeRadius * 2) / (cubeRadius * 4))) * 0.45) * intensity;
          ctx.strokeStyle = idx % 3 === 0 ? theme.accent1 : idx % 3 === 1 ? theme.accent2 : theme.accent3;
          ctx.globalAlpha = depthAlpha;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        });

        projected.forEach((pt) => {
          ctx.fillStyle = '#ffffff';
          ctx.globalAlpha = 0.55 * intensity;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }
    };

    const render = () => {
      if (!isHidden) {
        if (!reducedMotion) t += 0.016;
        drawFrame();
      }
      if (!reducedMotion) {
        animId = requestAnimationFrame(render);
      }
    };

    drawFrame();
    if (!reducedMotion) {
      animId = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [sceneIndex, neonGlowPct]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
};

interface ThemeOrbButtonProps {
  sceneIndex: number;
  onCycleScene: () => void;
}

export const ThemeOrbButton: React.FC<ThemeOrbButtonProps> = ({
  sceneIndex,
  onCycleScene,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentTheme = SCENE_THEMES[sceneIndex % SCENE_THEMES.length];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const size = 28;
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let animId = 0;
    let angle = 0;
    let isHidden = document.hidden;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onVis = () => {
      isHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVis);

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;
      const r = size / 2 - 1;

      const grad = ctx.createRadialGradient(
        cx - 4 + Math.cos(angle) * 2.5,
        cy - 4 + Math.sin(angle) * 2.5,
        1.2,
        cx,
        cy,
        r
      );
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.24, currentTheme.accent1);
      grad.addColorStop(0.62, currentTheme.accent2);
      grad.addColorStop(1, currentTheme.accent3);

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Clip interior rings cleanly inside sphere
      ctx.clip();

      // Primary orbiting glossy ring
      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r - 2.2, (r - 2.2) * 0.34, angle, 0, Math.PI * 2);
      ctx.stroke();

      // Secondary counter-rotating subtle prism ring
      ctx.strokeStyle = 'rgba(255,255,255,0.38)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r - 3, (r - 3) * 0.28, -angle * 0.8 + 1.1, 0, Math.PI * 2);
      ctx.stroke();

      // Glossy top-left glass specular dome highlight
      const spec = ctx.createRadialGradient(cx - 4.5, cy - 5.5, 0.4, cx - 4.5, cy - 5.5, 8);
      spec.addColorStop(0, 'rgba(255,255,255,0.95)');
      spec.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.beginPath();
      ctx.arc(cx - 4.5, cy - 5.5, 8, 0, Math.PI * 2);
      ctx.fillStyle = spec;
      ctx.fill();
      ctx.restore();
    };

    const loop = () => {
      if (!isHidden) {
        if (!reducedMotion) angle += 0.036;
        draw();
      }
      if (!reducedMotion) {
        animId = requestAnimationFrame(loop);
      }
    };

    draw();
    if (!reducedMotion) {
      animId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(animId);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [currentTheme]);

  return (
    <button
      type="button"
      onClick={onCycleScene}
      aria-label={`Switch 3D Theme Scene (Current: ${currentTheme.name})`}
      title={`Theme: ${currentTheme.name}`}
      style={{
        boxShadow: `0 0 14px ${currentTheme.accent1}66, 0 0 24px ${currentTheme.accent2}44`,
      }}
      className="w-7 h-7 rounded-full bg-black/75 border border-white/35 flex items-center justify-center overflow-hidden shrink-0 active:scale-90 transition-all cursor-pointer"
    >
      <canvas ref={canvasRef} className="w-[28px] h-[28px] rounded-full block" />
    </button>
  );
};
