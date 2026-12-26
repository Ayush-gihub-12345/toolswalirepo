import React, { useState } from 'react';
import { gameHues, gameIdFromName, gameMonogram } from '../lib/game-library.js';
import { useGameLibrary } from '../hooks/useGameLibrary.js';

/** Generated colour pair derived from the game's name: the fallback graphic and the tint for result banners. */
export function gameGradient(name) {
  const [a, b] = gameHues(name);
  return `linear-gradient(135deg, hsl(${a} 72% 36%), hsl(${b} 78% 24%))`;
}

const SIZES = { sm: 'h-10 w-10 text-sm rounded-sm', md: 'h-16 w-16 text-xl rounded-md', lg: 'h-24 w-24 text-3xl rounded-2xl' };

/**
 * Cover tile. Shows the store thumbnail when one is available for the game (from the lookup service),
 * and otherwise a generated graphic: a colour pair and the game's initials. Never uses any other artwork.
 */
export default function GameBadge({ name, size = 'sm', image, className = '' }) {
  const { games } = useGameLibrary();
  const [failed, setFailed] = useState(false);
  const src = image || games.find((g) => g.id === gameIdFromName(name))?.image || null;

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden font-extrabold tracking-tight text-white ${SIZES[size]} ${className}`}
      style={{ background: gameGradient(name) }}
    >
      {src && !failed ? (
        <img src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <>
          <svg className="absolute inset-0 h-full w-full opacity-20" viewBox="0 0 40 40" preserveAspectRatio="none">
            <defs>
              <pattern id="gb-lines" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                <line x1="0" y1="0" x2="0" y2="8" stroke="white" strokeWidth="2" />
              </pattern>
            </defs>
            <rect width="40" height="40" fill="url(#gb-lines)" />
          </svg>
          <span className="relative drop-shadow">{gameMonogram(name)}</span>
        </>
      )}
    </span>
  );
}
