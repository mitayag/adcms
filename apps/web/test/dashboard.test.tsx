import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import DashboardPage from '../app/dashboard/page';

describe('dashboard design baseline preview', () => {
  it('renders the approved dashboard structure', () => {
    render(<DashboardPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByText(/Clinic operations overview and key statistics/i)).toBeInTheDocument();
    expect(screen.getAllByText(/UI Design Baseline v1.0/i).length).toBeGreaterThan(0);
    expect(screen.getAllByTestId('kpi-card')).toHaveLength(6);
    expect(screen.getByRole('heading', { name: "Today's Appointments" })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Quick Actions' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Pending Reservations \(3\)/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Weekly Appointments' })).toBeInTheDocument();
  });

  it('renders all appointment and reservation preview rows', () => {
    render(<DashboardPage />);
    expect(screen.getAllByText(/Angeles \(Main\)/).length).toBeGreaterThan(0);
    expect(screen.getByText('Juan D. Santos')).toBeInTheDocument();
    expect(screen.getByText('Maria L. Garcia')).toBeInTheDocument();
    expect(screen.getAllByText('For Confirmation')).toHaveLength(3);
  });

  it('labels the synthetic preview and unimplemented quick actions', () => {
    render(<DashboardPage />);
    expect(
      screen.getByText(/Illustrative synthetic data · Backend modules not implemented/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/actions are not operational in Stage 1B/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Register Patient/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Record Payment/i })).toBeInTheDocument();
  });
});
