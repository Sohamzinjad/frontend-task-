import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { createSeedState } from '../../data/seed';
import * as api from '../../services/api';
import { clearState } from '../../services/storage';
import { AdminDashboard } from './AdminDashboard';

describe('AdminDashboard', () => {
  beforeEach(() => {
    clearState();
    vi.restoreAllMocks();
  });

  it('shows only the logged-in admin assignments, expands submissions, and supports create/edit/delete', async () => {
    const seed = createSeedState();
    seed.currentUserId = 'admin-1';
    vi.spyOn(api, 'getInitialState').mockResolvedValue(seed);

    render(
      <AppProvider>
        <AdminDashboard />
      </AppProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('Instructor Dashboard')).toBeInTheDocument();
    });

    // Admin 1 created 3 assignments; Admin 2's assignments should not appear
    expect(screen.getByText('React State & Hooks Lab')).toBeInTheDocument();
    expect(screen.getByText('System Design Case Study')).toBeInTheDocument();
    expect(screen.getByText('Accessibility Audit Report')).toBeInTheDocument();
    expect(screen.queryByText('REST API Integration Exercise')).not.toBeInTheDocument();

    // Completion bar label
    expect(screen.getByText('3 of 5, 60%')).toBeInTheDocument();

    // Expand submissions on System Design Case Study (assigned to student-1, 2, 3)
    const systemCard = screen.getByText('System Design Case Study').closest('article')!;
    fireEvent.click(within(systemCard).getByRole('button', { name: 'Submissions' }));
    expect(within(systemCard).getAllByText('Aarav Sharma').length).toBeGreaterThan(0);
    expect(within(systemCard).getAllByText('Diya Patel').length).toBeGreaterThan(0);

    // Create a new assignment via modal with validation and StudentPicker
    fireEvent.click(screen.getByRole('button', { name: 'New assignment' }));
    const createModal = screen.getByRole('dialog');
    const submitBtn = within(createModal).getByRole('button', {
      name: 'Create assignment',
    });
    expect(submitBtn).toBeDisabled();

    fireEvent.change(within(createModal).getByLabelText(/Title/i), {
      target: { value: 'Capstone Architecture' },
    });
    fireEvent.change(within(createModal).getByLabelText(/Due date/i), {
      target: { value: '2026-12-25' },
    });

    const driveInput = within(createModal).getByLabelText(/Drive link/i);
    fireEvent.change(driveInput, { target: { value: 'not-a-url' } });
    fireEvent.blur(driveInput);
    expect(
      within(createModal).getByText('Enter a valid http:// or https:// URL.'),
    ).toBeInTheDocument();
    expect(submitBtn).toBeDisabled();

    fireEvent.change(driveInput, {
      target: { value: 'https://drive.google.com/drive/folders/capstone' },
    });

    // Switch audience to Selected students -> StudentPicker appears
    fireEvent.click(within(createModal).getByLabelText('Selected students'));
    expect(submitBtn).toBeDisabled();

    fireEvent.click(within(createModal).getByRole('button', { name: 'Select all' }));
    expect(submitBtn).toBeEnabled();

    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText('Capstone Architecture')).toBeInTheDocument();
    });

    // Edit System Design Case Study audience (keep student-2 submitted, swap student-1,3 for student-4)
    const updatedSystemCard = screen
      .getByText('System Design Case Study')
      .closest('article')!;
    fireEvent.click(within(updatedSystemCard).getByRole('button', { name: 'Edit' }));

    const editModal = screen.getByRole('dialog');
    fireEvent.click(within(editModal).getByLabelText(/Aarav Sharma/i));
    fireEvent.click(within(editModal).getByLabelText(/Rohan Verma/i));
    fireEvent.click(within(editModal).getByLabelText(/Ananya Nair/i));
    fireEvent.click(within(editModal).getByRole('button', { name: 'Save changes' }));

    await waitFor(() => {
      const cardAfterEdit = screen
        .getByText('System Design Case Study')
        .closest('article')!;
      expect(within(cardAfterEdit).getByText('2 students')).toBeInTheDocument();
      // student-2 remained submitted (1 of 2, 50%)
      expect(within(cardAfterEdit).getByText('1 of 2, 50%')).toBeInTheDocument();
    });

    // Delete Capstone Architecture
    const capstoneCard = screen.getByText('Capstone Architecture').closest('article')!;
    fireEvent.click(within(capstoneCard).getByRole('button', { name: 'Delete' }));

    const deleteDialog = screen.getByRole('dialog');
    expect(deleteDialog).toHaveTextContent(/This also removes all student submissions/i);
    fireEvent.click(within(deleteDialog).getByRole('button', { name: 'Delete' }));

    await waitFor(() => {
      expect(screen.queryByText('Capstone Architecture')).not.toBeInTheDocument();
    });
  });
});
