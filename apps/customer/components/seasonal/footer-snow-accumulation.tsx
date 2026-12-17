'use client';

import * as React from 'react';
import { useSeasonalEffects } from './seasonal-provider';
import {
  ChristmasTreeSvg,
  SnowIglooSvg,
  SnowLanternMoundSvg,
  SnowmanSvg,
} from './footer-snow-structures';
import {
  CubicSegment,
  DESKTOP_SNOW_SEGMENTS,
  MOBILE_SNOW_SEGMENTS,
  sampleContourYAtX,
} from './snow-contour';

// Sculpted snowbank body sitting seamlessly along the footer DESKTOP_WAVE_PATH (viewBox 0 0 1440 420)
const DESKTOP_SNOW_BANK =
  'M 0,41 C 30,41 42,31 70,31 C 104,31 116,45 150,45 C 228,45 252,30 330,30 C 408,30 432,46 510,46 C 588,46 612,30 690,30 C 768,30 792,48 870,48 C 948,48 972,29 1050,29 C 1134,29 1158,51 1240,51 C 1300,51 1320,31 1380,31 C 1408,31 1416,39 1440,39 L 1440,51.5 C 1413,51.5 1407,43.5 1380,43.5 C 1317,43.5 1303,79.5 1240,79.5 C 1155,79.5 1136,41.5 1050,41.5 C 969,41.5 951,71.5 870,71.5 C 789,71.5 771,41.5 690,41.5 C 609,41.5 591,67.5 510,67.5 C 429,67.5 411,41.5 330,41.5 C 249,41.5 231,65.5 150,65.5 C 114,65.5 106,43.5 70,43.5 C 39,43.5 32,53.5 0,53.5 Z';

const DESKTOP_SNOW_TOP_RIDGE =
  'M 0,41 C 30,41 42,31 70,31 C 104,31 116,45 150,45 C 228,45 252,30 330,30 C 408,30 432,46 510,46 C 588,46 612,30 690,30 C 768,30 792,48 870,48 C 948,48 972,29 1050,29 C 1134,29 1158,51 1240,51 C 1300,51 1320,31 1380,31 C 1408,31 1416,39 1440,39';

const DESKTOP_SNOW_LOWER_LIP =
  'M 0,52 C 32,52 39,42 70,42 C 106,42 114,64 150,64 C 231,64 249,40 330,40 C 411,40 429,66 510,66 C 591,66 609,40 690,40 C 771,40 789,70 870,70 C 951,70 969,40 1050,40 C 1136,40 1155,78 1240,78 C 1303,78 1317,42 1380,42 C 1407,42 1413,50 1440,50';

// Mobile sculpted snowbank matching MOBILE_WAVE_PATH (viewBox 0 0 525 450)
const MOBILE_SNOW_BANK =
  'M 0,41 C 28,41 38,31 65,31 C 97,31 108,46 140,46 C 179,46 192,30 230,30 C 269,30 282,47 320,47 C 359,47 372,30 410,30 C 440,30 451,45 480,45 C 499,45 507,39 525,39 L 525,51.5 C 505,51.5 500,65.5 480,65.5 C 449,65.5 442,41.5 410,41.5 C 370,41.5 361,69.5 320,69.5 C 280,69.5 271,41.5 230,41.5 C 190,41.5 181,67.5 140,67.5 C 106,67.5 99,43.5 65,43.5 C 36,43.5 29,53.5 0,53.5 Z';

const MOBILE_SNOW_TOP_RIDGE =
  'M 0,41 C 28,41 38,31 65,31 C 97,31 108,46 140,46 C 179,46 192,30 230,30 C 269,30 282,47 320,47 C 359,47 372,30 410,30 C 440,30 451,45 480,45 C 499,45 507,39 525,39';

const MOBILE_SNOW_LOWER_LIP =
  'M 0,52 C 29,52 36,42 65,42 C 99,42 106,66 140,66 C 181,66 190,40 230,40 C 271,40 280,68 320,68 C 361,68 370,40 410,40 C 442,40 449,64 480,64 C 500,64 505,50 525,50';

const DESKTOP_POWDER_DRIFTS = [
  { cx: 146, cy: 55, rx: 22, ry: 4.5 },
  { cx: 512, cy: 56, rx: 28, ry: 5 },
  { cx: 872, cy: 59, rx: 26, ry: 5 },
  { cx: 1236, cy: 64, rx: 34, ry: 6 },
];

const MOBILE_POWDER_DRIFTS = [
  { cx: 140, cy: 56, rx: 14, ry: 4 },
  { cx: 320, cy: 58, rx: 16, ry: 4.5 },
  { cx: 480, cy: 55, rx: 12, ry: 3.8 },
];

function getPropStyle(
  segments: CubicSegment[],
  viewWidth: number,
  viewHeight: number,
  x: number,
  sinkPct = 86,
): React.CSSProperties {
  const y = sampleContourYAtX(segments, viewWidth, x);
  return {
    left: `${(x / viewWidth) * 100}%`,
    top: `${(y / viewHeight) * 100}%`,
    transform: `translate(-50%, -${sinkPct}%)`,
  };
}

export function FooterSnowAccumulation() {
  const { snowfallEnabled, footerSnowEnabled } = useSeasonalEffects();

  if (!snowfallEnabled || !footerSnowEnabled) {
    return null;
  }

  return (
    <div
      className="footer-snow-accumulation absolute inset-0 w-full h-full pointer-events-none z-0"
      style={{ overflowX: 'clip', overflowY: 'visible' }}
      aria-hidden="true"
    >
      {/* Shared SVG Filters & Cool Winter Snow Gradients */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <linearGradient id="footer-snow-fill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="48%" stopColor="#F5F9FD" />
            <stop offset="82%" stopColor="#E6EFF8" />
            <stop offset="100%" stopColor="#D7E4F2" />
          </linearGradient>

          <filter
            id="footer-snow-ambient-shadow"
            x="-5%"
            y="-40%"
            width="110%"
            height="220%"
            colorInterpolationFilters="sRGB"
          >
            <feDropShadow
              dx="0"
              dy="-1.5"
              stdDeviation="1.6"
              floodColor="#480505"
              floodOpacity="0.32"
            />
            <feDropShadow
              dx="0"
              dy="2.2"
              stdDeviation="2.0"
              floodColor="#7C9AB8"
              floodOpacity="0.28"
            />
          </filter>

          <filter id="footer-snow-soft-blur" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>

          <clipPath id="footer-snow-desktop-clip">
            <path d={DESKTOP_SNOW_BANK} />
          </clipPath>

          <clipPath id="footer-snow-mobile-clip">
            <path d={MOBILE_SNOW_BANK} />
          </clipPath>
        </defs>
      </svg>

      {/* Desktop & Tablet Snow Drift Along Footer Contour */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible hidden md:block footer-snow-settle"
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d={DESKTOP_SNOW_BANK}
          fill="url(#footer-snow-fill)"
          filter="url(#footer-snow-ambient-shadow)"
        />

        <g clipPath="url(#footer-snow-desktop-clip)">
          <path
            d={DESKTOP_SNOW_LOWER_LIP}
            fill="none"
            stroke="#98B5D1"
            strokeWidth="5.5"
            strokeLinecap="round"
            opacity="0.32"
            filter="url(#footer-snow-soft-blur)"
          />

          {DESKTOP_POWDER_DRIFTS.map((drift) => (
            <ellipse
              key={drift.cx}
              cx={drift.cx}
              cy={drift.cy}
              rx={drift.rx}
              ry={drift.ry}
              fill="#FFFFFF"
              opacity="0.72"
              filter="url(#footer-snow-soft-blur)"
            />
          ))}

          <path
            d={DESKTOP_SNOW_TOP_RIDGE}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.96"
          />
        </g>
      </svg>

      {/* Desktop Proportional Snow Diorama (Trees & Snow Structures) */}
      <div className="hidden md:block absolute inset-0 pointer-events-none footer-snow-settle">
        <div
          className="absolute w-[34px] h-[44px]"
          style={getPropStyle(DESKTOP_SNOW_SEGMENTS, 1440, 420, 82, 85)}
        >
          <ChristmasTreeSvg className="w-full h-full drop-shadow-[0_2px_4px_rgba(72,5,5,0.28)]" />
        </div>
        <div
          className="absolute w-[24px] h-[31px]"
          style={getPropStyle(DESKTOP_SNOW_SEGMENTS, 1440, 420, 114, 86)}
        >
          <ChristmasTreeSvg className="w-full h-full drop-shadow-[0_2px_4px_rgba(72,5,5,0.25)]" />
        </div>

        <div
          className="absolute w-[28px] h-[36px]"
          style={getPropStyle(DESKTOP_SNOW_SEGMENTS, 1440, 420, 686, 86)}
        >
          <ChristmasTreeSvg className="w-full h-full drop-shadow-[0_2px_4px_rgba(72,5,5,0.28)]" />
        </div>

        <div
          className="absolute w-[36px] h-[46px]"
          style={getPropStyle(DESKTOP_SNOW_SEGMENTS, 1440, 420, 1236, 85)}
        >
          <ChristmasTreeSvg className="w-full h-full drop-shadow-[0_2px_4px_rgba(72,5,5,0.28)]" />
        </div>
        <div
          className="absolute w-[25px] h-[32px]"
          style={getPropStyle(DESKTOP_SNOW_SEGMENTS, 1440, 420, 1272, 86)}
        >
          <ChristmasTreeSvg className="w-full h-full drop-shadow-[0_2px_4px_rgba(72,5,5,0.25)]" />
        </div>

        <div
          className="absolute w-[31px] h-[38px]"
          style={getPropStyle(DESKTOP_SNOW_SEGMENTS, 1440, 420, 246, 86)}
        >
          <SnowmanSvg className="w-full h-full drop-shadow-[0_2px_4px_rgba(72,5,5,0.28)]" />
        </div>

        <div
          className="absolute w-[36px] h-[31px]"
          style={getPropStyle(DESKTOP_SNOW_SEGMENTS, 1440, 420, 512, 86)}
        >
          <SnowLanternMoundSvg className="w-full h-full drop-shadow-[0_2px_4px_rgba(72,5,5,0.24)]" />
        </div>

        <div
          className="absolute w-[56px] h-[35px]"
          style={getPropStyle(DESKTOP_SNOW_SEGMENTS, 1440, 420, 966, 86)}
        >
          <SnowIglooSvg className="w-full h-full drop-shadow-[0_2px_5px_rgba(72,5,5,0.28)]" />
        </div>

        <div
          className="absolute w-[32px] h-[27px]"
          style={getPropStyle(DESKTOP_SNOW_SEGMENTS, 1440, 420, 1368, 86)}
        >
          <SnowLanternMoundSvg className="w-full h-full drop-shadow-[0_2px_4px_rgba(72,5,5,0.24)]" />
        </div>
      </div>

      {/* Mobile Snow Drift Along Footer Contour */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible md:hidden footer-snow-settle"
        viewBox="0 0 525 450"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d={MOBILE_SNOW_BANK}
          fill="url(#footer-snow-fill)"
          filter="url(#footer-snow-ambient-shadow)"
        />

        <g clipPath="url(#footer-snow-mobile-clip)">
          <path
            d={MOBILE_SNOW_LOWER_LIP}
            fill="none"
            stroke="#98B5D1"
            strokeWidth="4.2"
            strokeLinecap="round"
            opacity="0.32"
            filter="url(#footer-snow-soft-blur)"
          />

          {MOBILE_POWDER_DRIFTS.map((drift) => (
            <ellipse
              key={drift.cx}
              cx={drift.cx}
              cy={drift.cy}
              rx={drift.rx}
              ry={drift.ry}
              fill="#FFFFFF"
              opacity="0.72"
              filter="url(#footer-snow-soft-blur)"
            />
          ))}

          <path
            d={MOBILE_SNOW_TOP_RIDGE}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.96"
          />
        </g>
      </svg>

      {/* Mobile Proportional Snow Diorama */}
      <div className="md:hidden absolute inset-0 pointer-events-none footer-snow-settle">
        <div
          className="absolute w-[26px] h-[34px]"
          style={getPropStyle(MOBILE_SNOW_SEGMENTS, 525, 450, 56, 85)}
        >
          <ChristmasTreeSvg className="w-full h-full drop-shadow-[0_2px_4px_rgba(72,5,5,0.28)]" />
        </div>
        <div
          className="absolute w-[25px] h-[30px]"
          style={getPropStyle(MOBILE_SNOW_SEGMENTS, 525, 450, 140, 86)}
        >
          <SnowmanSvg className="w-full h-full drop-shadow-[0_2px_4px_rgba(72,5,5,0.28)]" />
        </div>
        <div
          className="absolute w-[44px] h-[28px]"
          style={getPropStyle(MOBILE_SNOW_SEGMENTS, 525, 450, 322, 86)}
        >
          <SnowIglooSvg className="w-full h-full drop-shadow-[0_2px_4px_rgba(72,5,5,0.28)]" />
        </div>
        <div
          className="absolute w-[28px] h-[36px]"
          style={getPropStyle(MOBILE_SNOW_SEGMENTS, 525, 450, 454, 85)}
        >
          <ChristmasTreeSvg className="w-full h-full drop-shadow-[0_2px_4px_rgba(72,5,5,0.28)]" />
        </div>
        <div
          className="absolute w-[20px] h-[25px]"
          style={getPropStyle(MOBILE_SNOW_SEGMENTS, 525, 450, 482, 86)}
        >
          <ChristmasTreeSvg className="w-full h-full drop-shadow-[0_2px_4px_rgba(72,5,5,0.24)]" />
        </div>
      </div>
    </div>
  );
}
