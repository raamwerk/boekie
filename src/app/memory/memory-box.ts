import { Component } from '@angular/core';
import { CharacterPicture } from './character-picture';
import { memoryCharacters } from './characters';

const ON_THE_LID = ['fox', 'moon', 'jimmy', 'sunflower'];

/** The box the memory game comes in, as it stands on the shelf: upright like the books, the lid
 * to the front. On the right the rim of the lid shows, with the tray behind it. */
@Component({
  selector: 'app-memory-box',
  imports: [CharacterPicture],
  template: `
    <span class="box">
      <span class="lid">
        <span class="title">Memory</span>
        <span class="cards">
          @for (character of characters; track character.id) {
            <app-character-picture class="card" [character]="character" sizes="80px" />
          }
        </span>
      </span>
      <span class="rim"></span>
      <span class="tray"></span>
    </span>
  `,
  host: { 'aria-hidden': 'true' },
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }

    .box {
      display: flex;
      align-items: stretch;
    }

    .lid {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3cqw;
      aspect-ratio: 1;
      padding: 4cqw;
      border-radius: 2.5cqw 0 0 2.5cqw;
      background:
        linear-gradient(135deg, rgb(255 255 255 / 0.22), transparent 45%), var(--color-sea);
    }

    .title {
      font-size: 15cqw;
      font-weight: 700;
      line-height: 1.1;
      color: white;
      text-shadow: 0 0.06em 0 var(--color-ink);
    }

    .cards {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(2, 28cqw);
      grid-auto-rows: 28cqw;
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

    .rim {
      width: 6cqw;
      border-radius: 0 1cqw 1cqw 0;
      background: linear-gradient(90deg, #0f7597, #0a5570);
    }

    /* The tray fits inside the lid, so it is a little lower. */
    .tray {
      width: 7cqw;
      margin-top: 1.5cqw;
      border-radius: 0 1cqw 1cqw 0;
      background:
        linear-gradient(90deg, rgb(61 44 30 / 0.45), rgb(61 44 30 / 0.12) 45%),
        var(--color-tangerine);
    }
  `,
})
export class MemoryBox {
  protected readonly characters = memoryCharacters.filter(({ id }) => ON_THE_LID.includes(id));
}
