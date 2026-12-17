import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { createSeedState, daysFromNow } from '../../data/seed';
import * as api from '../../services/api';
import { clearState } from '../../services/storage';
import { StudentDashboard } from './StudentDashboard';

describe('StudentDashboard', () => {
  beforeEach(() => {
    clearState();
    vi.restoreAllMocks();
  });

  it('shows skeleton while loading and renders progress, overdue styling, and two-step submission', async () => {
    const seed = createSeedState();
    seed.currentUserId = 'student-1';
    // Add an overdue pending assignment for student-1 so overdue styling is verified too
    seed.assignments.push({
      id: 'assign-overdue',
      title: 'Overdue Security Quiz',
      description: 'Complete the web security checklist.',
      dueDate: daysFromNow(-3),
      driveLink: 'https://drive.google.com/drive/folders/security-quiz',
      createdBy: 'admin-1',
      assignedTo: ['student-1'],
      createdAt: daysFromNow(-8),
    });
    seed.submissions.push({
      id: 'sub-overdue-s1',
      assignmentId: 'assign-overdue',
      studentId: 'student-1',
      status: 'pending',
    });

    vi.spyOn(api, 'getInitialState').mockResolvedValue(seed);

    render(
      <AppProvider>
        <StudentDashboard />
      </AppProvider>,
    );

    expect(screen.getByLabelText('Loading dashboard')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('3 of 6 submitted')).toBeInTheDocument();
    });

    // Overdue card has rose left border and Overdue badge
    const overdueCard = screen.getByText('Overdue Security Quiz').closest('article');
    expect(overdueCard).toHaveClass('border-l-rose-500');

    // Drive link attributes
    const driveLinks = screen.getAllByRole('link', { name: /open drive link/i });
    expect(driveLinks[0]).toHaveAttribute('target', '_blank');
    expect(driveLinks[0]).toHaveAttribute('rel', 'noopener noreferrer');

    // Two-step submission for System Design Case Study (pending for student-1)
    const submitButtons = screen.getAllByRole('button', { name: 'Yes, I have submitted' });
    fireEvent.click(submitButtons[0]);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveTextContent(/Confirm submission\?/);

    fireEvent.click(screen.getByRole('button', { name: 'Confirm submission' }));

    await waitFor(() => {
      expect(screen.getByText('4 of 6 submitted')).toBeInTheDocument();
    });
    expect(screen.getAllByText(/Submitted on /i).length).toBeGreaterThanOrEqual(4);
  });

  it('shows filter empty state with Clear filters button and restores results', async () => {
    const seed = createSeedState();
    seed.currentUserId = 'student-1';
    vi.spyOn(api, 'getInitialState').mockResolvedValue(seed);

    render(
      <AppProvider>
        <StudentDashboard />
      </AppProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('3 of 5 submitted')).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText('Search assignments');
    fireEvent.change(searchInput, { target: { value: 'nonexistent-topic' } });

    expect(screen.getByText('No matching assignments')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(screen.getByText('System Design Case Study')).toBeInTheDocument();
  });

  it('shows empty state when student has zero assignments', async () => {
    const seed = createSeedState();
    seed.currentUserId = 'student-1';
    seed.assignments = [];
    seed.submissions = [];
    vi.spyOn(api, 'getInitialState').mockResolvedValue(seed);

    render(
      <AppProvider>
        <StudentDashboard />
      </AppProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('No assignments yet')).toBeInTheDocument();
    });
  });
});
