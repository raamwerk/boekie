import { Component, computed, effect, ElementRef, signal, viewChild } from '@angular/core';
import { HomeButton } from '../shared/home-button';
import { memoryCharacters } from './characters';
import {
  closeWrongPair,
  deal,
  flip,
  hasWrongPair,
  isFaceUp,
  isFinished,
  isFound,
  Level,
  LEVELS,
} from './game';
import { MemoryCard } from './memory-card';

/** How long a wrong pair stays open, for a child to take a good look. */
const LOOK_TIME = 1600;
/** Lets the last pair turn over and hop before the compliment appears. */
const CHEER_DELAY = 1100;

/** Route component for `/memory`: the table with cards. */
@Component({
  selector: 'app-memory-view',
  imports: [HomeButton, MemoryCard],
  templateUrl: './memory-view.html',
  styleUrl: './memory-view.css',
})
export class MemoryView {
  protected readonly levels = LEVELS;
  protected readonly level = signal<Level>(6);
  protected readonly game = signal(deal(memoryCharacters, this.level()));
  /** Counts games, so every new game gets new card elements instead of cards that turn back. */
  protected readonly round = signal(0);
  protected readonly cheering = signal(false);

  protected readonly cards = computed(() => {
    const game = this.game();
    return game.cards.map((character, place) => ({
      key: `${this.round()}-${place}`,
      character,
      faceUp: isFaceUp(game, place),
      found: isFound(game, place),
    }));
  });

  /** What just happened, for screen readers. */
  protected readonly news = computed(() => {
    const { cards, open } = this.game();
    const [first, second] = open.map((place) => cards[place].name);
    if (!first) return '';
    if (!second) return `${first}.`;
    return hasWrongPair(this.game())
      ? `${second}. Dat is geen paar.`
      : `${second}. Een paar! ${this.game().found.size} van de ${cards.length / 2} gevonden.`;
  });

  private readonly againButton = viewChild<ElementRef<HTMLButtonElement>>('again');
  private readonly table = viewChild.required<ElementRef<HTMLElement>>('table');

  constructor() {
    effect((onCleanup) => {
      const game = this.game();
      const timer = hasWrongPair(game)
        ? setTimeout(() => this.game.update(closeWrongPair), LOOK_TIME)
        : isFinished(game)
          ? setTimeout(() => this.cheering.set(true), CHEER_DELAY)
          : undefined;
      onCleanup(() => clearTimeout(timer));
    });
    effect(() => this.againButton()?.nativeElement.focus());
  }

  protected turn(place: number): void {
    this.game.update((game) => flip(game, place));
  }

  protected start(level: Level): void {
    this.level.set(level);
    this.round.update((round) => round + 1);
    this.cheering.set(false);
    this.game.set(deal(memoryCharacters, level));
  }

  protected playAgain(): void {
    this.start(this.level());
    // The button that had the focus disappears.
    this.table().nativeElement.focus();
  }
}
