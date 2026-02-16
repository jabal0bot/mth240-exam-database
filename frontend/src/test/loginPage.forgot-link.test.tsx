import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    login: vi.fn(),
  }),
}));

vi.mock('../lib/api', () => ({
  apiPost: vi.fn(),
}));

describe('LoginPage forgot password link', () => {
  it('renders a clickable forgot password route', () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    const forgotLink = screen.getByRole('link', { name: 'Forgot password?' });
    expect(forgotLink).toHaveAttribute('href', '/forgot-password');
  });
});
