import {
  ApplicationRef,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { Book, BookPages } from '../../core/book';
import { LayoutMode, baseFace, buildLeaves, locationOf, turnedFor } from '../../core/leaves';
import { Viewport } from '../../core/viewport';
import { CoverArt } from '../../shared/cover-art';

type Direction = 'next' | 'prev';

interface Drag {
  readonly leaf: number;
  readonly direction: Direction;
  readonly progress: number;
}

interface Pointer {
  readonly id: number;
  readonly startX: number;
  readonly startY: number;
  lastX: number;
  lastTime: number;
  velocity: number;
}

/** Horizontal movement (px) before a press counts as a drag instead of a tap. */
const DRAG_THRESHOLD = 12;
/** Fraction of a turn after which releasing completes it. */
const COMMIT_PROGRESS = 0.35;
/** Release speed (px/ms) that completes a turn regardless of progress. */
const FLICK_VELOCITY = 0.45;
/** Upper bound for a turn animation, in case `transitionend` never fires. */
const TURN_TIMEOUT = 1500;

/**
 * Shows a book as a stack of leaves that turn around the spine in 3D. Turning
 * leaf 0 is opening the book. Supports tapping the screen halves, dragging or
 * flicking a page, and the arrow keys.
 */
@Component({
  selector: 'app-reader',
  imports: [NgComponentOutlet, NgTemplateOutlet, CoverArt],
  templateUrl: './reader.html',
  styleUrl: './reader.css',
  host: {
    '(pointerdown)': 'onPointerDown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(pointerup)': 'onPointerUp($event)',
    '(pointercancel)': 'cancelPointer()',
    '(document:keydown)': 'onKeydown($event)',
  },
})
export class Reader {
  readonly book = input.required<Book>();
  readonly pages = input.required<BookPages>();

  private readonly viewport = inject(Viewport);
  private readonly router = inject(Router);
  private readonly appRef = inject(ApplicationRef);
  private readonly bookElement = viewChild.required<ElementRef<HTMLElement>>('bookElement');

  protected readonly mode = this.viewport.layoutMode;
  /** With reduced motion, pages cross-fade (see `turn`) instead of turning in 3D. */
  protected readonly reducedMotion = this.viewport.reducedMotion;
  protected readonly leaves = computed(() => buildLeaves(this.pages().length, this.mode()));
  protected readonly base = computed(() => baseFace(this.mode()));

  /**
   * Reading position: leaves turned in the layout it was set in. When the layout
   * changes it is translated through a layout-independent location.
   */
  private readonly position = signal<{ turned: number; mode: LayoutMode }>({
    turned: 0,
    mode: this.mode(),
  });
  protected readonly turned = computed(() => {
    const { turned, mode } = this.position();
    if (mode === this.mode()) return turned;
    const pageCount = this.pages().length;
    return turnedFor(locationOf(turned, mode, pageCount), this.mode(), pageCount);
  });

  private readonly drag = signal<Drag | null>(null);
  /** Leaves currently animating, in the order they started. */
  private readonly moving = signal<readonly number[]>([]);
  /** Disables transitions, e.g. while the layout is rebuilt. */
  protected readonly instant = signal(true);

  protected readonly dragging = computed(() => this.drag() !== null);

  /** A closed book is centred on screen; an open one centres on its spine. */
  protected readonly shift = computed(() => {
    if (this.mode() === 'single') return '0%';
    const turned = this.turned();
    if (turned === 0) return '-25%';
    return turned === this.leaves().length ? '25%' : '0%';
  });

  /** The cover only shares its view-transition-name while it lies still on top. */
  protected readonly coverTransitionName = computed(() =>
    this.turned() === 0 && this.moving().length === 0 && !this.drag()
      ? `cover-${this.book().slug}`
      : 'none',
  );

  private pointer: Pointer | null = null;

  constructor() {
    // Rebuilding the leaves for another layout must not animate every leaf.
    effect(() => {
      this.mode();
      untracked(() => this.suspendTransitions());
    });
  }

  protected angle(leaf: number): number {
    const drag = this.drag();
    if (drag?.leaf === leaf) {
      return drag.direction === 'next' ? -180 * drag.progress : -180 * (1 - drag.progress);
    }
    return leaf < this.turned() ? -180 : 0;
  }

  protected zIndex(leaf: number): number {
    const count = this.leaves().length;
    if (this.drag()?.leaf === leaf) return count * 2 + 2;
    const order = this.moving().indexOf(leaf);
    if (order >= 0) return count + 1 + order;
    return leaf < this.turned() ? leaf + 1 : count - leaf;
  }

  /** Only leaves near the current position render their (SVG-heavy) content. */
  protected isNear(leaf: number): boolean {
    return (
      Math.abs(leaf - this.turned()) <= 2 ||
      this.moving().includes(leaf) ||
      this.drag()?.leaf === leaf
    );
  }

  /** In single mode a turned leaf lies off-page; hide it once it has settled. */
  protected isPutAway(leaf: number): boolean {
    return (
      this.mode() === 'single' &&
      leaf < this.turned() &&
      !this.moving().includes(leaf) &&
      this.drag()?.leaf !== leaf
    );
  }

  protected isFrontVisible(leaf: number): boolean {
    return leaf === this.turned();
  }

  protected isBackVisible(leaf: number): boolean {
    return this.mode() === 'spread' && leaf === this.turned() - 1;
  }

  protected onTransitionEnd(leaf: number, event: TransitionEvent): void {
    if (event.target === event.currentTarget && event.propertyName === '--angle') {
      this.settle(leaf);
    }
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.pointer || !event.isPrimary) return;
    this.pointer = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      velocity: 0,
    };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  protected onPointerMove(event: PointerEvent): void {
    const pointer = this.pointer;
    if (!pointer || pointer.id !== event.pointerId) return;

    const elapsed = event.timeStamp - pointer.lastTime;
    if (elapsed > 0) pointer.velocity = (event.clientX - pointer.lastX) / elapsed;
    pointer.lastX = event.clientX;
    pointer.lastTime = event.timeStamp;

    const dx = event.clientX - pointer.startX;
    const dy = event.clientY - pointer.startY;
    let drag = this.drag();

    if (!drag) {
      if (Math.abs(dx) < DRAG_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;
      const direction: Direction = dx < 0 ? 'next' : 'prev';
      if (!this.canTurn(direction)) return;
      const leaf = direction === 'next' ? this.turned() : this.turned() - 1;
      drag = { leaf, direction, progress: 0 };
    }

    // A full turn takes roughly the distance the page edge travels on screen.
    const pageWidth =
      this.bookElement().nativeElement.offsetWidth / (this.mode() === 'spread' ? 2 : 1);
    const span = pageWidth * (this.mode() === 'spread' ? 1.6 : 1.1);
    const distance = drag.direction === 'next' ? -dx : dx;
    this.drag.set({ ...drag, progress: Math.min(Math.max(distance / span, 0), 1) });
  }

  protected onPointerUp(event: PointerEvent): void {
    const pointer = this.pointer;
    if (!pointer || pointer.id !== event.pointerId) return;
    this.pointer = null;

    const drag = this.drag();
    if (drag) {
      const flick = drag.direction === 'next' ? -pointer.velocity : pointer.velocity;
      const commit = drag.progress > COMMIT_PROGRESS || flick > FLICK_VELOCITY;
      this.drag.set(null);
      this.startMoving(drag.leaf);
      if (commit) this.turn(drag.direction, { animateLeaf: false });
      return;
    }

    if (Math.abs(event.clientX - pointer.startX) < DRAG_THRESHOLD) this.onTap(event.clientX);
  }

  protected cancelPointer(): void {
    this.pointer = null;
    const drag = this.drag();
    if (drag) {
      this.drag.set(null);
      this.startMoving(drag.leaf);
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    switch (event.key) {
      case 'ArrowRight':
      case 'PageDown':
      case ' ':
        this.turn('next');
        break;
      case 'ArrowLeft':
      case 'PageUp':
        this.turn('prev');
        break;
      case 'Escape':
        void this.router.navigateByUrl('/');
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  private onTap(clientX: number): void {
    const turned = this.turned();
    if (turned === 0) this.turn('next');
    else if (turned === this.leaves().length) this.turn('prev');
    else this.turn(clientX < window.innerWidth / 2 ? 'prev' : 'next');
  }

  private canTurn(direction: Direction): boolean {
    return direction === 'next' ? this.turned() < this.leaves().length : this.turned() > 0;
  }

  private turn(direction: Direction, { animateLeaf = true } = {}): void {
    if (!this.canTurn(direction)) return;
    const turned = this.turned();
    if (animateLeaf) this.startMoving(direction === 'next' ? turned : turned - 1);

    const target = { turned: turned + (direction === 'next' ? 1 : -1), mode: this.mode() };
    if (this.viewport.reducedMotion() && document.startViewTransition) {
      // Cross-fade instead of turning; render synchronously inside the transition.
      document.startViewTransition(() => {
        this.position.set(target);
        this.appRef.tick();
      });
    } else {
      this.position.set(target);
    }
  }

  private startMoving(leaf: number): void {
    if (this.instant() || this.viewport.reducedMotion()) return;
    this.moving.update((moving) => [...moving.filter((l) => l !== leaf), leaf]);
    setTimeout(() => this.settle(leaf), TURN_TIMEOUT);
  }

  private settle(leaf: number): void {
    this.moving.update((moving) => moving.filter((l) => l !== leaf));
  }

  private suspendTransitions(): void {
    this.instant.set(true);
    this.moving.set([]);
    requestAnimationFrame(() => requestAnimationFrame(() => this.instant.set(false)));
  }
}
