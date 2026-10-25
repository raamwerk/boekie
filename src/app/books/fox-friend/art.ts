import { Component, input } from '@angular/core';

/*
 * Paper-cut pieces for "Vos zoekt een vriendje": flat shapes in bright paper
 * colours, lifted off the page by a soft drop shadow. Characters stand with
 * their feet on 0,0. Templates use the `svg:` prefix because the components
 * are attached to SVG elements.
 */

@Component({
  selector: 'defs[ffDefs]',
  template: `
    <svg:filter [attr.id]="prefix() + '-cut'" x="-20%" y="-20%" width="140%" height="150%">
      <svg:feDropShadow
        dx="0"
        dy="5"
        stdDeviation="3.5"
        flood-color="#4a2a12"
        flood-opacity="0.35"
      />
    </svg:filter>
    <svg:filter [attr.id]="prefix() + '-paper'" x="0" y="0" width="100%" height="100%">
      <svg:feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" seed="5" />
      <svg:feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0.08 0" />
    </svg:filter>
  `,
})
export class FfDefs {
  readonly prefix = input.required<string>();
}

export type FoxMood = 'neutral' | 'hopeful' | 'ouch' | 'sad' | 'happy';

@Component({
  selector: 'g[ffFox]',
  template: `
    <svg:g [attr.transform]="mood() === 'sad' ? 'rotate(8 -60 -40)' : null">
      <svg:path
        d="M-30 -36 C-120 -40 -150 -140 -104 -180 C-92 -130 -60 -96 -10 -76Z"
        fill="#e8591a"
      />
      <svg:path
        d="M-104 -180 C-124 -166 -132 -140 -126 -120 C-112 -138 -106 -160 -104 -180Z"
        fill="#fff6e6"
      />
    </svg:g>
    <svg:path d="M-48 0 C-62 -64 -40 -116 0 -120 C40 -116 62 -64 48 0Z" fill="#f26b21" />
    <svg:path d="M-22 -8 C-30 -52 -18 -92 0 -98 C18 -92 30 -52 22 -8Z" fill="#fff6e6" />
    <svg:path d="M-34 -6h18v12h-18Z M16 -6h18v12h-18Z" fill="#4a2a12" />

    <svg:g
      [attr.transform]="
        mood() === 'sad'
          ? 'translate(0 8) rotate(-6 0 -120)'
          : mood() === 'hopeful'
            ? 'rotate(-8 0 -120)'
            : null
      "
    >
      <svg:path d="M-64 -178 L-50 -232 L-20 -182Z M64 -178 L50 -232 L20 -182Z" fill="#f26b21" />
      <svg:path d="M-54 -184 L-48 -214 L-32 -186Z M54 -184 L48 -214 L32 -186Z" fill="#4a2a12" />
      <svg:path d="M-66 -178 L66 -178 L0 -104Z" fill="#f26b21" />
      <svg:path d="M-66 -178 L-6 -146 L0 -104Z M66 -178 L6 -146 L0 -104Z" fill="#fff6e6" />
      <svg:circle cx="0" cy="-110" r="8" fill="#2b1a10" />

      @switch (mood()) {
        @case ('ouch') {
          <svg:path
            d="M-32 -166 l14 8 l-14 8 M32 -166 l-14 8 l14 8"
            fill="none"
            stroke="#2b1a10"
            stroke-width="5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        }
        @case ('happy') {
          <svg:path
            d="M-34 -152 q10 -12 20 0 M14 -152 q10 -12 20 0"
            fill="none"
            stroke="#2b1a10"
            stroke-width="5"
            stroke-linecap="round"
          />
        }
        @case ('sad') {
          <svg:circle cx="-24" cy="-152" r="6" fill="#2b1a10" />
          <svg:circle cx="24" cy="-152" r="6" fill="#2b1a10" />
          <svg:path
            d="M-36 -170 l20 6 M36 -170 l-20 6"
            stroke="#2b1a10"
            stroke-width="4"
            stroke-linecap="round"
          />
          <svg:path d="M-26 -140 q2 8 -2 12 q-4 -4 2 -12Z" fill="#7cc6f2" />
        }
        @default {
          <svg:circle cx="-24" cy="-154" r="7" fill="#2b1a10" />
          <svg:circle cx="24" cy="-154" r="7" fill="#2b1a10" />
          <svg:circle cx="-22" cy="-157" r="2.4" fill="#fff" />
          <svg:circle cx="26" cy="-157" r="2.4" fill="#fff" />
        }
      }
    </svg:g>
  `,
})
export class FfFox {
  readonly mood = input<FoxMood>('neutral');
}

@Component({
  selector: 'g[ffHare]',
  template: `
    <svg:circle cx="44" cy="-30" r="16" fill="#fffaf0" />
    <svg:path d="M-44 0 C-56 -60 -34 -112 0 -116 C34 -112 56 -60 44 0Z" fill="#c4a98a" />
    <svg:path d="M-22 -6 C-28 -46 -16 -80 0 -84 C16 -80 28 -46 22 -6Z" fill="#fffaf0" />
    <svg:path d="M-34 -6h20v12h-20Z M14 -6h20v12h-20Z" fill="#8a6c50" />
    <svg:path d="M-30 -160 C-44 -230 -30 -280 -16 -282 C-4 -270 -6 -220 -12 -164Z" fill="#c4a98a" />
    <svg:path
      d="M-26 -170 C-34 -220 -26 -258 -18 -262 C-12 -250 -12 -214 -16 -172Z"
      fill="#f7b2bd"
    />
    <svg:path d="M30 -160 C44 -230 30 -280 16 -282 C4 -270 6 -220 12 -164Z" fill="#c4a98a" />
    <svg:path d="M26 -170 C34 -220 26 -258 18 -262 C12 -250 12 -214 16 -172Z" fill="#f7b2bd" />
    <svg:circle cx="0" cy="-140" r="50" fill="#c4a98a" />
    <svg:ellipse cx="0" cy="-122" rx="26" ry="18" fill="#fffaf0" />
    <svg:path d="M-6 -132 h12 l-6 7Z" fill="#e2687e" />
    @if (happy()) {
      <svg:path
        d="M-28 -148 q9 -11 18 0 M10 -148 q9 -11 18 0"
        fill="none"
        stroke="#2b1a10"
        stroke-width="5"
        stroke-linecap="round"
      />
      <svg:path
        d="M-10 -116 q10 10 20 0"
        fill="none"
        stroke="#2b1a10"
        stroke-width="4"
        stroke-linecap="round"
      />
    } @else {
      <svg:circle cx="-20" cy="-150" r="7" fill="#2b1a10" />
      <svg:circle cx="20" cy="-150" r="7" fill="#2b1a10" />
      <svg:circle cx="-18" cy="-153" r="2.4" fill="#fff" />
      <svg:circle cx="22" cy="-153" r="2.4" fill="#fff" />
      <svg:path
        d="M-7 -118 q7 6 14 0"
        fill="none"
        stroke="#2b1a10"
        stroke-width="4"
        stroke-linecap="round"
      />
    }
    <svg:circle cx="-34" cy="-128" r="9" fill="#f7b2bd" opacity="0.8" />
    <svg:circle cx="34" cy="-128" r="9" fill="#f7b2bd" opacity="0.8" />
  `,
})
export class FfHare {
  readonly happy = input(false);
}

@Component({
  selector: 'g[ffHedgehog]',
  template: `
    <svg:path
      d="M-80 0 L-92 -24 L-74 -30 L-90 -56 L-66 -58 L-74 -88 L-48 -82 L-48 -112 L-24 -98 L-14 -124 L4 -100 L22 -120 L28 -94 L52 -104 L48 -76 L72 -78 L60 -50 L78 -40 L56 -20 L64 0Z"
      fill="#7a4b2a"
    />
    <svg:path
      d="M40 0 C40 -40 60 -64 86 -60 C108 -56 132 -30 150 -22 C130 -6 100 0 40 0Z"
      fill="#f2d3a7"
    />
    <svg:circle cx="150" cy="-22" r="8" fill="#2b1a10" />
    <svg:circle cx="94" cy="-38" r="6" fill="#2b1a10" />
    <svg:circle cx="96" cy="-40" r="2" fill="#fff" />
    <svg:path d="M-50 -6h16v8h-16Z M30 -6h16v8h-16Z" fill="#4a2a12" />
  `,
})
export class FfHedgehog {}

@Component({
  selector: 'g[ffBird]',
  template: `
    <svg:path d="M-46 -6 L-74 -24 L-70 4Z" fill="#1d6fa3" />
    <svg:ellipse cx="0" cy="0" rx="50" ry="40" fill="#2e93d1" />
    <svg:ellipse cx="10" cy="12" rx="28" ry="20" fill="#bfe6ff" />
    <svg:path class="wing" d="M-20 -8 C-40 -70 10 -80 20 -20Z" fill="#1d6fa3" />
    <svg:path d="M46 -8 L68 0 L46 8Z" fill="#ffb703" />
    <svg:circle cx="26" cy="-12" r="6" fill="#2b1a10" />
    <svg:circle cx="28" cy="-14" r="2" fill="#fff" />
  `,
  styles: `
    .wing {
      transform-box: fill-box;
      transform-origin: 80% 90%;
      animation: flap 0.5s ease-in-out infinite alternate;
    }
    @keyframes flap {
      to {
        transform: scaleY(-0.6);
      }
    }
  `,
})
export class FfBird {}

/** A rounded paper tree; `tone` picks one of a few greens. */
@Component({
  selector: 'g[ffTree]',
  template: `
    <svg:path d="M-14 0 L-10 -120 L10 -120 L14 0Z" fill="#8a5a33" />
    <svg:circle cx="0" cy="-170" r="70" [attr.fill]="colors()[0]" />
    <svg:circle cx="-46" cy="-130" r="44" [attr.fill]="colors()[1]" />
    <svg:circle cx="46" cy="-134" r="48" [attr.fill]="colors()[1]" />
    <svg:circle cx="10" cy="-206" r="40" [attr.fill]="colors()[2]" />
  `,
})
export class FfTree {
  readonly tone = input<0 | 1 | 2>(0);

  protected colors(): readonly string[] {
    return [
      ['#2a9d5c', '#38b26d', '#59c785'],
      ['#3f8f3a', '#56a84a', '#7cc35e'],
      ['#1f7a6b', '#2c9a87', '#4bbaa3'],
    ][this.tone()];
  }
}

/** A small paper flower on a stem, rooted at 0,0. */
@Component({
  selector: 'g[ffFlower]',
  template: `
    <svg:path d="M0 0 C-2 -20 2 -30 0 -44" stroke="#2a9d5c" stroke-width="5" fill="none" />
    <svg:circle cx="0" cy="-54" r="9" [attr.fill]="color()" />
    <svg:circle cx="-11" cy="-46" r="9" [attr.fill]="color()" />
    <svg:circle cx="11" cy="-46" r="9" [attr.fill]="color()" />
    <svg:circle cx="-7" cy="-34" r="9" [attr.fill]="color()" />
    <svg:circle cx="7" cy="-34" r="9" [attr.fill]="color()" />
    <svg:circle cx="0" cy="-44" r="7" fill="#ffd166" />
  `,
})
export class FfFlower {
  readonly color = input('#ef476f');
}
