import { useState } from "react";
import { cx } from "../../lib/cx";

/** GitHub avatar with an initial fallback when the image fails or is empty. */
export function Avatar({
  login,
  large = false,
}: {
  login: string;
  large?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const safeLogin = login.trim();
  const showFallback = !safeLogin || failed;
  const boxClass = large ? "size-14" : "size-8";

  return (
    <span
      className={cx(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-muted",
        boxClass,
      )}
    >
      <img
        alt=""
        width={large ? 56 : 32}
        height={large ? 56 : 32}
        loading="lazy"
        decoding="async"
        hidden={showFallback}
        src={
          safeLogin
            ? `https://github.com/${encodeURIComponent(safeLogin)}.png?size=${large ? 160 : 80}`
            : undefined
        }
        onError={() => setFailed(true)}
        className={cx("rounded-full object-cover", boxClass)}
      />
      <span
        className={cx(
          "font-mono leading-none font-medium text-text-secondary uppercase",
          large ? "text-subsection" : "text-caption",
        )}
        aria-hidden="true"
        hidden={!showFallback}
      >
        {(safeLogin.charAt(0) || "?").toUpperCase()}
      </span>
    </span>
  );
}

export function ProfileLink({
  login,
  className,
}: {
  login: string;
  className?: string;
}) {
  const safeLogin = login.trim();
  return (
    <a
      className={cx(
        "rounded-control text-accent transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:text-accent-hover hover:underline hover:underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
        className,
      )}
      href={`https://github.com/${encodeURIComponent(safeLogin)}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      {safeLogin || "unknown"}
    </a>
  );
}
