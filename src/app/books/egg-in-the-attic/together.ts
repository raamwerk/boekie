import { Component, computed, input } from '@angular/core';

/** The colours of Tim, Benny and Pom, as in book.css. */
const COLORS = ['#28529c', '#486414', '#7340a8'];

/** What the bears call together: the letters take turns in their three colours. */
@Component({
  selector: 'app-egg-in-the-attic-together',
  template: `
    <span class="sr-only">{{ text() }}</span>
    <span aria-hidden="true">
      @for (word of words(); track $index) {
        <span class="word">@for (letter of word; track $index) {<span [style.color]="letter.color">{{ letter.char }}</span>}</span>{{ ' ' }}
      }
    </span>
  `,
  styles: `
    .word {
      white-space: nowrap;
    }
  `,
})
export class Together {
  readonly text = input.required<string>();

  protected readonly words = computed(() => {
    let turn = -1;
    return this.text()
      .split(' ')
      .map((word) =>
        // A punctuation mark keeps the colour of the letter before it.
        [...word].map((char) => ({ char, color: COLORS[/\p{L}/u.test(char) ? ++turn % COLORS.length : Math.max(turn, 0) % COLORS.length] })),
      );
  });
}
