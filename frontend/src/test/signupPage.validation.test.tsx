import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SignupPage from '../pages/SignupPage';
import * as api from '../lib/api';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

describe('SignupPage password validation', () => {
  it('blocks submit for weak passwords before API request', async () => {
    const apiPostSpy = vi.spyOn(api, 'apiPost').mockResolvedValue({ token: 'token' });

    render(
      <MemoryRouter>
        <SignupPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText('John Doe'), {
      target: { value: 'Student Name' },
    });
    fireEvent.change(screen.getByPlaceholderText('you@university.edu'), {
      target: { value: 'student@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('At least 8 characters'), {
      target: { value: 'password' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Create Free Account' }));

    expect(apiPostSpy).not.toHaveBeenCalled();
    expect(
      screen.getByText('Password must be at least 8 characters and include at least one letter and one number.')
    ).toBeInTheDocument();
  });
});
