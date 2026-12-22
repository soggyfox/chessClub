import { render, screen } from '@testing-library/react';
import App from './App';

test('links homepage navigation to its club sections', () => {
  render(<App />);

  expect(screen.getByRole('heading', { level: 1, name: 'Malahide Chess Club' })).toBeInTheDocument();
  for (const name of ['Visit', 'Events', 'Results', 'Puzzle']) {
    const target = screen.getByRole('link', { name }).hash.slice(1);
    expect(document.getElementById(target)).toBeInTheDocument();
  }
});

test('provides official event information, past results and the daily puzzle', () => {
  render(<App />);

  expect(screen.getByRole('link', { name: /official event listing/i }))
    .toHaveAttribute('href', 'https://www.icu.ie/events/2316');
  expect(screen.getAllByRole('link', { name: /final standings/i })).toHaveLength(2);
  expect(screen.getByTitle('Lichess daily chess puzzle'))
    .toHaveAttribute('src', expect.stringMatching(/^https:\/\/lichess\.org\/training\/frame\?/));
  expect(screen.getByRole('link', { name: /solve today/i }))
    .toHaveAttribute('href', 'https://lichess.org/training/daily');
});
