import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('DrawScreen', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders draw mode with reading and meaning (no kanji above card)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Draw'));
    expect(screen.getByText('Draw Mode')).toBeInTheDocument();
    expect(screen.getByText('ichi')).toBeInTheDocument();
    expect(screen.getByText('one')).toBeInTheDocument();
    expect(screen.getByText('1/50')).toBeInTheDocument();
  });

  it('renders canvas', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Draw'));
    expect(screen.getByTestId('drawing-canvas')).toBeInTheDocument();
  });

  it('has clear, undo, and check buttons', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Draw'));
    expect(screen.getByText('Clear')).toBeInTheDocument();
    expect(screen.getByText('Undo')).toBeInTheDocument();
    expect(screen.getByText('Check')).toBeInTheDocument();
  });

  it('clear, undo, check buttons are disabled when no strokes', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Draw'));
    expect(screen.getByText('Clear')).toBeDisabled();
    expect(screen.getByText('Undo')).toBeDisabled();
    expect(screen.getByText('Check')).toBeDisabled();
  });

  it('can navigate back to home', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Draw'));
    await user.click(screen.getByText('← Back'));
    expect(screen.getByText('Kanji Radicals')).toBeInTheDocument();
  });

  it('has a hint slider toggle', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Draw'));
    const toggle = screen.getByLabelText('Toggle hint');
    expect(toggle).toBeInTheDocument();
    const checkbox = toggle.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(checkbox.checked).toBe(true);
    await user.click(toggle);
    expect(checkbox.checked).toBe(false);
    await user.click(toggle);
    expect(checkbox.checked).toBe(true);
  });
});
