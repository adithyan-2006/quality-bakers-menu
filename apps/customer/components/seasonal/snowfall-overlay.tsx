'use client';

import * as React from 'react';
import { SnowfallIntensity } from '@qbm/config';
import { useSeasonalEffects } from './seasonal-provider';
import {
  DESKTOP_CREAM_WAVE_SEGMENTS,
  DESKTOP_SNOW_SEGMENTS,
  MOBILE_CREAM_WAVE_SEGMENTS,
  MOBILE_SNOW_SEGMENTS,
  sampleContourYAtX,
} from './snow-contour';

type FlakeKind = 'orb' | 'star' | 'crystal';

interface Flake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  opacity: number;
  depth: 0 | 1 | 2;
  kind: FlakeKind;
  rotation: number;
  rotationSpeed: number;
  tiltFreq: number;
}

const INTENSITY_PRESETS: Record<
  SnowfallIntensity,
  { density: number; minCount: number; maxCount: number; opacityScale: number }
> = {
  minimal: { density: 0.000052, minCount: 42, maxCount: 84, opacityScale: 0.96 },
  gentle: { density: 0.000078, minCount: 62, maxCount: 120, opacityScale: 1.02 },
  festive: { density: 0.000112, minCount: 88, maxCount: 165, opacityScale: 1.08 },
};

const SIX_BRANCH_ANGLES = [
  0,
  Math.PI / 3,
  (2 * Math.PI) / 3,
  Math.PI,
  (4 * Math.PI) / 3,
  (5 * Math.PI) / 3,
];

function createFlake(width: number, height: number, randomY: boolean): Flake {
  const roll = Math.random();
  const depth: 0 | 1 | 2 = roll < 0.38 ? 0 : roll < 0.76 ? 1 : 2;

  let kind: FlakeKind = 'orb';
  if (depth === 1) {
    const kRoll = Math.random();
    kind = kRoll < 0.28 ? 'star' : kRoll < 0.48 ? 'crystal' : 'orb';
  } else if (depth === 2) {
    const kRoll = Math.random();
    kind = kRoll < 0.56 ? 'crystal' : kRoll < 0.82 ? 'star' : 'orb';
  }

  const radius =
    kind === 'crystal'
      ? depth === 2
        ? 4.4 + Math.random() * 2.6
        : 3.2 + Math.random() * 1.4
      : kind === 'star'
        ? 2.5 + Math.random() * 1.6
        : depth === 0
          ? 0.95 + Math.random() * 0.75
          : depth === 1
            ? 1.55 + Math.random() * 0.95
            : 2.3 + Math.random() * 1.0;

  const speedY =
    depth === 0
      ? 16 + Math.random() * 11
      : depth === 1
        ? 24 + Math.random() * 14
        : 32 + Math.random() * 16;

  const opacity =
    depth === 0
      ? 0.26 + Math.random() * 0.18
      : depth === 1
        ? 0.45 + Math.random() * 0.22
        : 0.65 + Math.random() * 0.24;

  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -radius * 3 - Math.random() * 28,
    radius,
    speedY,
    driftX: (Math.random() - 0.32) * (depth === 0 ? 5 : 9),
    swayAmp: depth === 0 ? 9 + Math.random() * 8 : 13 + Math.random() * 15,
    swayFreq: 0.35 + Math.random() * 0.45,
    phase: Math.random() * Math.PI * 2,
    opacity,
    depth,
    kind,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.55,
    tiltFreq: 0.5 + Math.random() * 0.7,
  };
}

function drawOrbFlake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha: number,
) {
  // Soft outer halo
  ctx.fillStyle = `rgba(240, 248, 255, ${(alpha * 0.28).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.65, 0, Math.PI * 2);
  ctx.fill();

  // Crisp snow core
  ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.9, 0, Math.PI * 2);
  ctx.fill();
}

function drawStarFlake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  alpha: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
  ctx.lineWidth = 0.8;
  ctx.lineCap = 'round';

  const arm = radius * 1.35;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI) / 3;
    const dx = Math.cos(angle) * arm;
    const dy = Math.sin(angle) * arm;
    ctx.moveTo(-dx, -dy);
    ctx.lineTo(dx, dy);
  }
  ctx.stroke();

  ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 1.1).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(0.75, radius * 0.3), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrystalFlake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  tiltScale: number,
  alpha: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(1, tiltScale);

  // Subtle frosty halo behind crystal
  ctx.fillStyle = `rgba(235, 245, 255, ${(alpha * 0.14).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
  ctx.lineWidth = Math.max(0.75, radius * 0.14);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const r = radius;
  const branchPos1 = r * 0.48;
  const branchLen1 = r * 0.28;
  const branchPos2 = r * 0.74;
  const branchLen2 = r * 0.2;

  ctx.beginPath();
  for (let i = 0; i < SIX_BRANCH_ANGLES.length; i++) {
    const angle = SIX_BRANCH_ANGLES[i]!;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    // Main radial spine
    ctx.moveTo(0, 0);
    ctx.lineTo(cos * r, sin * r);

    // First chevron dendrite pair (±52 deg off arm)
    const bx1 = cos * branchPos1;
    const by1 = sin * branchPos1;
    const leftAngle = angle - 0.88;
    const rightAngle = angle + 0.88;

    ctx.moveTo(bx1 + Math.cos(leftAngle) * branchLen1, by1 + Math.sin(leftAngle) * branchLen1);
    ctx.lineTo(bx1, by1);
    ctx.lineTo(bx1 + Math.cos(rightAngle) * branchLen1, by1 + Math.sin(rightAngle) * branchLen1);

    // Second outer chevron dendrite pair
    const bx2 = cos * branchPos2;
    const by2 = sin * branchPos2;
    ctx.moveTo(bx2 + Math.cos(leftAngle) * branchLen2, by2 + Math.sin(leftAngle) * branchLen2);
    ctx.lineTo(bx2, by2);
    ctx.lineTo(bx2 + Math.cos(rightAngle) * branchLen2, by2 + Math.sin(rightAngle) * branchLen2);
  }
  ctx.stroke();

  // Tiny center hex/core glint
  ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 1.1).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(0.85, r * 0.16), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function SnowfallOverlay() {
  const { snowfallEnabled, footerSnowEnabled, intensity } = useSeasonalEffects();
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mql.matches);
    update();
    mql.addEventListener('change', update);
    return () => mql.removeEventListener('change', update);
  }, []);

  React.useEffect(() => {
    if (!snowfallEnabled || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const preset = INTENSITY_PRESETS[intensity] ?? INTENSITY_PRESETS.minimal;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let flakes: Flake[] = [];
    let rafId: number | null = null;
    let lastTime = performance.now();
    let elapsed = 0;

    const targetFlakeCount = (w: number, h: number) =>
      Math.max(preset.minCount, Math.min(preset.maxCount, Math.round(w * h * preset.density)));

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const desired = targetFlakeCount(width, height);
      if (flakes.length === 0) {
        flakes = Array.from({ length: desired }, () => createFlake(width, height, true));
      } else if (flakes.length < desired) {
        const extra = desired - flakes.length;
        for (let i = 0; i < extra; i++) {
          flakes.push(createFlake(width, height, true));
        }
      } else if (flakes.length > desired) {
        flakes.length = desired;
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const getFooterSnowLimitY = (x: number, footerRect: DOMRect, isDesktop: boolean): number => {
      const segments = isDesktop
        ? footerSnowEnabled
          ? DESKTOP_SNOW_SEGMENTS
          : DESKTOP_CREAM_WAVE_SEGMENTS
        : footerSnowEnabled
          ? MOBILE_SNOW_SEGMENTS
          : MOBILE_CREAM_WAVE_SEGMENTS;
      const viewW = isDesktop ? 1440 : 525;
      const viewH = isDesktop ? 420 : 450;
      const u = Math.max(0, Math.min(1, (x - footerRect.left) / Math.max(1, footerRect.width)));
      const contourY = sampleContourYAtX(segments, viewW, u * viewW);
      return footerRect.top + (contourY / viewH) * footerRect.height + 1.5;
    };

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame);
        return;
      }

      elapsed += dt;
      const mountFade = Math.min(1, elapsed / 0.9);

      ctx.clearRect(0, 0, width, height);

      const footerEl = document.querySelector('footer[data-seasonal-footer="true"]');
      const footerRect = footerEl ? footerEl.getBoundingClientRect() : null;
      const clipToFooterLine = Boolean(
        footerRect && footerRect.top < height && footerRect.width > 0,
      );
      const isDesktop = width >= 768;

      if (clipToFooterLine && footerRect) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(width, 0);
        const steps = 64;
        for (let s = steps; s >= 0; s--) {
          const sx = (s / steps) * width;
          const sy = Math.min(height, getFooterSnowLimitY(sx, footerRect, isDesktop));
          ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.clip();
      }

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (!f) continue;

        f.y += f.speedY * dt;
        const swayOffset = Math.sin(elapsed * f.swayFreq + f.phase) * f.swayAmp * dt;
        f.x += f.driftX * dt + swayOffset;
        f.rotation += f.rotationSpeed * dt;

        const maxY =
          clipToFooterLine && footerRect
            ? Math.min(height, getFooterSnowLimitY(f.x, footerRect, isDesktop))
            : height;

        if (f.y > maxY + f.radius * 2) {
          flakes[i] = createFlake(width, height, false);
          continue;
        }
        if (f.x < -24) f.x = width + 20;
        if (f.x > width + 24) f.x = -20;

        const alpha = Math.min(1, f.opacity * preset.opacityScale * mountFade);

        if (f.kind === 'crystal') {
          const tiltScale = 0.72 + 0.28 * Math.cos(elapsed * f.tiltFreq + f.phase);
          drawCrystalFlake(ctx, f.x, f.y, f.radius, f.rotation, tiltScale, alpha * 0.92);
        } else if (f.kind === 'star') {
          drawStarFlake(ctx, f.x, f.y, f.radius, f.rotation, alpha * 0.9);
        } else {
          drawOrbFlake(ctx, f.x, f.y, f.radius, alpha);
        }
      }

      if (clipToFooterLine) {
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [snowfallEnabled, footerSnowEnabled, intensity, reducedMotion]);

  if (!snowfallEnabled || reducedMotion) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-[35]"
    />
  );
}
