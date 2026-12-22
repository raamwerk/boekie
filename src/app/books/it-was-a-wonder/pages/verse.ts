import { Component, input } from '@angular/core';

/** The text of one verse. Only two lines differ per verse; the rest is the refrain. */
@Component({
  selector: 'app-it-was-a-wonder-verse',
  template: `
    <p class="opening">{{ opening() }}</p>
    <p>
      O het was een wonder<br />
      Het was een wonder, boven wonder<br />
      {{ amazement() }}
    </p>
    <p>
      Hi hi hi<br />
      Ha ha ha<br />
      Ik stond erbij en ik keek ernaar!
    </p>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0 4.5cqw;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 4.5cqw;
      padding-bottom: 3cqw;
      text-align: center;
      font-family: 'Chewy', sans-serif;
      font-size: 6.2cqw;
      line-height: 1.35;
      color: #2a1650;
    }

    p {
      margin: 0;
    }

    .opening {
      font-size: 11cqw;
      line-height: 1.1;
      text-wrap: balance;
    }
  `,
})
export class Verse {
  readonly opening = input.required<string>();
  readonly amazement = input.required<string>();
}
