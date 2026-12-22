import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { toggleTheme } from './theme';

const root = document.documentElement;
const button = document.createElement('button');
const changed = vi.fn();

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.stubGlobal('CSS', { registerProperty: vi.fn() });
  document.body.append(button);
  window.addEventListener('amartya:toggle-theme', changed);
});

afterEach(() => {
  window.removeEventListener('amartya:toggle-theme', changed);
  button.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  Reflect.deleteProperty(document, 'startViewTransition');
  changed.mockClear();
});

it('applies the preference immediately without a transition for reduced motion', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  document.startViewTransition = vi.fn();
  toggleTheme(button);
  expect(changed).toHaveBeenCalledOnce();
  expect(document.startViewTransition).not.toHaveBeenCalled();
  expect(root).not.toHaveClass('theme-fade');
});

it('keeps the fallback active through repeated clicks, then restores normal styles', () => {
  vi.useFakeTimers();
  toggleTheme(button);
  vi.advanceTimersByTime(200);
  toggleTheme(button);
  vi.advanceTimersByTime(200);
  expect(changed).toHaveBeenCalledTimes(2);
  expect(root).toHaveClass('theme-fade');
  vi.runAllTimers();
  expect(root).not.toHaveClass('theme-fade');
});

it('centres the reveal on the current button and keeps a second switch independent', async () => {
  const reveal = vi.fn((update: () => void) => {
    const ready = Promise.resolve().then(update);
    let finish!: () => void;
    const finished = new Promise<void>((resolve) => { finish = resolve; });
    return { ready, finished, skipTransition: vi.fn(finish) };
  });
  Object.defineProperty(document, 'startViewTransition', { configurable: true, value: reveal });
  vi.spyOn(button, 'getBoundingClientRect').mockReturnValue(new DOMRect(200, 16, 44, 44));
  button.onclick = () => toggleTheme(button);

  button.click();
  const first = reveal.mock.results[0].value;
  await first.ready;
  expect(root.style.getPropertyValue('--theme-origin')).toBe('222px 38px');
  root.dispatchEvent(new MouseEvent('click', { clientX: 80, clientY: 25 }));
  expect(changed).toHaveBeenCalledOnce();

  // A browser can send the next click to the root while capturing the page.
  root.dispatchEvent(new MouseEvent('click', { clientX: 215, clientY: 25 }));
  const second = reveal.mock.results[1].value;
  await second.ready;
  expect(first.skipTransition).toHaveBeenCalledOnce();
  expect(changed).toHaveBeenCalledTimes(2);
  expect(button).toHaveFocus();
  expect(root).toHaveClass('theme-reveal');

  window.dispatchEvent(new Event('scroll'));
  await second.finished;
  expect(root).not.toHaveClass('theme-reveal');
  expect(root.style.getPropertyValue('--theme-origin')).toBe('');
});
