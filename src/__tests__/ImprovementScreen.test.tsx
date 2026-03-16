import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('ImprovementScreen', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows empty state when no radicals marked', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Improvement Needed'));
    expect(screen.getByText(/No radicals to review/i)).toBeInTheDocument();
    expect(screen.getByText(/Double-tapping/)).toBeInTheDocument();
    expect(screen.getByText(/low score/i)).toBeInTheDocument();
  });

  it('can navigate back to home', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Improvement Needed'));
    await user.click(screen.getByText('← Back'));
    expect(screen.getByText('Kanji Radicals')).toBeInTheDocument();
  });

  it('persists improvement data in localStorage across remount', async () => {
    // Manually set localStorage with a marked radical
    localStorage.setItem(
      'kanjiApp_improvementNeeded',
      JSON.stringify({ version: 1, radicalIds: ['radical-001'] }),
    );

    const user = userEvent.setup();
    const { unmount } = render(<App />);

    // Check badge appears on home
    expect(screen.getByTestId('improvement-badge')).toHaveTextContent('1');

    // Navigate to improvement screen
    await user.click(screen.getByText('Improvement Needed'));
    expect(screen.getByText('一')).toBeInTheDocument();
    expect(screen.getByText('one')).toBeInTheDocument();

    // Unmount and remount — data should persist
    unmount();
    render(<App />);
    expect(screen.getByTestId('improvement-badge')).toHaveTextContent('1');
  });

  it('can remove a radical from improvement list', async () => {
    localStorage.setItem(
      'kanjiApp_improvementNeeded',
      JSON.stringify({ version: 1, radicalIds: ['radical-001', 'radical-002'] }),
    );

    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Improvement Needed'));

    // Should show 2 radicals
    expect(screen.getByText('2 radicals to review')).toBeInTheDocument();

    // Remove first one
    const removeButtons = screen.getAllByText('Remove');
    await user.click(removeButtons[0]!);

    // Should now show 1
    expect(screen.getByText('1 radical to review')).toBeInTheDocument();
  });

  it('can clear all radicals with confirmation', async () => {
    localStorage.setItem(
      'kanjiApp_improvementNeeded',
      JSON.stringify({ version: 1, radicalIds: ['radical-001', 'radical-002'] }),
    );

    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Improvement Needed'));

    // Click Clear All — first click shows confirmation
    await user.click(screen.getByText('Clear All'));
    expect(screen.getByText('Confirm Clear')).toBeInTheDocument();

    // Click confirmed clear
    await user.click(screen.getByText('Confirm Clear'));

    // Should show empty state
    expect(screen.getByText(/No radicals to review/i)).toBeInTheDocument();
  });
});
