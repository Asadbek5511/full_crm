import type { TechKey } from './techData'

// Brand marks for the course thumbnails, rendered inline so no extra assets
// are required.
export function TechLogo({ tech }: { tech: TechKey }) {
  switch (tech) {
    case 'react':
      return (
        <svg viewBox="-11.5 -10.23 23 20.46" color="#61DAFB" aria-hidden>
          <circle r="2.05" fill="currentColor" stroke="none" />
          <g stroke="currentColor" strokeWidth="1" fill="none">
            <ellipse rx="11" ry="4.2" />
            <ellipse rx="11" ry="4.2" transform="rotate(60)" />
            <ellipse rx="11" ry="4.2" transform="rotate(120)" />
          </g>
        </svg>
      )
    case 'go':
      return (
        <svg viewBox="0 0 64 32" aria-hidden>
          <text x="32" y="24" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="26" fill="#00ACD7">
            Go
          </text>
        </svg>
      )
    case 'cpp':
      return (
        <svg viewBox="0 0 64 40" aria-hidden>
          <text x="30" y="30" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="26" fill="#00599C">
            C++
          </text>
        </svg>
      )
    case 'php':
    default:
      return (
        <svg viewBox="0 0 64 40" aria-hidden>
          <ellipse cx="32" cy="20" rx="30" ry="15" fill="#777BB4" opacity="0.15" />
          <text x="32" y="27" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontStyle="italic" fontSize="22" fill="#777BB4">
            php
          </text>
        </svg>
      )
  }
}
