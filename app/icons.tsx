// Inline SVG icon set (stroke style, inherits currentColor). Used across the
// shell navigation, homepage feature grid and steps. Icons animate via CSS
// on their parents' hover — see .nav-ic / .feature-icon in globals.css.
type IconProps = { className?: string };

function base(path: React.ReactNode) {
  return function Icon({ className }: IconProps) {
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {path}
      </svg>
    );
  };
}

export const IconTarget = base(
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1.2" fill="currentColor" />
  </>,
);

export const IconBook = base(
  <>
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z" />
    <path d="M4 18V5.5" />
    <path d="M8 7.5h8" />
  </>,
);

export const IconNotebook = base(
  <>
    <path d="M5 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5Z" />
    <path d="M5 3v18" />
    <path d="M9 8h6M9 12h6" />
    <path d="M15.5 15.5 18 18M18 15.5 15.5 18" />
  </>,
);

export const IconChart = base(
  <>
    <path d="M4 4v16h16" />
    <path d="M8 16v-5M12 16V8M16 16v-8" />
  </>,
);

export const IconPlay = base(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M10 8.5v7l6-3.5Z" fill="currentColor" stroke="none" />
  </>,
);

export const IconLayers = base(
  <>
    <path d="m12 3 9 5-9 5-9-5Z" />
    <path d="m3 13 9 5 9-5" />
  </>,
);

export const IconBolt = base(
  <path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5Z" />,
);

export const IconCheck = base(<path d="m4.5 12.5 5 5 10-11" />);

export const IconArrow = base(<path d="M4 12h15M13 6l6 6-6 6" />);

export const IconRefresh = base(
  <>
    <path d="M20 12a8 8 0 1 1-2.34-5.66" />
    <path d="M20 3v4h-4" />
  </>,
);

export const IconTrophy = base(
  <>
    <path d="M7 4h10v5a5 5 0 0 1-10 0Z" />
    <path d="M7 5H4a2 2 0 0 0 2 5h1M17 5h3a2 2 0 0 1-2 5h-1" />
    <path d="M12 14v3M8.5 20h7M12 17l-1.5 3h3Z" />
  </>,
);

export const IconClock = base(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.5 2" />
  </>,
);

// Subject icons for the /practice B Glow cards (approved mockup,
// 2026-12-25), keyed by subject slug.
export const subjectIcons: Record<string, (props: IconProps) => React.ReactNode> = {
  "bangla-grammar": base(
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13z" />
      <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
    </>,
  ),
  "bangla-literature": base(
    <>
      <path d="M20 4c-6 0-12 6-13 13l-2 3 3-2C15 17 20 11 20 4z" />
      <path d="M7 17C10 12 14 8 18 6" />
    </>,
  ),
  "english-grammar": base(
    <>
      <path d="M4 20 9 5l5 15" />
      <path d="M6 15h6" />
      <path d="M15 9h6M18 6v3c0 4-2 7-5 9M15 12c1 3 3 5 6 6" />
    </>,
  ),
  "english-literature": base(
    <>
      <path d="M7 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7" />
      <path d="M7 4a2 2 0 0 0-2 2v1h4M7 20a2 2 0 0 1-2-2v-1h4" />
      <path d="M11 9h5M11 13h5" />
    </>,
  ),
  "bangladesh-affairs": base(
    <>
      <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.6" />
    </>,
  ),
  "international-affairs": base(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z" />
    </>,
  ),
  geography: base(
    <>
      <path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15z" />
      <path d="M5 19c3-6 7-9 11-11" />
    </>,
  ),
  "general-science": base(
    <>
      <path d="M10 3h4M11 3v6l-5 9a2 2 0 0 0 1.8 3h8.4A2 2 0 0 0 18 18l-5-9V3" />
      <path d="M8 15h8" />
    </>,
  ),
  ict: base(
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="10" y="10" width="4" height="4" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
    </>,
  ),
  math: base(<path d="M18 5H8l6 7-6 7h10" />),
  "mental-ability": base(
    <path d="M9 4a2 2 0 1 1 4 0h4v5a2 2 0 1 0 0 4v5h-5a2 2 0 1 1-4 0H4v-5a2 2 0 1 0 0-4V4h5z" />,
  ),
  ethics: base(
    <>
      <path d="M12 4v16M6 20h12M12 6H5m7 0h7" />
      <path d="M5 6l-2.5 6a3.5 3.5 0 0 0 5 0L5 6zM19 6l-2.5 6a3.5 3.5 0 0 0 5 0L19 6z" />
    </>,
  ),
};
