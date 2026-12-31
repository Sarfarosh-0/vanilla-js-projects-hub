import type { ReactNode } from "react";
import FuzzyText from "./reactbits/TextAnimations/FuzzyText/FuzzyText";

interface StateScreenProps {
  code: string;
  title: string;
  description: string;
  children: ReactNode;
}

/** Shared full-viewport centered state with a faint neutral dot grid. */
export function StateScreen({
  code,
  title,
  description,
  children,
}: StateScreenProps) {
  return (
    <main
      id="main"
      className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-bg"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,var(--dot-grid)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_85%)]"
      />
      <div className="relative mx-auto flex w-full max-w-[760px] flex-col items-center px-[clamp(16px,0.5rem+2vw,32px)] py-24 text-center">
        <div
          aria-hidden="true"
          className="flex min-h-[clamp(112px,3.2rem+8.4vw,152px)] items-center justify-center"
        >
          <FuzzyText
            fontSize="clamp(96px, 4rem + 10vw, 160px)"
            fontWeight={500}
            color="currentColor"
            baseIntensity={0.12}
            hoverIntensity={0.5}
            fuzzRange={30}
            fps={60}
            direction="horizontal"
            letterSpacing={-7}
            glitchMode
            glitchInterval={2400}
            glitchDuration={180}
            className="font-mono text-text tabular-nums select-none"
          >
            {code}
          </FuzzyText>
        </div>
        <h1 className="mt-6 font-sans text-page-title leading-[1.08] font-medium tracking-[-0.03em] text-text">
          {title}
        </h1>
        <p className="mt-4 max-w-[48ch] text-body leading-[1.6] text-text-secondary">
          {description}
        </p>
        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:justify-center">
          {children}
        </div>
      </div>
    </main>
  );
}
