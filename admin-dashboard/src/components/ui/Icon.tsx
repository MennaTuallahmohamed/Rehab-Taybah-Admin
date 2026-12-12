import type { ReactNode, SVGProps } from 'react';

export type IconName =
  | 'home'
  | 'chart'
  | 'calendar'
  | 'ticket'
  | 'map'
  | 'compass'
  | 'layers'
  | 'tags'
  | 'percent'
  | 'users'
  | 'wallet'
  | 'group'
  | 'image'
  | 'camera'
  | 'megaphone'
  | 'bell'
  | 'help'
  | 'settings'
  | 'route'
  | 'plus'
  | 'search'
  | 'menu'
  | 'close'
  | 'sun'
  | 'moon'
  | 'logout'
  | 'chevronLeft'
  | 'chevronRight'
  | 'chevronDown'
  | 'chevronUp'
  | 'check'
  | 'download'
  | 'filter'
  | 'refresh'
  | 'copy'
  | 'phone'
  | 'whatsapp'
  | 'print'
  | 'trash'
  | 'edit'
  | 'eye'
  | 'star'
  | 'clock'
  | 'alert'
  | 'sparkles'
  | 'arrowUp'
  | 'arrowDown'
  | 'arrowLeft'
  | 'arrowRight'
  | 'arrowUpRight'
  | 'inbox'
  | 'creditCard'
  | 'globe'
  | 'grid'
  | 'list'
  | 'external'
  | 'lock'
  | 'mail'
  | 'mapPin'
  | 'gauge'
  | 'trendingUp'
  | 'trendingDown'
  | 'receipt'
  | 'heart'
  | 'shield'
  | 'zap'
  | 'send'
  | 'more'
  | 'upload'
  | 'wifiOff'
  | 'badgeCheck'
  | 'command'
  | 'panelRight'
  | 'sliders'
  | 'refreshClock'
  | 'ban';

const paths: Record<IconName, ReactNode> = {
  home: (
    <>
      <path d="M3 10.4 12 3l9 7.4" />
      <path d="M5.5 9.2V21h13V9.2" />
      <path d="M9.3 21v-6.2h5.4V21" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V10" />
      <path d="M10 20V4" />
      <path d="M16 20v-6.5" />
      <path d="M22 4.5V20" />
      <path d="M2 20h20" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
      <path d="M8 2.5v4M16 2.5v4M3 9.5h18" />
      <path d="M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2" />
    </>
  ),
  ticket: (
    <>
      <path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h13A2.5 2.5 0 0 1 21 8.5V10a2 2 0 0 0 0 4v1.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 15.5V14a2 2 0 0 0 0-4Z" />
      <path d="M14 6v3M14 12.5v2M14 17v1" />
    </>
  ),
  map: (
    <>
      <path d="m3 6.5 5-2.5 8 2.5 5-2.5v13l-5 2.5-8-2.5-5 2.5Z" />
      <path d="M8 4v13M16 6.5v13" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2.1 5-4.9 2 2.1-5Z" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 16 9 5 9-5" />
    </>
  ),
  tags: (
    <>
      <path d="M3 11.5V4h7.5L21 14.5 14.5 21Z" />
      <circle cx="7.5" cy="7.5" r="1.4" />
    </>
  ),
  percent: (
    <>
      <path d="M19 5 5 19" />
      <circle cx="7" cy="7" r="2.2" />
      <circle cx="17" cy="17" r="2.2" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c.4-3.4 2.7-5.4 6-5.4s5.6 2 6 5.4" />
      <path d="M16 5.2a3 3 0 0 1 0 5.6M17.5 14.9c2 .5 3.3 2.2 3.5 4.6" />
    </>
  ),
  wallet: (
    <>
      <rect x="3" y="5.5" width="18" height="14" rx="2.5" />
      <path d="M3 9.5h18" />
      <path d="M16 14h2.5" />
    </>
  ),
  group: (
    <>
      <circle cx="9" cy="8.5" r="3" />
      <path d="M3.5 20c.4-3.2 2.5-5 5.5-5s5.1 1.8 5.5 5" />
      <circle cx="17.5" cy="9.5" r="2.2" />
      <path d="M16 15.2c2.3.1 3.9 1.6 4.3 4.3" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="9" cy="9.5" r="1.6" />
      <path d="m4 17 4.7-4.7a2 2 0 0 1 2.8 0L20 20.5" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8.5h3l1.5-2.5h7L17 8.5h3a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18v-8A1.5 1.5 0 0 1 4 8.5Z" />
      <circle cx="12" cy="13.5" r="3.2" />
    </>
  ),
  megaphone: (
    <>
      <path d="m3 10 15-5v14L3 14Z" />
      <path d="M7 15.5V19a2 2 0 0 0 4 0v-1.7" />
      <path d="M21 10v4" />
    </>
  ),
  bell: (
    <>
      <path d="M18 15.5H6c1-1.2 1.6-2.7 1.6-4.5V9a4.4 4.4 0 0 1 8.8 0v2c0 1.8.6 3.3 1.6 4.5Z" />
      <path d="M10 18.5a2 2 0 0 0 4 0" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.2a2.5 2.5 0 1 1 3.8 2.2c-.9.5-1.3 1.1-1.3 2.1" />
      <path d="M12 17h.01" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3.1" />
      <path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7" />
    </>
  ),
  route: (
    <>
      <circle cx="6" cy="19" r="2.2" />
      <circle cx="18" cy="5" r="2.2" />
      <path d="M8.2 19H14a3.5 3.5 0 0 0 0-7h-4a3.5 3.5 0 0 1 0-7h5.8" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
    </>
  ),
  moon: <path d="M20.5 14.4A8.6 8.6 0 0 1 9.6 3.5a8.5 8.5 0 1 0 10.9 10.9Z" />,
  logout: (
    <>
      <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
      <path d="M10 8 6 12l4 4M6 12h9" />
    </>
  ),
  chevronLeft: <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />,
  chevronRight: <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />,
  chevronDown: <path d="m5.5 9.5 6.5 6.5 6.5-6.5" />,
  chevronUp: <path d="m5.5 14.5 6.5-6.5 6.5 6.5" />,
  check: <path d="m4.5 12.5 4.5 4.5 10.5-10.5" />,
  download: (
    <>
      <path d="M12 3.5V15" />
      <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
      <path d="M4 19.5h16" />
    </>
  ),
  filter: <path d="M3.5 5h17l-6.6 7.7v5.2l-3.8 2v-7.2Z" />,
  refresh: (
    <>
      <path d="M20 12a8 8 0 1 1-2.3-5.6" />
      <path d="M20 4v4h-4" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="11.5" height="11.5" rx="2" />
      <path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4H6.5A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" />
    </>
  ),
  phone: <path d="M7.2 3.5 9.5 8 7.7 10a14 14 0 0 0 6.3 6.3l2-1.8 4.5 2.3-.8 2.2a2 2 0 0 1-2.2 1.3C10.6 19.5 4.5 13.4 3.7 6.5a2 2 0 0 1 1.3-2.2Z" />,
  whatsapp: (
    <>
      <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.2A8.5 8.5 0 1 0 12 3.5Z" />
      <path d="M8.8 8.4c.2-.5.8-.5 1.1-.1l.9 1.4c.2.3.1.7-.2 1l-.6.5c.5 1.2 1.5 2.2 2.7 2.7l.5-.6c.3-.3.7-.4 1-.1l1.4.8c.4.3.4.9-.1 1.1-1 .5-2.2.3-3.3-.3a9.6 9.6 0 0 1-3.3-3.2c-.6-1-.8-2.2-.1-3.2Z" />
    </>
  ),
  print: (
    <>
      <path d="M7 8V3.5h10V8" />
      <rect x="3.5" y="8" width="17" height="8.5" rx="2" />
      <path d="M7 14h10v6.5H7Z" />
      <path d="M17.5 11h.01" />
    </>
  ),
  trash: (
    <>
      <path d="M4 6.5h16M9.5 6.5V4h5v2.5" />
      <path d="M6.5 6.5 7.4 20h9.2l.9-13.5" />
      <path d="M10 10.5v5.5M14 10.5v5.5" />
    </>
  ),
  edit: (
    <>
      <path d="M4 20h4l10.5-10.5a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5Z" />
      <path d="m13.5 7.5 3 3" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6S18 18 12 18 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  star: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5.2l3.3 2" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3.5 21 19H3Z" />
      <path d="M12 9v4.5M12 16.5h.01" />
    </>
  ),
  sparkles: (
    <>
      <path d="M12 3.5 13.7 9l5.5 1.7-5.5 1.7L12 18l-1.7-5.6L4.8 10.7 10.3 9Z" />
      <path d="M19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z" />
    </>
  ),
  arrowUp: <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />,
  arrowDown: <path d="M12 5v14M5.5 12.5 12 19l6.5-6.5" />,
  arrowLeft: <path d="M19 12H5M11.5 5.5 5 12l6.5 6.5" />,
  arrowRight: <path d="M5 12h14M12.5 5.5 19 12l-6.5 6.5" />,
  arrowUpRight: <path d="M6.5 17.5 17.5 6.5M9 6.5h8.5V15" />,
  inbox: (
    <>
      <path d="M3.5 13.5 6 4h12l2.5 9.5V20h-17Z" />
      <path d="M3.5 13.5H9l1.2 2.2h3.6l1.2-2.2h5.5" />
    </>
  ),
  creditCard: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="M3 10h18M6.5 15h3" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.5 3.6 5.3 3.6 8.5S14.4 18 12 20.5C9.6 18 8.4 15.2 8.4 12S9.6 6 12 3.5Z" />
    </>
  ),
  grid: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </>
  ),
  list: <path d="M8 6.5h12M8 12h12M8 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01" />,
  external: (
    <>
      <path d="M14 4h6v6" />
      <path d="M20 4 11 13" />
      <path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10" width="15" height="10.5" rx="2.5" />
      <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  mapPin: (
    <>
      <path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.6" />
    </>
  ),
  gauge: (
    <>
      <path d="M4.2 18a8.8 8.8 0 1 1 15.6 0" />
      <path d="m12 13 4-4" />
      <circle cx="12" cy="14" r="1.6" />
    </>
  ),
  trendingUp: (
    <>
      <path d="m3.5 16 5.5-5.5 3.5 3.5 7.5-8" />
      <path d="M15 6h5v5" />
    </>
  ),
  trendingDown: (
    <>
      <path d="m3.5 8 5.5 5.5 3.5-3.5 7.5 8" />
      <path d="M15 18h5v-5" />
    </>
  ),
  receipt: (
    <>
      <path d="M5 3.5h14V21l-2.3-1.5L14.4 21l-2.4-1.5L9.6 21l-2.3-1.5L5 21Z" />
      <path d="M8.5 8h7M8.5 11.5h7M8.5 15h4" />
    </>
  ),
  heart: <path d="M12 20s-7.5-4.4-7.5-9.5A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 3.1C19.5 15.6 12 20 12 20Z" />,
  shield: (
    <>
      <path d="M12 3 20 6v5.5c0 4.6-3.3 8-8 9.5-4.7-1.5-8-4.9-8-9.5V6Z" />
      <path d="m8.8 12 2.2 2.2 4.2-4.4" />
    </>
  ),
  zap: <path d="M13 2.5 4.5 13.5H11l-1 8L19.5 10.5H13Z" />,
  send: (
    <>
      <path d="m21 3.5-8.2 17-2.1-7.2L3.5 11Z" />
      <path d="M10.7 13.3 21 3.5" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1.4" />
      <circle cx="12" cy="12" r="1.4" />
      <circle cx="19" cy="12" r="1.4" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4.5" />
      <path d="m7.5 9 4.5-4.5L16.5 9" />
      <path d="M4 15.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-3.5" />
    </>
  ),
  wifiOff: (
    <>
      <path d="M3 4l18 18" />
      <path d="M8.5 15.5a5 5 0 0 1 7 0" />
      <path d="M5.5 12a10 10 0 0 1 4-2.4M18.5 12a10 10 0 0 0-3-2.1" />
      <path d="M12 19h.01" />
    </>
  ),
  badgeCheck: (
    <>
      <path d="M12 2.8 14.4 4l2.7-.2 1 2.5 2.3 1.5-.5 2.7.9 2.6-2 1.9-.5 2.7-2.7.6-1.9 2-2.6-.9-2.6.9-1.9-2-2.7-.6-.5-2.7-2-1.9.9-2.6L2.6 7.8 4.9 6.3l1-2.5L8.6 4Z" />
      <path d="m8.8 12 2.1 2.1 4.3-4.4" />
    </>
  ),
  command: <path d="M9 6.5a2.5 2.5 0 1 0-2.5 2.5H9Zm0 0V15m0-8.5h6m-6 11a2.5 2.5 0 1 1-2.5-2.5H9Zm0 0V9m6 6a2.5 2.5 0 1 1 2.5-2.5H15Zm0 0V9m0 6v2.5a2.5 2.5 0 1 0 2.5-2.5H15Zm0-6V6.5A2.5 2.5 0 1 1 17.5 9H15Z" />,
  panelRight: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M15 4v16" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h9M17 17h3" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="15" cy="17" r="2" />
    </>
  ),
  refreshClock: (
    <>
      <path d="M20 12a8 8 0 1 1-2.3-5.6" />
      <path d="M20 4v4h-4" />
      <path d="M12 8v4.4l2.6 1.6" />
    </>
  ),
  ban: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m6 6 12 12" />
    </>
  ),
};

export function Icon({
  name,
  size = 20,
  className,
  strokeWidth = 1.7,
  ...rest
}: { name: IconName; size?: number; className?: string; strokeWidth?: number } & Omit<SVGProps<SVGSVGElement>, 'name' | 'className'>) {
  return (
    <svg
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
      className={className}
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}
