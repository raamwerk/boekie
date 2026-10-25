import { Component, computed, input } from '@angular/core';

/*
 * Reusable SVG pieces for "De maan kan niet slapen". They are attribute
 * components on SVG elements, so their templates use the `svg:` prefix.
 * Every page renders its own <defs smDefs> with a page-unique prefix, because
 * element ids must be unique across all pages that are on screen at once.
 */

@Component({
  selector: 'defs[smDefs]',
  template: `
    <svg:linearGradient [attr.id]="prefix() + '-sky'" x1="0" y1="0" x2="0" y2="1">
      <svg:stop offset="0" stop-color="#070f33" />
      <svg:stop offset="0.55" stop-color="#1b2a6b" />
      <svg:stop offset="1" stop-color="#3b4a99" />
    </svg:linearGradient>
    <svg:radialGradient [attr.id]="prefix() + '-glow'">
      <svg:stop offset="0" stop-color="#fff1c1" stop-opacity="0.55" />
      <svg:stop offset="0.45" stop-color="#ffe49a" stop-opacity="0.18" />
      <svg:stop offset="1" stop-color="#ffe49a" stop-opacity="0" />
    </svg:radialGradient>
    <!-- Watercolour: wobbly, slightly bled edges. -->
    <svg:filter [attr.id]="prefix() + '-wash'" x="-20%" y="-20%" width="140%" height="140%">
      <svg:feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="3" seed="7" />
      <svg:feDisplacementMap
        in="SourceGraphic"
        scale="22"
        xChannelSelector="R"
        yChannelSelector="G"
      />
      <svg:feGaussianBlur stdDeviation="1.6" />
    </svg:filter>
    <svg:filter [attr.id]="prefix() + '-soft'" x="-50%" y="-50%" width="200%" height="200%">
      <svg:feGaussianBlur stdDeviation="14" />
    </svg:filter>
    <!-- Paper grain laid over the whole page. -->
    <svg:filter [attr.id]="prefix() + '-grain'" x="0" y="0" width="100%" height="100%">
      <svg:feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3" />
      <svg:feColorMatrix values="0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.85  0 0 0 0.09 0" />
    </svg:filter>
  `,
})
export class SmDefs {
  readonly prefix = input.required<string>();
}

/** A scattered field of twinkling stars, deterministic per seed. */
@Component({
  selector: 'g[smStars]',
  template: `
    @for (star of stars(); track $index) {
      <svg:circle
        class="twinkle"
        [attr.cx]="star.x"
        [attr.cy]="star.y"
        [attr.r]="star.r"
        fill="#fff8dc"
        [style.animation-delay.s]="star.delay"
      />
    }
  `,
  styles: `
    .twinkle {
      animation: twinkle 3.4s ease-in-out infinite;
    }
    @keyframes twinkle {
      50% {
        opacity: 0.2;
      }
    }
  `,
})
export class SmStars {
  readonly seed = input(1);
  readonly count = input(40);
  readonly height = input(800);

  protected readonly stars = computed(() => {
    const random = mulberry32(this.seed());
    return Array.from({ length: this.count() }, () => ({
      x: Math.round(random() * 600),
      y: Math.round(random() * this.height()),
      r: (0.8 + random() * 2.2).toFixed(1),
      delay: -(random() * 3.4).toFixed(2),
    }));
  });
}

export type MoonMood = 'awake' | 'sigh' | 'wide' | 'yawn' | 'asleep';

/** The moon, centred on 0,0 with radius 100. */
@Component({
  selector: 'g[smMoon]',
  template: `
    <svg:circle r="160" fill="#ffe9a8" opacity="0.07" />
    <svg:circle r="128" fill="#ffe9a8" opacity="0.12" />
    <svg:circle r="100" fill="#fff1c1" />
    <svg:path
      d="M100 0a100 100 0 0 1-100 100 100 100 0 0 0 70-100 100 100 0 0 0-70-100A100 100 0 0 1 100 0Z"
      fill="#f3dc9a"
      opacity="0.55"
    />
    <svg:circle cx="-38" cy="-52" r="15" fill="#f0d68f" opacity="0.6" />
    <svg:circle cx="50" cy="48" r="11" fill="#f0d68f" opacity="0.6" />
    <svg:circle cx="-62" cy="46" r="7" fill="#f0d68f" opacity="0.6" />
    <svg:circle cx="-52" cy="24" r="14" fill="#ffab9a" opacity="0.5" />
    <svg:circle cx="52" cy="24" r="14" fill="#ffab9a" opacity="0.5" />

    @switch (mood()) {
      @case ('wide') {
        <svg:circle cx="-34" cy="-10" r="17" fill="#fffdf4" stroke="#3a2f5c" stroke-width="3" />
        <svg:circle cx="34" cy="-10" r="17" fill="#fffdf4" stroke="#3a2f5c" stroke-width="3" />
        <svg:circle cx="-32" cy="-8" r="9" fill="#2b2350" />
        <svg:circle cx="36" cy="-8" r="9" fill="#2b2350" />
        <svg:circle cx="-29" cy="-12" r="3" fill="#fff" />
        <svg:circle cx="39" cy="-12" r="3" fill="#fff" />
        <svg:ellipse cx="0" cy="40" rx="8" ry="10" fill="#7a3b52" />
      }
      @case ('yawn') {
        <svg:path
          d="M-50 -8q16 10 32 0M18 -8q16 10 32 0"
          fill="none"
          stroke="#3a2f5c"
          stroke-width="4"
          stroke-linecap="round"
        />
        <svg:path
          d="M-50 -14q16 -6 32 0M18 -14q16 -6 32 0"
          fill="none"
          stroke="#3a2f5c"
          stroke-width="2.5"
          stroke-linecap="round"
          opacity="0.5"
        />
        <svg:ellipse cx="0" cy="38" rx="14" ry="19" fill="#7a3b52" />
        <svg:ellipse cx="0" cy="46" rx="8" ry="6" fill="#d9707e" />
      }
      @case ('asleep') {
        <svg:path
          d="M-50 -6q16 12 32 0M18 -6q16 12 32 0"
          fill="none"
          stroke="#3a2f5c"
          stroke-width="4"
          stroke-linecap="round"
        />
        <svg:path
          d="M-10 34q10 7 20 0"
          fill="none"
          stroke="#3a2f5c"
          stroke-width="3.5"
          stroke-linecap="round"
        />
      }
      @default {
        <svg:circle cx="-34" cy="-8" r="9" fill="#2b2350" />
        <svg:circle cx="34" cy="-8" r="9" fill="#2b2350" />
        <svg:circle cx="-31" cy="-11" r="3" fill="#fff" />
        <svg:circle cx="37" cy="-11" r="3" fill="#fff" />
        @if (mood() === 'sigh') {
          <svg:path
            d="M-48 -26q12 -8 24 -2M24 -28q12 -6 24 2"
            fill="none"
            stroke="#3a2f5c"
            stroke-width="3"
            stroke-linecap="round"
          />
          <svg:path
            d="M-14 40q14 -9 28 0"
            fill="none"
            stroke="#3a2f5c"
            stroke-width="4"
            stroke-linecap="round"
          />
        } @else {
          <svg:path
            d="M-16 30q16 14 32 0"
            fill="none"
            stroke="#3a2f5c"
            stroke-width="4"
            stroke-linecap="round"
          />
        }
      }
    }
  `,
})
export class SmMoon {
  readonly mood = input<MoonMood>('awake');
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
