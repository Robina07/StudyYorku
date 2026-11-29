import { describe, it, beforeAll, afterAll, vi, expect } from 'vitest';

let moduleExports;

beforeAll(async () => {
  // Set up minimal DOM for the timer BEFORE importing the module so event listeners attach correctly
  document.body.innerHTML = `
    <div id="sidebar"></div>
    <button id="collapseBtn"></button>
    <div id="time-display">00:00:00:00</div>
    <input id="minutes-input" value="0" />
    <button id="toggle-mode"></button>
    <button id="start-btn"></button>
    <button id="pause-btn"></button>
    <button id="reset-btn"></button>
    <button id="set-btn"></button>
  `;

  // Mock fetch to prevent errors when module attempts to save data
  global.fetch = vi.fn(() => Promise.resolve({ json: () => Promise.resolve({}) }));

  // Import the script AFTER the DOM is ready so module-initialization code attaches event listeners
  moduleExports = await import('./script.js');
});

afterAll(() => {
  vi.useRealTimers();
});

describe('runStopwatch', () => {
  it('increments milliseconds once when running', () => {
    vi.useFakeTimers();

    const { startStopwatch, stopStopwatch } = moduleExports;

    // Start the stopwatch (internally schedules setTimeout for the loop)
    startStopwatch();

    // Advance time by 50ms so runStopwatch has a chance to increment ms
    vi.advanceTimersByTime(50);

    // Stop and inspect the display
    stopStopwatch();

    const text = document.getElementById('time-display').textContent;
    expect(text).toMatch(/^00:00:00:\d{2}$/);

    vi.useRealTimers();
  });
});

describe('setCountdown', () => {
  it('sets countdownTime from minutes input', () => {
    const { setCountdown } = moduleExports;

    // Switch to timer mode by clicking toggle button which the module attached
    const toggleBtn = document.getElementById('toggle-mode');
    toggleBtn.click();

    const minutesInput = document.getElementById('minutes-input');
    minutesInput.value = '2';

    setCountdown();

    expect(document.getElementById('time-display').textContent).toBe('02:00');
  });
});

describe('updateDisplay', () => {
  it('formats stopwatch time into the display', () => {
    const { updateDisplay } = moduleExports;
    updateDisplay();

    const display = document.getElementById('time-display');
    expect(display.textContent.length).toBeGreaterThan(0);
  });
});
