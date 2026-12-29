import { Component, computed, input } from '@angular/core';

/** The colours of Tim, Benny and Pom, as in book.css. */
const COLORS = ['#28529c', '#486414', '#7340a8'];

/** How the letters dance, in turn: every one a little crooked and at its own height. */
const DANCE = [
  'translateY(0.03em) rotate(-7deg) scale(1.05)',
  'translateY(-0.05em) rotate(5deg)',
  'translateY(0.05em) rotate(-3deg) scale(1.1)',
  'translateY(-0.02em) rotate(8deg) scale(0.98)',
  'translateY(-0.05em) rotate(-5deg) scale(1.06)',
];

/** What the bears shout together: dancing letters that take turns in their three colours. */
@Component({
  selector: 'app-egg-in-the-attic-together',
  template: `
    <span class="sr-only">{{ text() }}</span>
    <span aria-hidden="true">
      @for (word of words(); track $index) {
        <span class="word">@for (letter of word; track $index) {<span class="letter" [style.color]="letter.color" [style.transform]="letter.transform">{{ letter.char }}</span>}</span>{{ ' ' }}
      }
    </span>
  `,
  styles: `
    /* Capitals only for the eye: a screen reader may spell them out. */
    .word {
      white-space: nowrap;
      text-transform: uppercase;
    }

    .letter {
      display: inline-block;
    }
  `,
})
export class Together {
  readonly text = input.required<string>();

  protected readonly words = computed(() => {
    let turn = -1;
    let step = 0;
    return this.text()
      .split(' ')
      .map((word) =>
        // A punctuation mark keeps the colour of the letter before it.
        [...word].map((char) => ({
          char,
          color: COLORS[/\p{L}/u.test(char) ? ++turn % COLORS.length : Math.max(turn, 0) % COLORS.length],
          transform: DANCE[step++ % DANCE.length],
        })),
      );
  });
}
