import { Component } from '@angular/core';
import { CharacterPicture } from './character-picture';
import { memoryCharacters } from './characters';

const ON_THE_LID = ['fox', 'moon', 'jimmy', 'sunflower'];

/** The box the memory game comes in, as it stands on the shelf: a square lid over a deeper tray. */
@Component({
  selector: 'app-memory-box',
  imports: [CharacterPicture],
  template: `
    <span class="lid">
      <span class="title">Memory</span>
      <span class="cards">
        @for (character of characters; track character.id) {
          <app-character-picture class="card" [character]="character" sizes="80px" />
        }
      </span>
    </span>
    <span class="tray"></span>
  `,
  host: { 'aria-hidden': 'true' },
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }

    .lid {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3cqw;
      aspect-ratio: 1;
      padding: 5cqw;
      border-radius: 4cqw;
      background:
        linear-gradient(135deg, rgb(255 255 255 / 0.22), transparent 45%),
        radial-gradient(circle, rgb(255 255 255 / 0.16) 18%, transparent 20%) 0 0 / 9cqw 9cqw,
        var(--color-sea);
      /* The rim of the lid. */
      box-shadow: 0 5cqw 0 -0.1cqw #0c6382;
    }

    .title {
      font-size: 17cqw;
      font-weight: 700;
      line-height: 1.1;
      color: white;
      text-shadow: 0 0.06em 0 var(--color-ink);
    }

    .cards {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(2, 31cqw);
      grid-auto-rows: 31cqw;
      gap: 3cqw;
    }

    .card {
      border: 1.2cqw solid white;
      border-radius: 4.5cqw;
      box-shadow: 0 1cqw 2cqw rgb(61 44 30 / 0.35);
      rotate: -4deg;
    }

    .card:nth-child(even) {
      rotate: 5deg;
    }

    /* The tray sticks out under the rim, a little narrower than the lid. */
    .tray {
      display: block;
      height: 13cqw;
      margin: 0 2cqw;
      border-radius: 0 0 2cqw 2cqw;
      background:
        linear-gradient(rgb(61 44 30 / 0.35) 45%, transparent 60%), var(--color-tangerine);
    }
  `,
})
export class MemoryBox {
  protected readonly characters = memoryCharacters.filter(({ id }) => ON_THE_LID.includes(id));
}
