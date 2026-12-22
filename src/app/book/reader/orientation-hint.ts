import { Component } from '@angular/core';

/**
 * A page that advises turning the device to landscape. It is an ordinary leaf:
 * turning the device replaces it with the first spread, turning the page
 * continues in portrait.
 */
@Component({
  selector: 'app-orientation-hint',
  template: `
    <div class="card">
      <svg viewBox="0 0 120 90" aria-hidden="true">
        <rect class="before" x="12" y="8" width="38" height="68" rx="6" />
        <rect class="after" x="44" y="42" width="68" height="38" rx="6" />
        <path d="M62 14 Q92 12 94 32 M85 24 L94 33 L102 23" />
      </svg>
      <p class="title">Dit boek lees je het fijnst liggend</p>
      <p>Draai je scherm een kwartslag. Dan zie je de tekst en de tekening naast elkaar.</p>
      <p>Draait het scherm niet mee? Kijk of het draaien vergrendeld is.</p>
      <p>Liever rechtop lezen? Sla dan gewoon de bladzijde om.</p>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      place-items: center;
      padding: 6cqw;
    }

    .card {
      display: grid;
      gap: 3.5cqw;
      padding: 7cqw 6cqw;
      border-radius: 5cqw;
      background: #fffaf0;
      color: #2b2440;
      text-align: center;
      font-size: 4.8cqw;
      line-height: 1.35;
    }

    .title {
      font-family: var(--font-display);
      font-size: 7.5cqw;
      font-weight: 600;
      line-height: 1.15;
      text-wrap: balance;
    }

    p {
      margin: 0;
      text-wrap: balance;
    }

    svg {
      width: 34cqw;
      margin-inline: auto;
      fill: none;
      stroke: currentColor;
      stroke-width: 4;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .before {
      stroke-dasharray: 5 8;
      opacity: 0.5;
    }

    .after {
      fill: #ffd84a;
    }
  `,
})
export class OrientationHint {}
