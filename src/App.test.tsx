import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { createSeedState } from './data/seed';
import * as api from './services/api';
import { clearState, saveState } from './services/storage';

describe('App integration & accessibility', () => {
  beforeEach(() => {
    clearState();
    vi.restoreAllMocks();
    window.history.replaceState({}, '', '/');
  });

  it('handles ?error=1 and recovers when Retry is clicked', async () => {
    vi.spyOn(api, 'delay').mockResolvedValue(undefined);
    window.history.replaceState({}, '', '/?error=1');

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Unable to load dashboard')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    await waitFor(() => {
      expect(screen.getByText('Choose an account to continue')).toBeInTheDocument();
    });
    expect(window.location.search).toBe('');
  });

  it('resets demo data when Reset demo data is clicked', async () => {
    const customState = createSeedState();
    customState.currentUserId = 'student-1';
    customState.assignments = [];
    customState.submissions = [];
    saveState(customState);

    vi.spyOn(api, 'delay').mockResolvedValue(undefined);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('No assignments yet')).toBeInTheDocument();
    });

    const resetButtons = screen.getAllByRole('button', { name: 'Reset demo data' });
    fireEvent.click(resetButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Choose an account to continue')).toBeInTheDocument();
    });
    expect(localStorage.getItem('joineazy:v1')).not.toBeNull();
  });

  it('traps focus inside ConfirmDialog, restores focus on Escape, and announces submission via aria-live', async () => {
    const seed = createSeedState();
    seed.currentUserId = 'student-1';
    vi.spyOn(api, 'getInitialState').mockResolvedValue(seed);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('3 of 5 submitted')).toBeInTheDocument();
    });

    const submitButton = screen.getAllByRole('button', {
      name: 'Yes, I have submitted',
    })[0];
    submitButton.focus();
    fireEvent.click(submitButton);

    const dialog = screen.getByRole('dialog');
    const cancelBtn = screen.getByRole('button', { name: 'Cancel' });
    const confirmBtn = screen.getByRole('button', { name: 'Confirm submission' });

    // Confirm button receives initial focus; Tab wraps between confirm and cancel
    expect(document.activeElement).toBe(confirmBtn);
    fireEvent.keyDown(dialog, { key: 'Tab' });
    expect(document.activeElement).toBe(cancelBtn);
    fireEvent.keyDown(dialog, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(confirmBtn);

    // Escape closes and restores focus to trigger button
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(submitButton);

    // Re-open and confirm -> aria-live announces submission
    fireEvent.click(submitButton);
    fireEvent.click(screen.getByRole('button', { name: 'Confirm submission' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        'Assignment marked as submitted.',
      );
    });
  });
});
