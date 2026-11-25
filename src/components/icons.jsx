/**
 * Lightweight inline icon set (stroke-based, inherits currentColor).
 * Keeping icons local avoids an extra dependency for the initial layout.
 */
function Svg({ size = 18, children, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

export function IconDashboard(props) {
  return (
    <Svg {...props}>
      <rect x="3" y="3" width="7.5" height="9" rx="1.6" />
      <rect x="13.5" y="3" width="7.5" height="5.5" rx="1.6" />
      <rect x="13.5" y="11.5" width="7.5" height="9.5" rx="1.6" />
      <rect x="3" y="15" width="7.5" height="6" rx="1.6" />
    </Svg>
  )
}

export function IconCalendar(props) {
  return (
    <Svg {...props}>
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </Svg>
  )
}

export function IconBook(props) {
  return (
    <Svg {...props}>
      <path d="M2.5 4.5h6a4 4 0 0 1 3.5 2v13a3 3 0 0 0-3-2.5h-6.5z" />
      <path d="M21.5 4.5h-6a4 4 0 0 0-3.5 2v13a3 3 0 0 1 3-2.5h6.5z" />
    </Svg>
  )
}

export function IconBasket(props) {
  return (
    <Svg {...props}>
      <path d="M3 9h18l-1.6 9.6a2 2 0 0 1-2 1.4H6.6a2 2 0 0 1-2-1.4z" />
      <path d="M8.5 9 12 3.5 15.5 9" />
      <path d="M9.5 13v3M14.5 13v3" />
    </Svg>
  )
}

export function IconSprout(props) {
  return (
    <Svg {...props}>
      <path d="M12 21v-9" />
      <path d="M12 12.5c0-4.4 3.6-8 8-8 0 4.4-3.6 8-8 8Z" />
      <path d="M12 16c0-3.3-2.7-6-6-6 0 3.3 2.7 6 6 6Z" />
    </Svg>
  )
}

export function IconUser(props) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21c0-3.9 3.4-6.5 7.5-6.5s7.5 2.6 7.5 6.5" />
    </Svg>
  )
}

export function IconSearch(props) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.6-3.6" />
    </Svg>
  )
}

export function IconPlus(props) {
  return (
    <Svg {...props}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  )
}

export function IconMenu(props) {
  return (
    <Svg {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Svg>
  )
}

export function IconClose(props) {
  return (
    <Svg {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  )
}

export function IconChevronLeft(props) {
  return (
    <Svg {...props}>
      <path d="m14 6-6 6 6 6" />
    </Svg>
  )
}

export function IconChevronRight(props) {
  return (
    <Svg {...props}>
      <path d="m10 6 6 6-6 6" />
    </Svg>
  )
}

export function IconClock(props) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Svg>
  )
}

export function IconUsers(props) {
  return (
    <Svg {...props}>
      <circle cx="9.5" cy="8" r="3.5" />
      <path d="M3 20.5c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
      <path d="M16.5 5.4a3.5 3.5 0 0 1 0 6.2" />
      <path d="M18.5 14.8c1.8.7 2.9 2.3 2.9 4.4" />
    </Svg>
  )
}

export function IconSparkles(props) {
  return (
    <Svg {...props}>
      <path d="M11.5 3.5 13.2 8l4.5 1.7-4.5 1.7-1.7 4.5-1.7-4.5L5.3 9.7 9.8 8z" />
      <path d="m18 15 .8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
    </Svg>
  )
}

export function IconChefHat(props) {
  return (
    <Svg {...props}>
      <path d="M6.5 13.5a4.2 4.2 0 0 1-1.1-8.2 4.7 4.7 0 0 1 8.7-1 4.5 4.5 0 0 1 7.2 2.3 3.9 3.9 0 0 1-.9 7z" />
      <path d="M6.5 13.5h11v6.2a1.3 1.3 0 0 1-1.3 1.3H7.8a1.3 1.3 0 0 1-1.3-1.3z" />
      <path d="M10 17v-1.5M14 17v-1.5" />
    </Svg>
  )
}

export function IconCheck(props) {
  return (
    <Svg {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Svg>
  )
}

export function IconMore(props) {
  return (
    <Svg {...props}>
      <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="2.4" />
    </Svg>
  )
}

export function IconEdit(props) {
  return (
    <Svg {...props}>
      <path d="M4 20h4L18.5 9.5a2.4 2.4 0 0 0-3.4-3.4L4.5 16.6z" />
      <path d="m13.5 7.5 3 3" />
    </Svg>
  )
}

export function IconTrash(props) {
  return (
    <Svg {...props}>
      <path d="M4 7h16M9 7V4.5h6V7" />
      <path d="m6.5 7 .8 12a1.6 1.6 0 0 0 1.6 1.5h6.2a1.6 1.6 0 0 0 1.6-1.5L17.5 7" />
      <path d="M10 11v6M14 11v6" />
    </Svg>
  )
}

export function IconPrinter(props) {
  return (
    <Svg {...props}>
      <path d="M6.5 9V4.5h11V9" />
      <rect x="3.5" y="9" width="17" height="7.5" rx="2" />
      <path d="M7 16.5h10V20H7z" />
      <path d="M17 11.5h.01" strokeWidth="2.2" />
    </Svg>
  )
}

export function IconSunrise(props) {
  return (
    <Svg {...props}>
      <path d="M12 4V2M5.6 6.6 4.2 5.2M18.4 6.6l1.4-1.4M2 13h20M4 18h16" />
      <path d="M7 13a5 5 0 0 1 10 0" />
    </Svg>
  )
}

export function IconSun(props) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </Svg>
  )
}

export function IconMoon(props) {
  return (
    <Svg {...props}>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </Svg>
  )
}

export function IconGoogle({ size = 18, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <circle cx="12" cy="12" r="10" fill="#ffffff" />
      <text
        x="12"
        y="16.6"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="15"
        fontWeight="700"
        fill="#4285F4"
      >
        G
      </text>
    </svg>
  )
}
