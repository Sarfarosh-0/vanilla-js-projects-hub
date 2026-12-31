'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode
} from 'react';
import { useReducedMotion } from '../../../../hooks/useMediaQuery';
import './JellyRadio.css';

export interface JellyRadioItem {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  data?: Record<`data-${string}`, string>;
}

export type JellyRadioItemInput = string | JellyRadioItem;

export interface JellyRadioProps {
  items?: JellyRadioItemInput[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, index: number) => void;
  chipColor?: string;
  activeColor?: string;
  textColor?: string;
  activeTextColor?: string;
  size?: 'sm' | 'md' | 'lg';
  gap?: number;
  radius?: number;
  swell?: number;
  barge?: number;
  shrink?: number;
  jelly?: number;
  bounce?: number;
  stagger?: number;
  stiffness?: number;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

const DEFAULT_ITEMS: string[] = ['Off', 'Low', 'Medium', 'High', 'Max'];
const SIZES = {
  sm: [28, 12, 12],
  md: [36, 13, 15],
  lg: [44, 14, 20]
} as const;

interface SpringState {
  value: number;
  velocity: number;
  target: number;
  stiffness: number;
  damping: number;
  mass: number;
  delay: number;
}

interface ChipMotion {
  x: SpringState;
  sx: SpringState;
  sy: SpringState;
  active: boolean;
}

interface MotionConfig {
  swell: number;
  barge: number;
  shrink: number;
  jelly: number;
  bounce: number;
  stagger: number;
  stiffness: number;
  reduce: boolean;
  count: number;
}

const INITIAL_CONFIG: MotionConfig = {
  swell: 0.2,
  barge: 6,
  shrink: 0.05,
  jelly: 1,
  bounce: 0.25,
  stagger: 22,
  stiffness: 580,
  reduce: false,
  count: 0
};

const makeSpring = (value: number): SpringState => ({
  value,
  velocity: 0,
  target: value,
  stiffness: INITIAL_CONFIG.stiffness,
  damping: 30,
  mass: 0.9,
  delay: 0
});

const setSpring = (spring: SpringState, stiffness: number, mass: number, bounce: number, delay: number) => {
  spring.stiffness = stiffness;
  spring.mass = mass;
  spring.damping = 2 * Math.sqrt(stiffness * mass) * (1 - bounce);
  spring.delay = Math.max(0, delay);
};

const writeChipTransform = (element: HTMLButtonElement | null, motion: ChipMotion | undefined) => {
  if (!element || !motion) return;
  element.style.transform = `translateX(${motion.x.value.toFixed(3)}px) scale(${motion.sx.value.toFixed(4)}, ${motion.sy.value.toFixed(4)})`;
};

/**
 * Standalone spring driver for the chips. The reference component uses
 * `motion/react`; this keeps the same motion model without adding a dependency.
 */
class JellyMotion {
  private config: MotionConfig = { ...INITIAL_CONFIG };
  private root: HTMLElement | null = null;
  private elements: Array<HTMLButtonElement | null> = [];
  private motions: Array<ChipMotion | undefined> = [];
  private widths: number[] = [];
  private raf = 0;
  private last = 0;

  setRoot(root: HTMLElement | null) {
    this.root = root;
  }

  setConfig(config: MotionConfig) {
    this.config = config;
  }

  setElement(index: number, element: HTMLButtonElement | null) {
    this.elements[index] = element;
  }

  measure(selected: number) {
    const root = this.root;
    if (!root) return;
    const widths = this.elements.map(el => el?.offsetWidth ?? 0);
    this.widths = widths;
    const chipHeight = this.elements[0]?.offsetHeight ?? 0;
    const maxWidth = Math.max(0, ...widths);
    const { swell, barge } = this.config;
    root.style.setProperty('--jr-pad-x', `${Math.ceil((maxWidth * swell * 1.3) / 2 + barge) + 2}px`);
    root.style.setProperty('--jr-pad-y', `${Math.ceil((chipHeight * swell) / 2) + 2}px`);
    this.apply(selected, true);
  }

  apply(selected: number, instant: boolean) {
    const config = this.config;
    const root = this.root;
    const rtl = root ? getComputedStyle(root).direction === 'rtl' : false;
    const push = ((this.widths[selected] ?? 0) * config.swell) / 2 + config.barge;
    const jump = instant || config.reduce;

    for (let i = 0; i < config.count; i++) {
      const element = this.elements[i] ?? null;
      let motion = this.motions[i];
      if (!motion) {
        motion = {
          x: makeSpring(0),
          sx: makeSpring(1),
          sy: makeSpring(1),
          active: false
        };
        this.motions[i] = motion;
      }
      if (!element) {
        motion.active = false;
        continue;
      }

      const on = i === selected;
      const far = Math.abs(i - selected);
      const direction = Math.sign(i - selected) * (rtl ? -1 : 1);
      const targetX = direction * push * (far < 2 ? 1 : 0.72);
      const targetScale = on ? 1 + config.swell : 1 - config.shrink / far;

      motion.x.target = targetX;
      motion.sx.target = targetScale;
      motion.sy.target = targetScale;

      if (jump) {
        motion.x.value = targetX;
        motion.x.velocity = 0;
        motion.x.delay = 0;
        motion.sx.value = targetScale;
        motion.sx.velocity = 0;
        motion.sx.delay = 0;
        motion.sy.value = targetScale;
        motion.sy.velocity = 0;
        motion.sy.delay = 0;
        motion.active = false;
      } else {
        const inFlight = motion.active;
        const stiffness = config.stiffness * (1 - 0.12 * Math.min(far, 3));
        const jelly = config.jelly;
        const delay = inFlight ? 0 : (far * config.stagger) / 1000;

        setSpring(motion.x, stiffness, 0.9, config.bounce, delay);
        setSpring(
          motion.sx,
          stiffness * (1 + 0.24 * jelly),
          0.9 - 0.1 * jelly,
          Math.min(0.85, config.bounce + 0.3 * jelly),
          delay
        );
        setSpring(
          motion.sy,
          stiffness * (1 - 0.14 * jelly),
          0.9 + 0.05 * jelly,
          config.bounce,
          delay + 0.032 * jelly
        );
        motion.active = true;
      }

      writeChipTransform(element, motion);
    }

    if (jump) this.stop();
    else this.wake();
  }

  cancel() {
    this.stop();
  }

  dispose() {
    this.stop();
    this.root = null;
    this.elements = [];
    this.motions = [];
  }

  private wake() {
    if (this.raf || this.config.reduce) return;
    this.last = 0;
    this.raf = requestAnimationFrame(this.frame);
  }

  private stop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.last = 0;
  }

  private frame = (now: number) => {
    this.raf = 0;
    const dt = this.last ? Math.min(0.034, (now - this.last) / 1000) : 1 / 60;
    this.last = now;
    const steps = Math.max(1, Math.ceil(dt * 120));
    const step = dt / steps;
    let active = false;

    for (let i = 0; i < this.motions.length; i++) {
      const motion = this.motions[i];
      if (!motion || !motion.active) continue;
      const element = this.elements[i];
      if (!element) {
        motion.active = false;
        continue;
      }

      let chipActive = false;
      for (const spring of [motion.x, motion.sx, motion.sy]) {
        for (let s = 0; s < steps; s++) {
          if (spring.delay > 0) {
            spring.delay = Math.max(0, spring.delay - step);
            continue;
          }
          const acceleration =
            (-spring.stiffness * (spring.value - spring.target) - spring.damping * spring.velocity) / spring.mass;
          spring.velocity += acceleration * step;
          spring.value += spring.velocity * step;
        }
        if (spring.delay > 0) {
          chipActive = true;
          continue;
        }
        if (Math.abs(spring.target - spring.value) < 0.0005 && Math.abs(spring.velocity) < 0.005) {
          spring.value = spring.target;
          spring.velocity = 0;
        } else {
          chipActive = true;
        }
      }

      if (chipActive) active = true;
      else motion.active = false;
      writeChipTransform(element, motion);
    }

    if (active) {
      this.raf = requestAnimationFrame(this.frame);
    } else {
      this.last = 0;
    }
  };
}

export default function JellyRadio({
  items = DEFAULT_ITEMS,
  value,
  defaultValue,
  onChange,
  chipColor = '#1c1c1e',
  activeColor = '#f5f5f5',
  textColor = '#f5f5f5',
  activeTextColor = '#18181b',
  size = 'md',
  gap = 8,
  radius = 18,
  swell = 0.2,
  barge = 6,
  shrink = 0.05,
  jelly = 1,
  bounce = 0.25,
  stagger = 22,
  stiffness = 580,
  disabled = false,
  ariaLabel = 'Options',
  className = ''
}: JellyRadioProps) {
  const list = items.map(item => (typeof item === 'string' ? { value: item, label: item } : item));
  const [inner, setInner] = useState(() => defaultValue ?? list[0]?.value ?? '');
  const current = value ?? inner;
  const at = Math.max(
    0,
    list.findIndex(item => item.value === current)
  );
  const tabStop = list[at]?.disabled ? list.findIndex(item => !item.disabled) : at;
  const reduceMotion = useReducedMotion();
  const groupRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const appliedRef = useRef(at);
  const [motion] = useState(() => new JellyMotion());

  const [chipHeight, fontSize, paddingX] = SIZES[size] ?? SIZES.md;
  const itemsKey = list.map(item => item.value).join('|');

  useLayoutEffect(() => {
    motion.setRoot(groupRef.current);
    motion.setConfig({ swell, barge, shrink, jelly, bounce, stagger, stiffness, reduce: reduceMotion, count: list.length });
  });

  useLayoutEffect(() => {
    const root = groupRef.current;
    if (!root) return;
    let cancelled = false;
    const settle = () => {
      if (cancelled) return;
      motion.measure(appliedRef.current);
    };
    settle();
    const observer = new ResizeObserver(settle);
    observer.observe(root);
    void document.fonts?.ready.then(settle, () => undefined);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [itemsKey, size, gap, swell, barge, shrink, motion]);

  useEffect(() => {
    if (appliedRef.current === at) return;
    appliedRef.current = at;
    motion.apply(at, true);
  }, [at, motion]);

  useEffect(() => {
    if (!reduceMotion) return;
    motion.cancel();
    motion.apply(appliedRef.current, true);
  }, [reduceMotion, motion]);

  useEffect(() => () => motion.dispose(), [motion]);

  const commit = useCallback(
    (index: number, instant: boolean) => {
      if (disabled || index === at || !list[index] || list[index].disabled) return;
      appliedRef.current = index;
      motion.apply(index, instant);
      if (value === undefined) setInner(list[index].value);
      onChange?.(list[index].value, index);
    },
    [at, disabled, list, motion, onChange, value]
  );

  const stepFrom = useCallback(
    (index: number, direction: number) => {
      const count = list.length;
      let next = index;
      for (let tries = 0; tries < count; tries++) {
        next = (next + direction + count) % count;
        if (!list[next].disabled) return next;
      }
      return index;
    },
    [list]
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null;
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      next = stepFrom(index, rtl && event.key === 'ArrowRight' ? -1 : 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      next = stepFrom(index, rtl && event.key === 'ArrowLeft' ? 1 : -1);
    } else if (event.key === 'Home') {
      next = stepFrom(-1, 1);
    } else if (event.key === 'End') {
      next = stepFrom(list.length, -1);
    } else if (event.key === ' ' || event.key === 'Enter') {
      next = index;
    }
    if (next === null) return;
    event.preventDefault();
    commit(next, false);
    chipRefs.current[next]?.focus();
  };

  return (
    <div
      ref={groupRef}
      role="radiogroup"
      aria-label={ariaLabel}
      data-disabled={disabled ? '' : undefined}
      className={`jelly-radio${className ? ` ${className}` : ''}`}
      style={
        {
          '--jr-chip': chipColor,
          '--jr-active': activeColor,
          '--jr-text': textColor,
          '--jr-active-text': activeTextColor,
          '--jr-gap': `${gap}px`,
          '--jr-radius': `${radius}px`,
          '--jr-h': `${chipHeight}px`,
          '--jr-font': `${fontSize}px`,
          '--jr-px': `${paddingX}px`
        } as CSSProperties
      }
    >
      {list.map((item, index) => (
        <button
          key={item.value}
          ref={el => {
            chipRefs.current[index] = el;
            motion.setElement(index, el);
          }}
          {...item.data}
          type="button"
          role="radio"
          aria-checked={index === at}
          tabIndex={index === tabStop ? 0 : -1}
          disabled={disabled || Boolean(item.disabled)}
          className="jelly-radio__chip"
          data-on={index === at ? 'true' : 'false'}
          onClick={event => commit(index, event.detail === 0)}
          onKeyDown={event => handleKeyDown(event, index)}
        >
          <span className="jelly-radio__skin">
            {item.icon ? <span className="jelly-radio__icon">{item.icon}</span> : null}
            <span className="jelly-radio__label">{item.label}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
