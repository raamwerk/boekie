import { Component, input } from '@angular/core';

/*
 * Crayon drawings for "In de tuin van opa". Shapes are drawn plainly and get
 * their hand-made look from the page's crayon filter: a slight wobble plus a
 * waxy, grainy fill. Characters stand with their feet on 0,0. Templates use the
 * `svg:` prefix because the components are attached to SVG elements.
 */

@Component({
  selector: 'defs[ggDefs]',
  template: `
    <svg:filter [attr.id]="prefix() + '-crayon'" x="-10%" y="-10%" width="120%" height="120%">
      <svg:feTurbulence
        type="fractalNoise"
        baseFrequency="0.035"
        numOctaves="2"
        seed="2"
        result="wobble"
      />
      <svg:feDisplacementMap
        in="SourceGraphic"
        in2="wobble"
        scale="7"
        xChannelSelector="R"
        yChannelSelector="G"
        result="shape"
      />
      <svg:feTurbulence
        type="fractalNoise"
        baseFrequency="1.2"
        numOctaves="1"
        seed="9"
        result="grain"
      />
      <svg:feColorMatrix
        in="grain"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.75"
        result="mask"
      />
      <svg:feComposite in="shape" in2="mask" operator="in" />
    </svg:filter>
    <svg:filter [attr.id]="prefix() + '-pencil'" x="-10%" y="-10%" width="120%" height="120%">
      <svg:feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" />
      <svg:feDisplacementMap
        in="SourceGraphic"
        scale="4"
        xChannelSelector="R"
        yChannelSelector="G"
      />
    </svg:filter>
  `,
})
export class GgDefs {
  readonly prefix = input.required<string>();
}

/** The child telling the story. */
@Component({
  selector: 'g[ggKid]',
  template: `
    <svg:path
      d="M-14 -70 L-18 -4 M14 -70 L18 -4"
      stroke="#3a3a4a"
      stroke-width="7"
      stroke-linecap="round"
    />
    <svg:path
      d="M-24 -4 h12 M12 -4 h12"
      stroke="#d1495b"
      stroke-width="10"
      stroke-linecap="round"
    />
    <svg:path d="M-34 -64 L-22 -140 L22 -140 L34 -64Z" fill="#ffd166" />
    <svg:path d="M-30 -110 h60 M-32 -88 h64" stroke="#f4a259" stroke-width="5" />
    @if (arms() === 'up') {
      <svg:path
        d="M-22 -132 L-52 -176 M22 -132 L52 -176"
        stroke="#f2c6a0"
        stroke-width="9"
        stroke-linecap="round"
      />
    } @else if (arms() === 'point') {
      <svg:path
        d="M-22 -132 L-40 -88 M22 -132 L70 -150"
        stroke="#f2c6a0"
        stroke-width="9"
        stroke-linecap="round"
      />
    } @else {
      <svg:path
        d="M-22 -132 L-44 -86 M22 -132 L44 -86"
        stroke="#f2c6a0"
        stroke-width="9"
        stroke-linecap="round"
      />
    }
    <svg:circle cx="0" cy="-176" r="38" fill="#f2c6a0" />
    <svg:path d="M-38 -182 C-40 -224 36 -228 38 -184 C24 -204 -10 -206 -38 -182Z" fill="#8c5a2b" />
    <svg:path
      d="M-4 -214 C0 -232 14 -234 18 -224"
      stroke="#8c5a2b"
      stroke-width="6"
      fill="none"
      stroke-linecap="round"
    />
    <svg:circle cx="-13" cy="-178" r="4.5" fill="#3a3a4a" />
    <svg:circle cx="13" cy="-178" r="4.5" fill="#3a3a4a" />
    <svg:circle cx="-24" cy="-162" r="7" fill="#f28b82" opacity="0.7" />
    <svg:circle cx="24" cy="-162" r="7" fill="#f28b82" opacity="0.7" />
    @if (arms() === 'up') {
      <svg:ellipse cx="0" cy="-158" rx="8" ry="9" fill="#a33b3b" />
    } @else {
      <svg:path
        d="M-10 -160 q10 9 20 0"
        stroke="#3a3a4a"
        stroke-width="3.5"
        fill="none"
        stroke-linecap="round"
      />
    }
  `,
})
export class GgKid {
  readonly arms = input<'down' | 'up' | 'point'>('down');
}

/** Opa: tall, with a straw hat, glasses and a big moustache. */
@Component({
  selector: 'g[ggGrandpa]',
  template: `
    <svg:path
      d="M-22 -110 L-26 -4 M22 -110 L26 -4"
      stroke="#3d6b8e"
      stroke-width="20"
      stroke-linecap="round"
    />
    <svg:path
      d="M-40 -2 h24 M16 -2 h24"
      stroke="#5a3b22"
      stroke-width="12"
      stroke-linecap="round"
    />
    <svg:path d="M-46 -100 L-40 -230 L40 -230 L46 -100Z" fill="#5d9c59" />
    <svg:path d="M-30 -230 L-30 -150 M30 -230 L30 -150" stroke="#3d6b8e" stroke-width="10" />
    <svg:rect x="-34" y="-160" width="68" height="60" fill="#3d6b8e" />
    @if (waving()) {
      <svg:path
        d="M-40 -220 L-74 -150 M40 -220 L84 -270"
        stroke="#e9b48f"
        stroke-width="13"
        stroke-linecap="round"
      />
    } @else {
      <svg:path
        d="M-40 -220 L-62 -140 M40 -220 L62 -140"
        stroke="#e9b48f"
        stroke-width="13"
        stroke-linecap="round"
      />
    }
    <svg:circle cx="0" cy="-268" r="44" fill="#e9b48f" />
    <svg:path
      d="M-44 -262 C-52 -250 -46 -236 -36 -236 M44 -262 C52 -250 46 -236 36 -236"
      stroke="#f4f4f4"
      stroke-width="10"
      fill="none"
      stroke-linecap="round"
    />
    <svg:circle cx="-16" cy="-272" r="12" fill="#ffffff" stroke="#3a3a4a" stroke-width="3.5" />
    <svg:circle cx="16" cy="-272" r="12" fill="#ffffff" stroke="#3a3a4a" stroke-width="3.5" />
    <svg:path d="M-4 -272 h8" stroke="#3a3a4a" stroke-width="3.5" />
    <svg:circle cx="-16" cy="-272" r="4" fill="#3a3a4a" />
    <svg:circle cx="16" cy="-272" r="4" fill="#3a3a4a" />
    <svg:path
      d="M-30 -246 C-20 -258 -6 -254 0 -248 C6 -254 20 -258 30 -246 C18 -238 6 -240 0 -244 C-6 -240 -18 -238 -30 -246Z"
      fill="#f4f4f4"
      stroke="#b9b9b9"
      stroke-width="2"
    />
    <svg:circle cx="0" cy="-256" r="7" fill="#d98a6a" />
    <svg:path d="M-74 -300 Q0 -318 74 -300 L56 -296 Q0 -306 -56 -296Z" fill="#e6c35c" />
    <svg:path d="M-40 -300 C-40 -350 40 -350 40 -300Z" fill="#f0d27a" />
    <svg:path
      d="M-40 -308 C-10 -314 10 -314 40 -308"
      stroke="#d1495b"
      stroke-width="7"
      fill="none"
    />
  `,
})
export class GgGrandpa {
  readonly waving = input(false);
}

/** A sun with a friendly face, centred on 0,0. */
@Component({
  selector: 'g[ggSun]',
  template: `
    <svg:g class="spin">
      @for (ray of rays; track ray) {
        <svg:path
          [attr.transform]="'rotate(' + ray + ')'"
          d="M0 -70 L0 -100"
          stroke="#ffb703"
          stroke-width="10"
          stroke-linecap="round"
        />
      }
    </svg:g>
    <svg:circle r="56" fill="#ffd166" />
    <svg:path
      d="M-24 -10 q7 -8 14 0 M10 -10 q7 -8 14 0"
      stroke="#c46a1b"
      stroke-width="5"
      fill="none"
      stroke-linecap="round"
    />
    <svg:path
      d="M-20 14 q20 20 40 0"
      stroke="#c46a1b"
      stroke-width="5"
      fill="none"
      stroke-linecap="round"
    />
    <svg:circle cx="-30" cy="8" r="7" fill="#f4845f" opacity="0.6" />
    <svg:circle cx="30" cy="8" r="7" fill="#f4845f" opacity="0.6" />
  `,
  styles: `
    .spin {
      animation: spin 30s linear infinite;
    }
    @keyframes spin {
      to {
        rotate: 360deg;
      }
    }
  `,
})
export class GgSun {
  protected readonly rays = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
}

/** A sunflower whose stem grows to `height`; the flower head is optional. */
@Component({
  selector: 'g[ggSunflower]',
  template: `
    <svg:path
      [attr.d]="'M0 0 C-8 ' + -height() / 3 + ' 8 ' + (-height() * 2) / 3 + ' 0 ' + -height()"
      stroke="#4f8f3a"
      stroke-width="12"
      fill="none"
      stroke-linecap="round"
    />
    @for (leaf of leaves(); track $index) {
      <svg:path
        [attr.transform]="'translate(0 ' + leaf.y + ') scale(' + leaf.side + ' 1)'"
        d="M0 0 C20 -30 60 -34 80 -20 C60 4 24 10 0 0Z"
        fill="#6fbf4f"
      />
    }
    @if (bloom()) {
      <svg:g [attr.transform]="'translate(0 ' + -height() + ')'">
        @for (petal of petals; track petal) {
          <svg:ellipse
            [attr.transform]="'rotate(' + petal + ')'"
            cx="0"
            cy="-62"
            rx="18"
            ry="34"
            fill="#ffc300"
          />
        }
        <svg:circle r="48" fill="#7a4a24" />
        <svg:circle r="34" fill="#5b3418" />
        <svg:path
          d="M-20 -12 h40 M-24 4 h48 M-18 20 h36"
          stroke="#8c5a2b"
          stroke-width="4"
          stroke-dasharray="3 6"
        />
      </svg:g>
    }
  `,
})
export class GgSunflower {
  readonly height = input(300);
  readonly bloom = input(true);

  protected readonly petals = Array.from({ length: 16 }, (_, i) => i * 22.5);

  protected leaves(): { y: number; side: number }[] {
    const count = Math.max(1, Math.floor(this.height() / 90));
    return Array.from({ length: count }, (_, i) => ({
      y: -40 - i * (this.height() / (count + 1)),
      side: i % 2 === 0 ? 1 : -1,
    }));
  }
}

/** A soft crayon cloud, centred on 0,0. */
@Component({
  selector: 'g[ggCloud]',
  template: `
    <svg:path
      d="M-110 20 C-140 20 -140 -30 -100 -30 C-100 -80 -30 -90 -10 -50 C10 -90 90 -80 90 -30 C130 -34 140 20 100 20Z"
      [attr.fill]="color()"
    />
  `,
})
export class GgCloud {
  readonly color = input('#e8eef7');
}
