import {
  ApplicationRef,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { Book, BookPages } from '../../core/book';
import { LayoutMode, baseFace, buildLeaves, locationOf, turnedFor } from '../../core/leaves';
import { RouteTransition } from '../../core/route-transition';
import { Viewport } from '../../core/viewport';
import { CoverArt } from '../../shared/cover-art';
import { OrientationHint } from './orientation-hint';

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
/** Duration of a full turn (ms); a partial turn after a drag takes proportionally less. */
const TURN_DURATION = 850;
const TURN_EASE = 'cubic-bezier(0.42, 0.02, 0.24, 1)';
/** Keyframes per turn for the shading, which follows the sine of the angle. */
const SHADE_STEPS = 16;
/** Darkness of a page's free edge when it stands upright. */
const MAX_SHADE = 0.55;

/** How far a leaf is lifted off the book at an angle: 0 lying flat, 1 upright. */
const liftAt = (angle: number) => Math.abs(Math.sin((angle * Math.PI) / 180));

/** A turn in progress; its eased progress gives the current angle. */
interface Turn {
  readonly from: number;
  readonly to: number;
  readonly animations: readonly Animation[];
}

/**
 * Shows a book as a stack of leaves that turn around the spine in 3D. Turning
 * leaf 0 is opening the book. Supports tapping the screen halves, dragging or
 * flicking a page, and the arrow keys.
 */
@Component({
  selector: 'app-reader',
  imports: [NgComponentOutlet, NgTemplateOutlet, CoverArt, OrientationHint],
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
  private readonly leafElements = viewChildren<ElementRef<HTMLElement>>('leafElement');

  protected readonly mode = this.viewport.layoutMode;
  /** With reduced motion, pages cross-fade (see `turn`) instead of turning in 3D. */
  protected readonly reducedMotion = this.viewport.reducedMotion;
  protected readonly leaves = computed(() =>
    buildLeaves(this.pages().length, this.mode(), this.book()),
  );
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
    const book = this.book();
    return turnedFor(locationOf(turned, mode, pageCount, book), this.mode(), pageCount, book);
  });

  private readonly drag = signal<Drag | null>(null);
  /** Running turn animations by leaf. */
  private readonly turns = new Map<number, Turn>();
  /** Page animations held still while leaves move (see `pausePages`). */
  private pausedPages: Animation[] = [];
  /** Leaves currently animating, in the order they started. */
  private readonly moving = signal<readonly number[]>([]);
  /** Disables transitions, e.g. while the layout is rebuilt. */
  protected readonly instant = signal(true);
  /** Whether a leaf is turning or being dragged. */
  private readonly busy = computed(() => this.moving().length > 0 || this.drag() !== null);
  /**
   * The position pages are loaded around. It follows the reading position only
   * once the leaves lie still: loading a page (parsing and first drawing its
   * art) during a turn would take the frames the turn needs.
   */
  private readonly loadedAround = linkedSignal<{ busy: boolean; turned: number }, number>({
    source: () => ({ busy: this.busy(), turned: this.turned() }),
    computation: ({ busy, turned }, previous) => (busy && previous ? previous.value : turned),
  });

  /**
   * Whether the reader is still opening: it appeared during a route transition
   * that hasn't finished. Until then only the visible faces are rendered, so
   * the opening animation can start right away.
   */
  private readonly opening = linkedSignal<boolean, boolean>({
    source: inject(RouteTransition).running,
    computation: (running, previous) => (previous ? previous.value && running : running),
  });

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
    // Hold page animations still while a leaf moves, so the turn gets the whole
    // device.
    effect(() => {
      const busy = this.busy();
      untracked(() => (busy ? this.pausePages() : this.resumePages()));
    });
  }

  /**
   * Angle of a leaf at rest or while dragged. Turns animate from one rest angle
   * to the next with the Web Animations API (see `animate`), on top of this.
   */
  protected angle(leaf: number): number {
    const drag = this.drag();
    if (drag?.leaf === leaf) {
      return drag.direction === 'next' ? -180 * drag.progress : -180 * (1 - drag.progress);
    }
    return this.restAngle(leaf);
  }

  protected lift(leaf: number): number {
    return liftAt(this.angle(leaf));
  }

  protected zIndex(leaf: number): number {
    const count = this.leaves().length;
    if (this.drag()?.leaf === leaf) return count * 2 + 2;
    const order = this.moving().indexOf(leaf);
    if (order >= 0) return count + 1 + order;
    return leaf < this.turned() ? leaf + 1 : count - leaf;
  }

  /**
   * Only leaves near the reading position render their (SVG-heavy) content,
   * plus whatever a moving leaf shows or uncovers.
   */
  protected hasFront(leaf: number): boolean {
    return this.opening() ? this.isFrontVisible(leaf) : this.isNear(leaf);
  }

  protected hasBack(leaf: number): boolean {
    return this.opening() ? this.isBackVisible(leaf) : this.isNear(leaf);
  }

  private isNear(leaf: number): boolean {
    return (
      Math.abs(leaf - this.loadedAround()) <= 2 ||
      this.isActive(leaf - 1) ||
      this.isActive(leaf) ||
      this.isActive(leaf + 1)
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

  /**
   * Faces that can be on screen: the open pages, plus the faces of a turning
   * leaf and the pages it uncovers. The others are not painted at all, which
   * matters because their art animates and would be redrawn every frame.
   */
  protected isFrontShown(leaf: number): boolean {
    return this.isFrontVisible(leaf) || this.isActive(leaf) || this.isActive(leaf - 1);
  }

  protected isBackShown(leaf: number): boolean {
    return this.isBackVisible(leaf) || this.isActive(leaf) || this.isActive(leaf + 1);
  }

  /** The base would show as a fringe around the pages on top of it. */
  protected isBaseShown(): boolean {
    const count = this.leaves().length;
    return this.turned() === count || this.isActive(count - 1);
  }

  /** Whether a leaf is being turned or dragged. */
  private isActive(leaf: number): boolean {
    return this.moving().includes(leaf) || this.drag()?.leaf === leaf;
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
      this.cancelTurn(leaf);
      this.settle(leaf);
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
      const from = this.angle(drag.leaf);
      this.drag.set(null);
      if (commit) this.turn(drag.direction, from);
      else this.animate(drag.leaf, from);
      return;
    }

    if (Math.abs(event.clientX - pointer.startX) < DRAG_THRESHOLD) this.onTap(event.clientX);
  }

  protected cancelPointer(): void {
    this.pointer = null;
    const drag = this.drag();
    if (drag) {
      const from = this.angle(drag.leaf);
      this.drag.set(null);
      this.animate(drag.leaf, from);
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

  /** Turns one leaf; `from` is the angle it starts at if it is not at rest (after a drag). */
  private turn(direction: Direction, from?: number): void {
    if (!this.canTurn(direction)) return;
    const turned = this.turned();
    const leaf = direction === 'next' ? turned : turned - 1;
    const start = from ?? this.currentAngle(leaf);

    const target = { turned: turned + (direction === 'next' ? 1 : -1), mode: this.mode() };
    if (this.viewport.reducedMotion() && document.startViewTransition) {
      // Cross-fade instead of turning; render synchronously inside the transition.
      document.startViewTransition(() => {
        this.position.set(target);
        this.appRef.tick();
      });
    } else {
      this.position.set(target);
      this.animate(leaf, start);
    }
  }

  private restAngle(leaf: number): number {
    return leaf < this.turned() ? -180 : 0;
  }

  /** Where a leaf is now, also halfway through a turn. */
  private currentAngle(leaf: number): number {
    const turn = this.turns.get(leaf);
    const progress = turn?.animations[0].effect?.getComputedTiming().progress;
    if (!turn || progress == null) return this.angle(leaf);
    return turn.from + (turn.to - turn.from) * progress;
  }

  /**
   * Animates a leaf from `from` to its rest angle. Only `transform` and
   * `opacity` change, so the browser runs the turn on the compositor. The shade
   * on both faces and the shadow around the leaf follow the lift of the page:
   * strongest upright, gone when it lies flat, so nothing jumps when it lands.
   */
  private animate(leaf: number, from: number): void {
    this.cancelTurn(leaf);
    const element = this.leafElements()[leaf]?.nativeElement;
    const to = this.restAngle(leaf);
    if (!element || from === to || this.instant() || this.viewport.reducedMotion()) {
      this.settle(leaf);
      return;
    }

    const timing: KeyframeAnimationOptions = {
      duration: Math.max((TURN_DURATION * Math.abs(to - from)) / 180, 200),
      easing: TURN_EASE,
    };
    const steps = Array.from({ length: SHADE_STEPS + 1 }, (_, i) =>
      liftAt(from + ((to - from) * i) / SHADE_STEPS),
    );
    const animations = [
      element.animate(
        [{ transform: `rotateY(${from}deg)` }, { transform: `rotateY(${to}deg)` }],
        timing,
      ),
      ...[...element.querySelectorAll('.shade')].map((shade) =>
        shade.animate(
          steps.map((lift) => ({ opacity: lift * MAX_SHADE })),
          timing,
        ),
      ),
      ...[...element.querySelectorAll('.lift-shadow')].map((shadow) =>
        shadow.animate(
          steps.map((lift) => ({ opacity: Math.min(lift * 3, 1) })),
          timing,
        ),
      ),
    ];
    this.turns.set(leaf, { from, to, animations });
    this.moving.update((moving) => [...moving.filter((l) => l !== leaf), leaf]);
    animations[0].finished.then(
      () => this.settle(leaf),
      () => undefined, // Cancelled by a newer turn of the same leaf.
    );
  }

  private cancelTurn(leaf: number): void {
    this.turns.get(leaf)?.animations.forEach((animation) => animation.cancel());
    this.turns.delete(leaf);
  }

  private settle(leaf: number): void {
    this.turns.delete(leaf);
    this.moving.update((moving) => moving.filter((l) => l !== leaf));
  }

  /**
   * Pauses the running animations on the pages: the art's moving layers and
   * CSS animations in page components. They stop on their current frame, so
   * nothing jumps when they resume.
   */
  private pausePages(): void {
    if (this.pausedPages.length) return;
    const book = this.bookElement().nativeElement;
    const inPage = (animation: Animation) => {
      const target = (animation.effect as KeyframeEffect | null)?.target;
      return !!target?.closest('.face') && !target.classList.contains('shade');
    };
    this.pausedPages = book
      .getAnimations({ subtree: true })
      .filter((animation) => inPage(animation) && animation.playState === 'running');
    this.pausedPages.forEach((animation) => animation.pause());
  }

  private resumePages(): void {
    this.pausedPages.forEach((animation) => animation.play());
    this.pausedPages = [];
  }

  private suspendTransitions(): void {
    this.instant.set(true);
    [...this.turns.keys()].forEach((leaf) => this.cancelTurn(leaf));
    this.moving.set([]);
    requestAnimationFrame(() => requestAnimationFrame(() => this.instant.set(false)));
  }
}
