import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SwUpdate } from '@angular/service-worker';
import { Subject } from 'rxjs';
import { UpdateOffer } from '../shelf/update-offer';
import { AppUpdate } from './app-update';

function setup(isEnabled = true) {
  const versionUpdates = new Subject<{ type: string }>();
  const unrecoverable = new Subject<{ type: string }>();
  const checkForUpdate = vi.fn(() => Promise.reject(new Error('offline')));
  const page = Object.assign(new EventTarget(), {
    visibilityState: 'visible',
    location: { reload: vi.fn() },
  });
  TestBed.configureTestingModule({
    providers: [
      { provide: SwUpdate, useValue: { isEnabled, versionUpdates, unrecoverable, checkForUpdate } },
    ],
  });
  const create = () => {
    TestBed.overrideProvider(DOCUMENT, { useValue: page });
    return TestBed.inject(AppUpdate);
  };
  return { versionUpdates, unrecoverable, checkForUpdate, page, create };
}

describe('AppUpdate', () => {
  it('offers an update once the new version is ready, not when it is only detected', () => {
    const { versionUpdates, create } = setup();
    const update = create();
    versionUpdates.next({ type: 'VERSION_DETECTED' });
    expect(update.available()).toBe(false);
    versionUpdates.next({ type: 'VERSION_READY' });
    expect(update.available()).toBe(true);
  });

  it('offers a reload when the running version is broken', () => {
    const { unrecoverable, create } = setup();
    const update = create();
    unrecoverable.next({ type: 'UNRECOVERABLE_STATE' });
    expect(update.available()).toBe(true);
  });

  it('offers the next version again after a postponed one', () => {
    const { versionUpdates, create } = setup();
    const update = create();
    versionUpdates.next({ type: 'VERSION_READY' });
    update.postpone();
    expect(update.available()).toBe(false);
    versionUpdates.next({ type: 'VERSION_READY' });
    expect(update.available()).toBe(true);
  });

  it('checks when the user comes back to the app, not when they leave', () => {
    const { checkForUpdate, page, create } = setup();
    create();
    page.visibilityState = 'hidden';
    page.dispatchEvent(new Event('visibilitychange'));
    expect(checkForUpdate).not.toHaveBeenCalled();
    page.visibilityState = 'visible';
    page.dispatchEvent(new Event('visibilitychange'));
    expect(checkForUpdate).toHaveBeenCalledTimes(1);
  });

  it('never checks without a service worker', () => {
    const { checkForUpdate, page, create } = setup(false);
    create();
    page.dispatchEvent(new Event('visibilitychange'));
    expect(checkForUpdate).not.toHaveBeenCalled();
  });

  it('reloads the page', () => {
    const { page, create } = setup();
    create().reload();
    expect(page.location.reload).toHaveBeenCalled();
  });
});

describe('UpdateOffer', () => {
  it('appears when an update is ready and goes away on "Later"', () => {
    const { versionUpdates } = setup();
    const fixture = TestBed.createComponent(UpdateOffer);
    const element: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    expect(element.querySelector('button')).toBeNull();

    versionUpdates.next({ type: 'VERSION_READY' });
    fixture.detectChanges();
    const buttons = [...element.querySelectorAll('button')];
    expect(buttons.map((button) => button.textContent?.trim())).toEqual(['Vernieuwen', 'Later']);

    buttons[1].click();
    fixture.detectChanges();
    expect(element.querySelector('button')).toBeNull();
  });
});
