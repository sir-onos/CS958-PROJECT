/** Stands in for sign-in until a provider is chosen. The tokens work only with the mock API and the Java API's local demo. */
export const PERSONAS = [
  { token: 'demo-amara', name: 'Amara Okafor', role: 'Patient', does: 'Book an appointment', home: '/patient' },
  { token: 'demo-joanna', name: 'Joanna Reeve', role: 'Receptionist', does: 'See the day, and move or cancel appointments', home: '/reception' },
  { token: 'demo-priya', name: 'Dr Priya Shah', role: 'GP', does: 'Open an appointment and write the note', home: '/clinician' },
  { token: 'demo-ben', name: 'Ben Carter', role: 'Another patient', does: 'Try to book a time that Amara has taken', home: '/patient' },
];
