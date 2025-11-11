import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AppointmentManagement from './AppointmentManagement';

// Mock de servicios y hooks si es necesario
jest.mock('../services/api', () => ({
  appointmentService: { getAppointments: jest.fn().mockResolvedValue([]) },
  availabilityService: { getAvailability: jest.fn().mockResolvedValue([]) },
  siteService: { getSites: jest.fn().mockResolvedValue([]) },
  holidayService: { getHolidays: jest.fn().mockResolvedValue([]) },
  siteHoursService: { getSiteHours: jest.fn().mockResolvedValue([]) },
  specialistService: { getSpecialists: jest.fn().mockResolvedValue([]) },
  overrideService: { getOverrides: jest.fn().mockResolvedValue([]) },
}));

jest.mock('./Modal', () => ({
  useModal: () => ({
    showModal: jest.fn(),
    ModalComponent: () => <div data-testid="modal-component" />,
  }),
}));

test('muestra el formulario al hacer clic en "Nueva Cita"', async () => {
  render(<AppointmentManagement />);
  
  const nuevaCitaBtn = await screen.findByRole('button', { name: /nueva cita/i });
  await userEvent.click(nuevaCitaBtn);

  // Buscar específicamente el encabezado h3 que dice "Nueva Cita" (que aparece en el modal)
  const heading = await screen.findByRole('heading', { name: /nueva cita/i });
  expect(heading).toBeInTheDocument();
});