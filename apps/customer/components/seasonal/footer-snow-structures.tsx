import * as React from 'react';

interface SvgClassProps {
  className?: string;
}

/**
 * Minimalistic snow-dusted evergreen pine tree with warm gold star and base drift.
 */
export function ChristmasTreeSvg({ className }: SvgClassProps) {
  return (
    <svg viewBox="0 0 44 56" fill="none" className={className} aria-hidden="true">
      {/* Grounded snow shadow & soft snow collar at trunk */}
      <ellipse cx="22" cy="51.5" rx="13" ry="3.2" fill="#DCE8F5" opacity="0.85" />
      <rect x="19.5" y="43" width="5" height="7" rx="1.2" fill="#5D3723" />

      {/* Bottom tier */}
      <path d="M22 21 L39 44.5 Q22 47 5 44.5 Z" fill="#133D2E" />
      <path d="M22 21 L39 44.5 L22 45.8 Z" fill="#0E2E22" opacity="0.45" />
      {/* Snow cap on bottom tier */}
      <path
        d="M12.5 34.5 Q17 37 22 35 Q27 37 31.5 34.5 L35.5 39.8 Q31 41.5 27.5 39.2 Q22 42 16.5 39.2 Q13 41.5 8.5 39.8 Z"
        fill="#FFFFFF"
        opacity="0.96"
      />

      {/* Middle tier */}
      <path d="M22 13 L35 33 Q22 35.5 9 33 Z" fill="#174736" />
      <path d="M22 13 L35 33 L22 34.2 Z" fill="#0E2E22" opacity="0.4" />
      {/* Snow cap on middle tier */}
      <path
        d="M14.5 24.5 Q18 27 22 25.2 Q26 27 29.5 24.5 L32.2 28.6 Q28 30 25.5 28.2 Q22 30.6 18.5 28.2 Q16 30 11.8 28.6 Z"
        fill="#FFFFFF"
        opacity="0.96"
      />

      {/* Top tier */}
      <path d="M22 6 L30.5 21.5 Q22 23.5 13.5 21.5 Z" fill="#1B523E" />
      {/* Fresh snow crown on top */}
      <path d="M22 6 L26.2 13.8 Q24 15.2 22 13.8 Q20 15.2 17.8 13.8 Z" fill="#FFFFFF" />

      {/* Warm subtle fairy lights */}
      <circle cx="17.5" cy="29.5" r="1.15" fill="#FDFADB" />
      <circle cx="26.5" cy="36" r="1.15" fill="#F7D594" />
      <circle cx="15" cy="40.5" r="1.1" fill="#FDFADB" />
      <circle cx="24.5" cy="22" r="1.05" fill="#F7D594" />

      {/* Apex cream-gold star */}
      <path
        d="M22 1.2 L23.1 3.7 L25.8 4 L23.8 5.8 L24.3 8.4 L22 7.1 L19.7 8.4 L20.2 5.8 L18.2 4 L20.9 3.7 Z"
        fill="#FDFADB"
      />
    </svg>
  );
}

/**
 * Minimalist sculpted snowman with crimson scarf and charcoal hat.
 */
export function SnowmanSvg({ className }: SvgClassProps) {
  return (
    <svg viewBox="0 0 38 46" fill="none" className={className} aria-hidden="true">
      {/* Snow base collar */}
      <ellipse cx="19" cy="42.5" rx="11.5" ry="2.8" fill="#D9E6F4" opacity="0.9" />

      {/* Bottom sphere */}
      <circle cx="19" cy="33.5" r="9.2" fill="#FFFFFF" />
      <path d="M11.2 38.2 A9.2 9.2 0 0 0 26.8 38.2 A9.2 7.5 0 0 1 11.2 38.2 Z" fill="#DCE8F5" />

      {/* Middle torso sphere */}
      <circle cx="19" cy="22.5" r="6.8" fill="#FFFFFF" />
      <path d="M13.2 26 A6.8 6.8 0 0 0 24.8 26 A6.8 5.5 0 0 1 13.2 26 Z" fill="#DCE8F5" />

      {/* Twig arms */}
      <path
        d="M12.5 22.5 L6.5 18.5 M8.8 20 L7.8 17"
        stroke="#5A3A28"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M25.5 22.5 L31.5 18.5 M29.2 20 L30.2 17"
        stroke="#5A3A28"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* Buttons */}
      <circle cx="19" cy="21.5" r="0.85" fill="#2A3441" />
      <circle cx="19" cy="24.8" r="0.85" fill="#2A3441" />
      <circle cx="19" cy="31.5" r="0.9" fill="#2A3441" />

      {/* Crimson & cream scarf */}
      <rect x="13.5" y="16.4" width="11" height="2.6" rx="1.3" fill="#A61816" />
      <path d="M21.5 18.4 L24.5 24.8 L21.8 25.4 L19.6 18.8 Z" fill="#BC1D1A" />
      <rect x="14.5" y="17.2" width="3.5" height="0.9" rx="0.4" fill="#FDFADB" opacity="0.85" />

      {/* Head sphere */}
      <circle cx="19" cy="12.6" r="4.9" fill="#FFFFFF" />
      {/* Eyes & carrot nose */}
      <circle cx="17.3" cy="11.6" r="0.65" fill="#1F2937" />
      <circle cx="20.7" cy="11.6" r="0.65" fill="#1F2937" />
      <path d="M19 12.6 L23.5 13.4 L19 14 Z" fill="#E67E3B" />

      {/* Charcoal top hat with snow dusting */}
      <rect x="12.8" y="7.5" width="12.4" height="1.7" rx="0.85" fill="#22252A" />
      <rect x="14.8" y="2.4" width="8.4" height="5.4" rx="1" fill="#22252A" />
      <rect x="14.8" y="6.3" width="8.4" height="1.2" fill="#BC1D1A" />
      <path d="M15.2 2.4 Q19 1.6 22.8 2.4 Z" fill="#FFFFFF" opacity="0.95" />
    </svg>
  );
}

/**
 * Minimalist snow igloo dome with warm cream lantern glow inside the entrance.
 */
export function SnowIglooSvg({ className }: SvgClassProps) {
  return (
    <svg viewBox="0 0 64 40" fill="none" className={className} aria-hidden="true">
      {/* Snow base */}
      <ellipse cx="32" cy="36" rx="28" ry="3.5" fill="#DCE8F5" opacity="0.9" />

      {/* Main snow dome */}
      <path d="M8 35.5 C8 16.5 18 7.5 32 7.5 C46 7.5 56 16.5 56 35.5 Z" fill="#FFFFFF" />
      {/* Cool lower shading */}
      <path d="M8 35.5 C8 28 14 23 22 21.5 C16 25 14 30 14 35.5 Z" fill="#E3EEF8" />
      <path d="M56 35.5 C56 26 49 18 39 14 C46 19 50 26.5 50 35.5 Z" fill="#DCE8F5" />

      {/* Subtle ice-block course arcs */}
      <path
        d="M14.5 19.5 Q32 16 49.5 19.5"
        stroke="#C5D7EA"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <path
        d="M10 27.2 Q32 23.8 54 27.2"
        stroke="#C5D7EA"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <path
        d="M24 10.5 L23 17.5 M40 10.5 L41 17.5 M18 19 L17 25.5 M32 17.8 L32 25 M46 19 L47 25.5"
        stroke="#C5D7EA"
        strokeWidth="0.85"
        strokeLinecap="round"
      />

      {/* Entrance tunnel */}
      <path
        d="M24 35.8 L24 27.5 C24 22.8 27.5 20.5 32 20.5 C36.5 20.5 40 22.8 40 27.5 L40 35.8 Z"
        fill="#EEF5FC"
        stroke="#C5D7EA"
        strokeWidth="0.9"
      />
      {/* Warm glowing interior doorway */}
      <path
        d="M26.8 35.8 L26.8 28.5 C26.8 25.4 29 23.5 32 23.5 C35 23.5 37.2 25.4 37.2 28.5 L37.2 35.8 Z"
        fill="#FCECC5"
      />
      <ellipse cx="32" cy="31" rx="3.5" ry="4" fill="#FFF8E2" opacity="0.85" />

      {/* Top snow crest sheen */}
      <path d="M21 10.5 Q32 7 43 10.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Sculpted snow mound with frosted snow crystal spire and warm snow-capped lantern post.
 */
export function SnowLanternMoundSvg({ className }: SvgClassProps) {
  return (
    <svg viewBox="0 0 42 36" fill="none" className={className} aria-hidden="true">
      {/* Snow mound drift */}
      <path d="M2 33 Q12 24 23 28 Q32 22 40 33 Z" fill="#FFFFFF" />
      <path d="M4 33 Q13 27 23 30 Q32 26 38 33 Z" fill="#DCE8F5" />

      {/* Small snow lantern post */}
      <rect x="13" y="16" width="2" height="14" rx="0.8" fill="#5A3928" />
      {/* Lantern housing & warm glow */}
      <rect x="10.8" y="10.5" width="6.4" height="6" rx="1" fill="#2A2422" />
      <rect x="11.9" y="11.5" width="4.2" height="4" rx="0.6" fill="#FDFADB" />
      <circle cx="14" cy="13.5" r="5" fill="#FDFADB" opacity="0.22" />
      {/* Snow cap on lantern roof */}
      <path d="M9.6 10.8 L14 7.5 L18.4 10.8 Z" fill="#2A2422" />
      <path d="M9.5 10.6 Q14 6.6 18.5 10.6 Q14 9.5 9.5 10.6 Z" fill="#FFFFFF" />

      {/* Sculpted miniature ice/snow crystal cluster */}
      <path d="M29 30 L31.5 21 L34 30 Z" fill="#EBF4FC" />
      <path d="M26 30.5 L28 24.5 L30 30.5 Z" fill="#FFFFFF" />
      <path d="M32.5 30.5 L34.5 25 L36.5 30.5 Z" fill="#DCE8F5" />
    </svg>
  );
}
