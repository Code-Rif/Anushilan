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
