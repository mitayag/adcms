import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import HomePage from '../app/page';
import { APP_NAME, CLINIC_TAGLINE } from '@adcms/shared';

describe('landing page', () => {
  it('renders the clinic identity and original logo with alternative text', () => {
    render(<HomePage />);

    expect(screen.getByRole('heading', { level: 1, name: APP_NAME })).toBeInTheDocument();
    expect(screen.getByText(CLINIC_TAGLINE)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Alejandrino Dental Clinic logo' })).toBeInTheDocument();
    expect(screen.getByText(/No patient data/i)).toBeInTheDocument();
  });

  it('shows the foundation stage and application version', () => {
    render(<HomePage />);
    expect(screen.getAllByText(/Stage 1B/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/v0\.1\.0/).length).toBeGreaterThan(0);
  });
});
