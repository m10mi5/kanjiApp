import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('ScriptScreen', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows deck chooser when entering Script mode', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Script'));
    expect(screen.getByText('Choose a Deck')).toBeInTheDocument();
    expect(screen.getByText('Radicals')).toBeInTheDocument();
  });

  it('shows cards after selecting a deck', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Script'));
    await user.click(screen.getByText('Radicals'));
    expect(screen.getByText('Card 1 of 50')).toBeInTheDocument();
    expect(screen.getByText('一')).toBeInTheDocument();
    expect(screen.getByText('one')).toBeInTheDocument();
  });

  it('can navigate back to home from deck chooser', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Script'));
    await user.click(screen.getByText('← Back'));
    // Should be back at home
    expect(screen.getByText('Kanji Radicals')).toBeInTheDocument();
  });

  it('shows shuffle, restart, and start controls', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Script'));
    await user.click(screen.getByText('Radicals'));
    expect(screen.getByText('↺ Restart')).toBeInTheDocument();
    expect(screen.getByText('🔀 Shuffle')).toBeInTheDocument();
    expect(screen.getByText('⏮ Start')).toBeInTheDocument();
  });
});
