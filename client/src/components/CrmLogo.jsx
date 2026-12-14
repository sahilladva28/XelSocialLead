export default function CrmLogo({
  className = "",
  light = false,
  autoDark = false,
  showBadge = true,
  badgeText = "CRM",
  size = "md",
}) {
  const heightClass =
    size === "lg"
      ? "h-7.5 sm:h-8 w-auto"
      : size === "sm"
      ? "h-5 w-auto"
      : "h-6 sm:h-7 w-auto";

  return (
    <span className={`inline-flex items-center gap-2 shrink-0 ${className}`}>
      {autoDark ? (
        <>
          <img
            src="/logo.png"
            alt="XelSocialLead"
            className={`${heightClass} object-contain dark:hidden`}
          />
          <img
            src="/logo-light.png"
            alt="XelSocialLead"
            className={`hidden ${heightClass} object-contain dark:inline-block`}
          />
        </>
      ) : (
        <img
          src={light ? "/logo-light.png" : "/logo.png"}
          alt="XelSocialLead"
          className={`${heightClass} object-contain`}
        />
      )}
      {showBadge && (
        <span
          className={`rounded-sm border px-1.5 py-0.5 font-mono text-[9px] font-semibold leading-none tracking-wide ${
            light
              ? "border-fresh-sky/40 bg-dark-surface-container text-fresh-sky"
              : "border-dust-grey bg-powder-petal/45 text-on-accent"
          }`}
        >
          {badgeText}
        </span>
      )}
    </span>
  );
}
