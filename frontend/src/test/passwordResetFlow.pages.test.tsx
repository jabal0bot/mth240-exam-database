import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as api from '../lib/api';
import ForgotPasswordPage from '../pages/ForgotPasswordPage';
import ResetPasswordPage from '../pages/ResetPasswordPage';

describe('Password reset pages', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('submits forgot-password email and shows confirmation', async () => {
    const apiPostSpy = vi.spyOn(api, 'apiPost').mockResolvedValue({ success: true, message: 'ok' });

    render(
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText('name@institution.edu'), {
      target: { value: 'student@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send Reset Link' }));

    await waitFor(() => {
      expect(apiPostSpy).toHaveBeenCalledWith('/api/auth/forgot-password', {
        email: 'student@example.com',
      });
    });

    expect(
      screen.getByText('If an account exists for that email, we sent a password reset link.')
    ).toBeInTheDocument();
  });

  it('verifies token and submits new password', async () => {
    const apiPostSpy = vi.spyOn(api, 'apiPost').mockImplementation(async (path: string) => {
      if (path === '/api/auth/reset-password/verify') {
        return { valid: true };
      }
      if (path === '/api/auth/reset-password') {
        return { success: true, message: 'ok' };
      }
      throw new Error(`Unexpected endpoint: ${path}`);
    });

    render(
      <MemoryRouter initialEntries={['/reset-password?token=test-token']}>
        <ResetPasswordPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(apiPostSpy).toHaveBeenCalledWith('/api/auth/reset-password/verify', {
        token: 'test-token',
      });
    });

    fireEvent.change(screen.getByPlaceholderText('At least 8 characters'), {
      target: { value: 'Password1' },
    });
    fireEvent.change(screen.getByPlaceholderText('Re-enter new password'), {
      target: { value: 'Password1' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reset Password' }));

    await waitFor(() => {
      expect(apiPostSpy).toHaveBeenCalledWith('/api/auth/reset-password', {
        token: 'test-token',
        password: 'Password1',
      });
    });

    expect(
      screen.getByText('Password updated successfully. Please sign in with your new password.')
    ).toBeInTheDocument();
  });
});
