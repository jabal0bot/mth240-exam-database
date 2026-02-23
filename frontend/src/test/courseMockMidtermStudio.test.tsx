import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import CourseMockMidtermStudio from '../pages/course/CourseMockMidtermStudio';

const workspaceSpy = vi.fn((props: Record<string, unknown>) => {
  return (
    <div data-testid="mock-workspace-props">
      {String(props.progressScopeId)}|{String(props.moduleLabel)}|{String(props.courseSlug)}
    </div>
  );
});

vi.mock('../pages/course/CourseReviewWorkspace', () => ({
  default: (props: Record<string, unknown>) => workspaceSpy(props),
}));

describe('CourseMockMidtermStudio', () => {
  it('loads the mock midterm studio workspace with scoped progress id', () => {
    render(
      <MemoryRouter initialEntries={['/course/mth240/mock-midterm-studio']}>
        <Routes>
          <Route path="/course/:slug/mock-midterm-studio" element={<CourseMockMidtermStudio />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByTestId('mock-workspace-props').textContent).toContain('mock-midterm-2026');
    expect(screen.getByTestId('mock-workspace-props').textContent).toContain('Mock Midterm Analysis');
    expect(workspaceSpy).toHaveBeenCalledTimes(1);
  });
});
