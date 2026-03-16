import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('HomeScreen', () => {
  it('renders all three mode buttons', () => {
    render(<App />);
    expect(screen.getByText('Script')).toBeInTheDocument();
    expect(screen.getByText('Draw')).toBeInTheDocument();
    expect(screen.getByText('Improvement Needed')).toBeInTheDocument();
  });

  it('navigates to Script mode', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Script'));
    expect(screen.getByText('Script Mode')).toBeInTheDocument();
  });

  it('navigates to Draw mode', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Draw'));
    expect(screen.getByText('Draw Mode')).toBeInTheDocument();
  });

  it('navigates to Improvement Needed mode', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Improvement Needed'));
    expect(screen.getByText(/no radicals to review/i)).toBeInTheDocument();
  });
});
