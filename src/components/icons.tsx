import type { ReactNode, SVGProps } from "react";

// Hand-drawn 24×24 line icons (stroke = currentColor). No external icon dependency.

export type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function createIcon(displayName: string, paths: ReactNode) {
  function Icon({ size = 20, strokeWidth = 1.75, ...props }: IconProps) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        {...props}
      >
        {paths}
      </svg>
    );
  }
  Icon.displayName = displayName;
  return Icon;
}

export const SearchIcon = createIcon(
  "SearchIcon",
  <>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5" />
  </>,
);

export const MapPinIcon = createIcon(
  "MapPinIcon",
  <>
    <path d="M12 21s-6.5-5.9-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 15.1 12 21 12 21z" />
    <circle cx="12" cy="9.8" r="2.3" />
  </>,
);

export const BriefcaseIcon = createIcon(
  "BriefcaseIcon",
  <>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" />
    <path d="M3 12.5h18" />
  </>,
);

export const BuildingIcon = createIcon(
  "BuildingIcon",
  <>
    <path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16" />
    <path d="M15 9h3a2 2 0 0 1 2 2v10" />
    <path d="M3 21h18" />
    <path d="M8 7h3M8 11h3M8 15h3" />
  </>,
);

export const UsersIcon = createIcon(
  "UsersIcon",
  <>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
    <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8" />
    <path d="M18 14.2a6.5 6.5 0 0 1 3.5 5.8" />
  </>,
);

export const UserIcon = createIcon(
  "UserIcon",
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </>,
);

export const ClockIcon = createIcon(
  "ClockIcon",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.2 2" />
  </>,
);

export const MoneyIcon = createIcon(
  "MoneyIcon",
  <>
    <rect x="2.5" y="6" width="19" height="12" rx="2" />
    <circle cx="12" cy="12" r="2.6" />
    <path d="M6 9.5v.01M18 14.5v.01" />
  </>,
);

export const BookmarkIcon = createIcon(
  "BookmarkIcon",
  <path d="M6.5 3h11a1 1 0 0 1 1 1v17L12 16.8 5.5 21V4a1 1 0 0 1 1-1z" />,
);

export const BookmarkFilledIcon = createIcon(
  "BookmarkFilledIcon",
  <path d="M6.5 3h11a1 1 0 0 1 1 1v17L12 16.8 5.5 21V4a1 1 0 0 1 1-1z" fill="currentColor" />,
);

export const ArrowRightIcon = createIcon("ArrowRightIcon", <path d="M5 12h14M13 6l6 6-6 6" />);
export const ArrowLeftIcon = createIcon("ArrowLeftIcon", <path d="M19 12H5M11 6l-6 6 6 6" />);
export const ArrowUpRightIcon = createIcon("ArrowUpRightIcon", <path d="M7 17L17 7M8.5 7H17v8.5" />);
export const ChevronRightIcon = createIcon("ChevronRightIcon", <path d="M9.5 6l6 6-6 6" />);
export const ChevronDownIcon = createIcon("ChevronDownIcon", <path d="M6 9.5l6 6 6-6" />);
export const CheckIcon = createIcon("CheckIcon", <path d="M5 12.5l4.5 4.5L19 7" />);
export const PlusIcon = createIcon("PlusIcon", <path d="M12 5v14M5 12h14" />);
export const XIcon = createIcon("XIcon", <path d="M6 6l12 12M18 6L6 18" />);
export const MenuIcon = createIcon("MenuIcon", <path d="M4 7h16M4 12h16M4 17h16" />);

export const CheckCircleIcon = createIcon(
  "CheckCircleIcon",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.3l2.6 2.6L16 9.6" />
  </>,
);

export const LogOutIcon = createIcon(
  "LogOutIcon",
  <>
    <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3" />
    <path d="M16 17l5-5-5-5" />
    <path d="M21 12H9" />
  </>,
);

export const DashboardIcon = createIcon(
  "DashboardIcon",
  <>
    <rect x="3" y="3" width="7.5" height="9" rx="1.5" />
    <rect x="13.5" y="3" width="7.5" height="5" rx="1.5" />
    <rect x="13.5" y="11" width="7.5" height="10" rx="1.5" />
    <rect x="3" y="15" width="7.5" height="6" rx="1.5" />
  </>,
);

export const FileTextIcon = createIcon(
  "FileTextIcon",
  <>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5" />
    <path d="M9 13h6M9 17h4" />
  </>,
);

export const SparkleIcon = createIcon(
  "SparkleIcon",
  <path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1-5.1-1.9 5.1-1.9zM18.5 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />,
);

export const GlobeIcon = createIcon(
  "GlobeIcon",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
  </>,
);

export const MailIcon = createIcon(
  "MailIcon",
  <>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3.5 7l8.5 6 8.5-6" />
  </>,
);

export const PhoneIcon = createIcon(
  "PhoneIcon",
  <path d="M5.5 3.5h3l1.8 4.6-2.3 1.5a11 11 0 0 0 6.4 6.4l1.5-2.3 4.6 1.8v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 3.5 5.5a2 2 0 0 1 2-2z" />,
);

export const CalendarIcon = createIcon(
  "CalendarIcon",
  <>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </>,
);

export const EyeIcon = createIcon(
  "EyeIcon",
  <>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="3" />
  </>,
);

export const SendIcon = createIcon(
  "SendIcon",
  <>
    <path d="M20.5 3.5L10 14" />
    <path d="M20.5 3.5l-6.5 17-4-6.5-6.5-4z" />
  </>,
);

export const PencilIcon = createIcon(
  "PencilIcon",
  <>
    <path d="M16.5 3.5l4 4L8 20H4v-4z" />
    <path d="M14 6l4 4" />
  </>,
);

export const TrashIcon = createIcon(
  "TrashIcon",
  <>
    <path d="M4 7h16" />
    <path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
    <path d="M9.5 7V4.5h5V7M10 11v6M14 11v6" />
  </>,
);

export const ExternalLinkIcon = createIcon(
  "ExternalLinkIcon",
  <>
    <path d="M14 4h6v6M20 4l-9 9" />
    <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </>,
);

export const CodeIcon = createIcon("CodeIcon", <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />);

export const ChartIcon = createIcon(
  "ChartIcon",
  <>
    <path d="M4 20h16" />
    <path d="M7 16v-4M12 16V7M17 16v-7" />
  </>,
);

export const PaletteIcon = createIcon(
  "PaletteIcon",
  <>
    <path d="M12 3a9 9 0 0 0 0 18c1.2 0 1.7-.8 1.7-1.6 0-.5-.2-.9-.5-1.2-.3-.4-.5-.8-.5-1.3 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.3 17 3 12 3z" />
    <circle cx="7.5" cy="11.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="10" cy="7.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="14.8" cy="7.5" r="1" fill="currentColor" stroke="none" />
  </>,
);

export const TargetIcon = createIcon(
  "TargetIcon",
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
  </>,
);

export const MegaphoneIcon = createIcon(
  "MegaphoneIcon",
  <>
    <path d="M3.5 10v4a1 1 0 0 0 1 1h2l5.5 4.5v-15L6.5 9h-2a1 1 0 0 0-1 1z" />
    <path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.5 6.5a8 8 0 0 1 0 11" />
  </>,
);

export const TrendingUpIcon = createIcon(
  "TrendingUpIcon",
  <>
    <path d="M3 17l6-6 4 4 8-8" />
    <path d="M15 7h6v6" />
  </>,
);

export const CalculatorIcon = createIcon(
  "CalculatorIcon",
  <>
    <rect x="5" y="3" width="14" height="18" rx="2" />
    <rect x="8" y="6" width="8" height="3.5" rx="0.5" />
    <path d="M8.5 13v.01M12 13v.01M15.5 13v.01M8.5 17v.01M12 17v.01M15.5 17v.01" />
  </>,
);

export const TruckIcon = createIcon(
  "TruckIcon",
  <>
    <path d="M3 6.5h11V16H3z" />
    <path d="M14 10h4l3 3v3h-7" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17" cy="17.5" r="1.8" />
  </>,
);

export const LayersIcon = createIcon(
  "LayersIcon",
  <>
    <path d="M12 3l9 5-9 5-9-5z" />
    <path d="M3 13l9 5 9-5" />
  </>,
);

export const ShieldCheckIcon = createIcon(
  "ShieldCheckIcon",
  <>
    <path d="M12 3l8 3v6c0 4.9-3.4 8-8 9-4.6-1-8-4.1-8-9V6z" />
    <path d="M9 12l2.2 2.2L15.5 10" />
  </>,
);

export const ZapIcon = createIcon("ZapIcon", <path d="M13 2.5L4.5 14H11l-1 7.5L18.5 10H12z" />);

export const HeartIcon = createIcon(
  "HeartIcon",
  <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z" />,
);

export const StarIcon = createIcon(
  "StarIcon",
  <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" />,
);

export const LaptopIcon = createIcon(
  "LaptopIcon",
  <>
    <rect x="4.5" y="5" width="15" height="10" rx="1.5" />
    <path d="M2.5 19h19" />
  </>,
);

export const GraduationIcon = createIcon(
  "GraduationIcon",
  <>
    <path d="M2.5 9.5L12 5l9.5 4.5L12 14z" />
    <path d="M6.5 11.5V16c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3v-4.5" />
  </>,
);

export const SlidersIcon = createIcon(
  "SlidersIcon",
  <>
    <path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" />
    <circle cx="15" cy="6" r="2" />
    <circle cx="9" cy="12" r="2" />
    <circle cx="17" cy="18" r="2" />
  </>,
);

export const PinIcon = createIcon(
  "PinIcon",
  <>
    <path d="M9 3.5h6l-1 5 3 3v2H7v-2l3-3z" />
    <path d="M12 13.5V21" />
  </>,
);

export const LockIcon = createIcon(
  "LockIcon",
  <>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </>,
);

export const InboxIcon = createIcon(
  "InboxIcon",
  <>
    <path d="M3 13l3-8h12l3 8v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <path d="M3 13h5l1.5 2.5h5L16 13h5" />
  </>,
);

export const CoffeeIcon = createIcon(
  "CoffeeIcon",
  <>
    <path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
    <path d="M17 10.5h1.5a2.5 2.5 0 0 1 0 5H17" />
    <path d="M8 3.5c-.6.8-.6 1.7 0 2.5M12 3.5c-.6.8-.6 1.7 0 2.5" />
  </>,
);
