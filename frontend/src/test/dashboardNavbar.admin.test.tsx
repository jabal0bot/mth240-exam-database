import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DashboardNavbar from '../components/DashboardNavbar';

describe('DashboardNavbar admin visibility', () => {
  it('shows admin link for admin users', () => {
    render(
      <MemoryRouter>
        <DashboardNavbar isAdmin userEmail="admin@example.com" />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Admin' })).toBeTruthy();
  });

  it('hides admin link for non-admin users', () => {
    render(
      <MemoryRouter>
        <DashboardNavbar isAdmin={false} userEmail="student@example.com" />
      </MemoryRouter>
    );

    expect(screen.queryByRole('link', { name: 'Admin' })).toBeNull();
  });
});
