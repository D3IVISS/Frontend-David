// Type definitions for the microservices data models

export interface Appointment {
  id?: string;
  specialist_id: string;
  site_id: string;
  user_id: string | null;
  start_utc: string; // ISO 8601 format
  end_utc: string;   // ISO 8601 format
  timezone: string;
  status: "confirmed" | "pending" | "completed" | "cancelled";
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  active: boolean;
}

export interface Specialist {
  id: string;
  name: string;
  specialty: string;
  email: string;
  phone: string;
  site: string;
  status: "active" | "inactive";
  schedule: string;
  userId?: string;
  user?: User;
}

export interface SpecialistAvailability {
  id: string;
  specialist_id: string; // Consistente con Appointment
  day_of_week: number; // 0 = Sunday, 1 = Monday, etc.
  start_time: string; // HH:mm:ss
  end_time: string;   // HH:mm:ss
}

export interface TimeSlot {
  start: string;
  end: string;
  isBooked: boolean;
}

export interface AvailabilityOverride {
  id: string;
  specialist_id: string; // Consistente con Appointment
  date: string;
  start_time: string; // HH:mm:ss
  end_time: string;   // HH:mm:ss
  type: "extra" | "blocked";
  reason?: string;
}

export interface Resource {
  id: string;
  name: string;
  type: "room" | "equipment" | "vehicle";
  status: "active" | "inactive";
  siteId: string;
  description?: string;
}

export interface SpecialistPolicy {
  id: string;
  name: string;
  description: string;
  rules: PolicyRule[];
  status: "active" | "draft" | "archived";
  applicableSpecialists: string[];
}

export interface PolicyRule {
  id: string;
  condition: string;
  action: string;
  priority: number;
}

export interface Site {
  id: string;
  name: string;
  country_code: string;
  timezone: string;
  address: string;
  active: boolean;
  status?: "active" | "maintenance" | "closed"; // Para compatibilidad con la UI
}

export interface SiteHours {
  id: string;
  site_id: string; // Consistente con Appointment
  day_of_week: number; // 0 = Sunday, 1 = Monday, etc. (corregido typo)
  start_time: string;
  end_time: string;
}

export interface Holiday {
  id: string;
  name: string;
  date: string;
  country_code: string;
}

export interface Payment {
  id: string;
  appointmentId: string;
  amount: number;
  currency: string;
  method: "card" | "cash" | "transfer";
  status: "pending" | "completed" | "failed" | "refunded";
  transactionId?: string;
  createdAt: string;
  created_at?: string; // Para compatibilidad con backend snake_case
  completedAt?: string;
}

export interface Transaction {
  id: string;
  paymentId: string;
  patient: string;
  amount: string;
  currency: string;
  status: string;
  date: string;
  specialist?: string;
  site?: string;
}

export interface PaymentReport {
  period: string;
  totalAmount: number;
  transactionCount: number;
  paymentMethods: {
    method: string;
    amount: number;
    percentage: number;
  }[];
  dailyBreakdown: {
    date: string;
    amount: number;
    transactions: number;
  }[];
}

export interface DashboardStats {
  todayAppointments: number;
  activeSpecialists: number;
  dailyRevenue: number;
  averageAppointmentTime: number;
  servicesStatus: {
    arenas: "online" | "offline" | "maintenance";
    cuervo: "online" | "offline" | "maintenance";
    dulcey: "online" | "offline" | "maintenance";
  };
}
