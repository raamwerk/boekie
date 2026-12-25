import { Component, computed, input, output } from '@angular/core';
import { CharacterPicture } from './character-picture';
import { MemoryCharacter } from './characters';

/** One card on the table: a button that shows its back until it is turned over. */
@Component({
  selector: 'app-memory-card',
  imports: [CharacterPicture],
  template: `
    <button
      type="button"
      [class.face-up]="faceUp()"
      [class.found]="found()"
      [attr.aria-label]="label()"
      [attr.aria-disabled]="faceUp()"
      (click)="turned.emit()"
    >
      <span class="sides">
        <span class="side back">
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <path d="M24 14c-4-4-10-5-17-4v25c7-1 13 0 17 4 4-4 10-5 17-4V10c-7-1-13 0-17 4Z" />
            <path d="M24 14v25" />
          </svg>
        </span>
        <app-character-picture
          class="side front"
          [character]="character()"
          sizes="(min-aspect-ratio: 1/1) 24vh, 30vw"
        />
      </span>
    </button>
  `,
  styleUrl: './memory-card.css',
})
export class MemoryCard {
  readonly character = input.required<MemoryCharacter>();
  /** Place on the table, counted from 1. */
  readonly number = input.required<number>();
  readonly faceUp = input(false);
  readonly found = input(false);
  readonly turned = output();

  protected readonly label = computed(() => {
    const card = `Kaart ${this.number()}`;
    if (!this.faceUp()) return `${card}, dicht`;
    return `${card}: ${this.character().name}${this.found() ? ', gevonden' : ''}`;
  });
}
