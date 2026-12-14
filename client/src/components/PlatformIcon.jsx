export default function PlatformIcon({ platform, className = "h-6 w-6" }) {
  switch (platform) {
    case "meta":
      return (
        <svg viewBox="0 0 36 24" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="metaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0081FB" />
              <stop offset="100%" stopColor="#0064E0" />
            </linearGradient>
          </defs>
          <path
            fill="url(#metaGrad)"
            d="M10.4 3.2c-4 0-7.2 3.9-7.2 9.4 0 4.6 2.5 7.4 5.5 7.4 2.4 0 4.3-1.5 6.7-5.3l2.6-4.2c.6-1 1.4-2.1 2.2-3 .8-.9 1.9-1.5 3.1-1.5 2.4 0 4.4 2.3 4.4 6.2 0 3.1-1.4 5-3.4 5-1.6 0-2.7-1.1-4.5-4l-1.5-2.5-1.9 3.1c2 3.4 4.1 5.6 7.8 5.6 4.4 0 7.6-3.7 7.6-9.1 0-5.4-3.2-9.1-7.5-9.1-2.8 0-5.1 1.5-7.4 5.2l-2.3 3.8c-1.4 2.3-2.6 3.7-4.1 3.7-1.9 0-3.2-1.8-3.2-4.7 0-3.4 1.8-6 4.2-6 1.6 0 2.9.9 4.5 3.3l1.8-3C15.5 4.4 13.3 3.2 10.4 3.2z"
          />
        </svg>
      );

    case "google-ads":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            fill="#FBBC04"
            d="M3.2 17.5 10.4 5a2.4 2.4 0 0 1 4.16 2.4L7.36 19.9a2.4 2.4 0 0 1-4.16-2.4Z"
          />
          <path
            fill="#4285F4"
            d="M20.8 17.5 13.6 5a2.4 2.4 0 1 0-4.16 2.4l7.2 12.5a2.4 2.4 0 1 0 4.16-2.4Z"
          />
          <circle cx="5.2" cy="18.7" r="2.5" fill="#34A853" />
        </svg>
      );

    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="4" fill="#0A66C2" />
          <path
            fill="#FFFFFF"
            d="M7.5 9.6v8.2H4.9V9.6h2.6Zm.2-2.9a1.45 1.45 0 1 1-2.9 0 1.45 1.45 0 0 1 2.9 0ZM19.1 13.1v4.7h-2.6v-4.3c0-1.1-.4-1.8-1.4-1.8-.8 0-1.2.5-1.4 1-.1.2-.1.5-.1.7v4.4H11V9.6h2.5v1.1c.4-.6 1.1-1.3 2.5-1.3 1.8 0 3.1 1.2 3.1 3.7Z"
          />
        </svg>
      );

    case "whatsapp":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            fill="#25D366"
            d="M12 2a9.9 9.9 0 0 0-8.5 15l-1.3 4.8 4.9-1.3A9.9 9.9 0 1 0 12 2Z"
          />
          <path
            fill="#FFFFFF"
            d="M16.6 14.3c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1-.2.2-.7.8-.8 1-.2.2-.3.2-.5.1-.2-.1-1-.4-2-1.2-.7-.6-1.2-1.4-1.4-1.7-.1-.2 0-.4.1-.5l.4-.5c.1-.1.2-.3.2-.4.1-.2 0-.3 0-.4-.1-.1-.6-1.4-.8-1.9-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.2-.9.9-.9 2.1s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9.6.3 1.1.4 1.5.5.6.2 1.2.2 1.6.1.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1-.1-.1-.2-.2-.5-.3Z"
          />
        </svg>
      );

    case "website":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#1E4D6B" />
          <ellipse
            cx="12"
            cy="12"
            rx="4.2"
            ry="9.2"
            fill="none"
            stroke="#A6C8E2"
            strokeWidth="1.5"
          />
          <path
            d="M3 12h18M4.5 7.5h15M4.5 16.5h15"
            stroke="#A6C8E2"
            strokeWidth="1.4"
            fill="none"
          />
        </svg>
      );

    case "zapier":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="4" fill="#FF4F00" />
          <path
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            d="M12 4.5v15M4.5 12h15M6.7 6.7l10.6 10.6M17.3 6.7 6.7 17.3"
          />
        </svg>
      );

    case "indiamart":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="4" fill="#2E3192" />
          <path
            fill="#FFFFFF"
            d="M5 17V7h2.7l4.3 5.8L16.3 7H19v10h-2.5v-5.7L12 17l-4.5-5.7V17H5Z"
          />
          <circle cx="12" cy="5.2" r="1.4" fill="#E31E24" />
        </svg>
      );

    case "calendly":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#006BFF" />
          <path
            fill="#FFFFFF"
            d="M15.4 14.5a4.6 4.6 0 1 1 0-5l-1.9 1.2a2.4 2.4 0 1 0 0 2.6l1.9 1.2Z"
          />
        </svg>
      );

    case "typeform":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="4" fill="#132D42" />
          <rect x="4.5" y="7" width="6.5" height="10" rx="1.5" fill="#FAF8F2" />
          <rect x="13" y="7" width="6.5" height="6.5" rx="1.5" fill="#F4BAA3" />
          <circle cx="16.25" cy="15.8" r="1.6" fill="#A6C8E2" />
        </svg>
      );

    case "sub-agents":
    case "partners":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="4" fill="#1E4D6B" />
          <circle cx="9" cy="9.5" r="2.5" fill="#F4BAA3" />
          <circle cx="15.5" cy="10" r="2.2" fill="#A6C8E2" />
          <path
            fill="#FAF8F2"
            d="M4.5 17.5c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4H4.5Zm9.5 0c.3-1.8 1.6-3.2 3.5-3.2 1.6 0 2.8 1.2 3 3.2H14Z"
          />
        </svg>
      );

    case "rest-api":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="4" fill="#132D42" />
          <path
            stroke="#A6C8E2"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            d="M8.5 8 4.5 12l4 4M15.5 8l4 4-4 4M13.2 7l-2.4 10"
          />
        </svg>
      );

    case "csv-import":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="4" fill="#0F5132" />
          <path
            fill="#FAF8F2"
            d="M6.5 5.5h11a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1Zm1 3.5v2.2h3.5V9H7.5Zm5.5 0v2.2h3.5V9H13Zm-5.5 4.2v2.3h3.5v-2.3H7.5Zm5.5 0v2.3h3.5v-2.3H13Z"
          />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="4" fill="#1E4D6B" />
          <circle cx="12" cy="12" r="4" fill="#F4BAA3" />
        </svg>
      );
  }
}
