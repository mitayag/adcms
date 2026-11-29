/**
 * SYNTHETIC UI DESIGN PREVIEW DATA.
 *
 * The approved dashboard mock-up is illustrative. These records are fictional and
 * exist only for visual-baseline screenshots. They are NOT operational backend data
 * and must not be presented as clinic records.
 */
export const SYNTHETIC_UI_PREVIEW = true;

export const previewBranch = { name: 'Angeles (Main)', code: 'ANG-MAIN' } as const;

export const previewUser = {
  name: 'Dr. Marlon I. Tayag',
  role: 'Clinic Administrator',
  initials: 'MT',
} as const;

export type KpiTone = 'teal' | 'orange' | 'blue' | 'green' | 'pink' | 'purple';

export const previewKpis = [
  {
    id: 'today-appointments',
    label: "Today's Appointments",
    value: '24',
    detail: '↑ +3 vs. yesterday',
    detailTone: 'success',
    tone: 'teal' as KpiTone,
    icon: 'calendar',
  },
  {
    id: 'pending-reservations',
    label: 'Pending Reservations',
    value: '8',
    detail: '↓ -2 vs. yesterday',
    detailTone: 'danger',
    tone: 'orange' as KpiTone,
    icon: 'calendar-clock',
  },
  {
    id: 'available-dentists',
    label: 'Available Dentists',
    value: '5',
    detail: 'of 6 total',
    detailTone: 'muted',
    tone: 'blue' as KpiTone,
    icon: 'users',
  },
  {
    id: 'today-collections',
    label: "Today's Collections",
    value: '₱18,500.00',
    detail: '↑ +12.4% vs. last week',
    detailTone: 'success',
    tone: 'green' as KpiTone,
    icon: 'wallet',
  },
  {
    id: 'outstanding-balances',
    label: 'Outstanding Balances',
    value: '₱32,400.00',
    detail: '',
    detailTone: 'muted',
    tone: 'pink' as KpiTone,
    icon: 'clipboard',
  },
  {
    id: 'pending-hmo',
    label: 'Pending HMO Claims',
    value: '12',
    detail: '',
    detailTone: 'muted',
    tone: 'purple' as KpiTone,
    icon: 'shield',
  },
] as const;

export type AppointmentStatus = 'checked-in' | 'in-progress' | 'confirmed' | 'scheduled';

export const previewAppointments = [
  {
    time: '8:00 AM',
    patientId: 'P-01437',
    patient: 'Juan D. Santos',
    branch: 'Angeles (Main)',
    dentist: 'Dr. A. Cruz',
    service: 'Consultation',
    status: 'Checked In' as const,
    tone: 'success' as const,
  },
  {
    time: '9:00 AM',
    patientId: 'P-01438',
    patient: 'Maria R. Reyes',
    branch: 'Angeles (Main)',
    dentist: 'Dr. M. Torres',
    service: 'Cleaning (Prophylaxis)',
    status: 'In Progress' as const,
    tone: 'warning' as const,
  },
  {
    time: '10:30 AM',
    patientId: 'P-01439',
    patient: 'Carlos L. Lim',
    branch: 'San Fernando',
    dentist: 'Dr. A. Cruz',
    service: 'Restoration (Filling)',
    status: 'Confirmed' as const,
    tone: 'info' as const,
  },
  {
    time: '1:00 PM',
    patientId: 'P-01440',
    patient: 'Aira P. Dela Cruz',
    branch: 'Angeles (Main)',
    dentist: 'Dr. R. Villanueva',
    service: 'Extraction',
    status: 'Scheduled' as const,
    tone: 'purple' as const,
  },
  {
    time: '2:00 PM',
    patientId: 'P-01441',
    patient: 'John B. Bautista',
    branch: 'Angeles (Main)',
    dentist: 'Dr. R. Villanueva',
    service: 'Orthodontic Consultation',
    status: 'Scheduled' as const,
    tone: 'purple' as const,
  },
] as const;

export const previewReservations = [
  {
    name: 'Maria L. Garcia',
    service: 'Cleaning (Prophylaxis)',
    time: 'Nov 29, 9:00 AM',
    status: 'For Confirmation',
    tone: 'warning' as const,
  },
  {
    name: 'Rafael S. Torres',
    service: 'Consultation',
    time: 'Nov 29, 10:30 AM',
    status: 'For Confirmation',
    tone: 'warning' as const,
  },
  {
    name: 'Eliza M. Cruz',
    service: 'Tooth Extraction',
    time: 'Nov 29, 1:00 PM',
    status: 'For Confirmation',
    tone: 'warning' as const,
  },
] as const;

export const previewWeeklyAppointments = [
  { day: 'Mon', date: '23', value: 18 },
  { day: 'Tue', date: '24', value: 24 },
  { day: 'Wed', date: '25', value: 22 },
  { day: 'Thu', date: '26', value: 35 },
  { day: 'Fri', date: '27', value: 28 },
  { day: 'Sat', date: '28', value: 14 },
  { day: 'Sun', date: '29', value: 6 },
] as const;
