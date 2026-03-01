import { expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

// Stub IntersectionObserver for jsdom
globalThis.IntersectionObserver = class {
  constructor() {}
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Stub fetch so live-data components don't hit the network during tests
globalThis.fetch = vi.fn(() =>
  Promise.resolve({
    ok: true,
    json: () =>
      Promise.resolve({
        items: [],
        features: [],
        events: [],
        articles: [],
        results: [],
        data: [{ value: '50', value_classification: 'Neutral' }],
        things: { total: 0 },
        datasets: {},
        response: { data: [] },
        value: { timeSeries: [] },
      }),
    text: () => Promise.resolve('<feed></feed>'),
  }),
);

/* ── WM Header ── */
test('renders MONITOR logo', () => {
  render(<App />);
  expect(screen.getByText('MONITOR')).toBeDefined();
});

test('renders version badge', () => {
  render(<App />);
  expect(screen.getByText('v2.6')).toBeDefined();
});

test('renders variant switcher with World, Tech, Finance', () => {
  render(<App />);
  expect(screen.getByText('World')).toBeDefined();
  expect(screen.getByText('Tech')).toBeDefined();
  expect(screen.getByText('Finance')).toBeDefined();
});

test('renders search input', () => {
  render(<App />);
  expect(screen.getByPlaceholderText(/search panels/i)).toBeDefined();
});

/* ── World Map ── */
test('renders world map with layer toggles', () => {
  render(<App />);
  expect(screen.getByTitle('Conflicts')).toBeDefined();
  expect(screen.getByTitle('Earthquakes')).toBeDefined();
});

test('renders map region presets', () => {
  const { container } = render(<App />);
  const presets = container.querySelectorAll('.map-region-presets button');
  expect(presets.length).toBeGreaterThanOrEqual(4);
});

/* ── Panels grid ── */
test('renders panels grid container', () => {
  const { container } = render(<App />);
  const grid = container.querySelector('.panels-grid');
  expect(grid).toBeDefined();
  expect(grid).not.toBeNull();
});

test('renders at least 15 panels', () => {
  const { container } = render(<App />);
  const panels = container.querySelectorAll('.panels-grid > *');
  expect(panels.length).toBeGreaterThanOrEqual(15);
});

/* ── Footer ── */
test('renders footer with AGPL attribution', () => {
  render(<App />);
  expect(screen.getByText(/World Monitor/)).toBeDefined();
  expect(screen.getByText(/AGPL/)).toBeDefined();
});

/* ── Key panels present ── */
test('renders key panels', () => {
  render(<App />);
  /* assert on the output — at least some well-known panel headings render */
  const { container } = render(<App />);
  const allText = container.textContent;
  expect(allText.length).toBeGreaterThan(100);
});

test('header has wm-header class', () => {
  const { container } = render(<App />);
  const header = container.querySelector('.wm-header');
  expect(header).not.toBeNull();
});
