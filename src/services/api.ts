// API Configuration for microservices
const API_ENDPOINTS = {
  // Arenas Service (Python/FastAPI) - Appointments & Availability
  arenas: {
    base: "https://scheduling-service.up.railway.app",
    appointments: "/appointments/",
    availability: "/specialist-availability/",
    availabilityById: "/specialist-availability/{id}/",
    availabilityBySpecialist: "/specialist-availability/specialist/{specialist_id}/",
    overrides: "/availability-overrides/",
    holidays: "/holidays/",
    siteHours: "/site-hours/",
    sites: "/sites/",
  },

  // Cuervo Service (Python/FastAPI) - Payments
  cuervo: {
    base: "/api/cuervo/",
    transactions: "",
    payments: "",
  },

  // Dulcey Service (Java/Spring Boot) - Resources & Specialists
  dulcey: {
    base: "http://54.162.244.47:8080",
    resources: "/api/resources",
    specialists: "/api/specialists",
    policies: "/api/specialist-policies",
  },
};

// Generic API client
class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    };

    try {
      console.log(`🌐 API Request: ${options.method || 'GET'} ${url}`);
      if (options.body) {
        console.log('📦 Request Body:', JSON.parse(options.body as string));
      }
      
      const response = await fetch(url, config);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ API Error ${response.status}:`, errorText);
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      console.log(`✅ API Success:`, data);
      return data;
    } catch (error) {
      console.error(`API request failed for ${url}:`, error);
      throw error;
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "GET" });
  }

  async post<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "DELETE" });
  }
}

// Service clients
export const arenasApi = new ApiClient(API_ENDPOINTS.arenas.base);
export const cuervoApi = new ApiClient(API_ENDPOINTS.cuervo.base);
export const dulceyApi = new ApiClient(API_ENDPOINTS.dulcey.base);

// Service-specific API functions

import { Holiday, Payment, PaymentReport, Site, SiteHours, SpecialistAvailability, Transaction } from "../types";
export const paymentService = {
  getTransactions: (): Promise<Transaction[]> =>
    cuervoApi.get<Transaction[]>(API_ENDPOINTS.cuervo.transactions),
  getPayments: (): Promise<Payment[]> =>
    cuervoApi.get<Payment[]>(API_ENDPOINTS.cuervo.payments),
  processPayment: (data: any) =>
    cuervoApi.post(API_ENDPOINTS.cuervo.payments, data),
  getReports: (): Promise<PaymentReport> =>
    cuervoApi.get<PaymentReport>('/reports'),
};

export const resourceService = {
  getResources: () => dulceyApi.get(API_ENDPOINTS.dulcey.resources),
  createResource: (data: any) =>
    dulceyApi.post(API_ENDPOINTS.dulcey.resources, data),
  updateResource: (id: string, data: any) =>
    dulceyApi.put(`${API_ENDPOINTS.dulcey.resources}/${id}`, data),
  deleteResource: (id: string) =>
    dulceyApi.delete(`${API_ENDPOINTS.dulcey.resources}/${id}`),
};

export const specialistService = {
  getSpecialists: () => dulceyApi.get(API_ENDPOINTS.dulcey.specialists),
  createSpecialist: (data: any) =>
    dulceyApi.post(API_ENDPOINTS.dulcey.specialists, data),
  updateSpecialist: (id: string, data: any) =>
    dulceyApi.put(`${API_ENDPOINTS.dulcey.specialists}/${id}`, data),
  deleteSpecialist: (id: string) =>
    dulceyApi.delete(`${API_ENDPOINTS.dulcey.specialists}/${id}`),
};

export const policyService = {
  getPolicies: () => dulceyApi.get(API_ENDPOINTS.dulcey.policies),
  createPolicy: (data: any) =>
    dulceyApi.post(API_ENDPOINTS.dulcey.policies, data),
  updatePolicy: (id: string, data: any) =>
    dulceyApi.put(`${API_ENDPOINTS.dulcey.policies}/${id}`, data),
  deletePolicy: (id: string) =>
    dulceyApi.delete(`${API_ENDPOINTS.dulcey.policies}/${id}`),
};

export const configurationService = {
  getSites: () => arenasApi.get(API_ENDPOINTS.arenas.sites),
  getSiteHours: () => arenasApi.get(API_ENDPOINTS.arenas.siteHours),
  getHolidays: () => arenasApi.get(API_ENDPOINTS.arenas.holidays),
  createSite: (data: any) => arenasApi.post(API_ENDPOINTS.arenas.sites, data),
  createHoliday: (data: any) =>
    arenasApi.post(API_ENDPOINTS.arenas.holidays, data),
};

export const appointmentService = {
  getAppointments: () => arenasApi.get(API_ENDPOINTS.arenas.appointments),
  createAppointment: (data: any) =>
    arenasApi.post(API_ENDPOINTS.arenas.appointments, data),
  updateAppointment: (id: string, data: any) =>
    arenasApi.put(`/appointments/${id}`, data),
  deleteAppointment: (id: string) =>
    arenasApi.delete(`/appointments/${id}`),
};

export const availabilityService = {
  getAvailability: () =>
    arenasApi.get(API_ENDPOINTS.arenas.availability),
  getAvailabilityById: (id: string) =>
    arenasApi.get(
      API_ENDPOINTS.arenas.availabilityById.replace("{id}", id)
    ),
  getAvailabilityBySpecialist: (specialistId: string) =>
    arenasApi.get(
      API_ENDPOINTS.arenas.availabilityBySpecialist.replace(
        "{specialist_id}",
        specialistId
      )
    ),
  createAvailability: (data: any) =>
    arenasApi.post(API_ENDPOINTS.arenas.availability, data),
  updateAvailability: (id: string, data: any) =>
    arenasApi.put(
      `${API_ENDPOINTS.arenas.availability}/${id}`,
      data
    ),
  deleteAvailability: (id: string) =>
    arenasApi.delete(`${API_ENDPOINTS.arenas.availability}/${id}`),
};

export const overrideService = {
  getOverrides: () => arenasApi.get(API_ENDPOINTS.arenas.overrides),
  createOverride: (data: any) =>
    arenasApi.post(API_ENDPOINTS.arenas.overrides, data),
  updateOverride: (id: string, data: any) =>
    arenasApi.put(`${API_ENDPOINTS.arenas.overrides}/${id}`, data),
  deleteOverride: (id: string) =>
    arenasApi.delete(`${API_ENDPOINTS.arenas.overrides}/${id}`),
};

export const siteService = {
  getSites: (): Promise<Site[]> => arenasApi.get<Site[]>(API_ENDPOINTS.arenas.sites),
  createSite: (data: Omit<Site, 'id'>): Promise<Site> => arenasApi.post<Site>(API_ENDPOINTS.arenas.sites, data),
  updateSite: (id: string, data: Partial<Site>): Promise<Site> => arenasApi.put<Site>(`${API_ENDPOINTS.arenas.sites}${id}/`, data),
  deleteSite: (id: string): Promise<void> => arenasApi.delete<void>(`${API_ENDPOINTS.arenas.sites}${id}/`),
};

export const siteHoursService = {
  getSiteHours: (): Promise<SiteHours[]> => arenasApi.get<SiteHours[]>(API_ENDPOINTS.arenas.siteHours),
  createSiteHours: (data: Omit<SiteHours, 'id'>): Promise<SiteHours> => arenasApi.post<SiteHours>(API_ENDPOINTS.arenas.siteHours, data),
  updateSiteHours: (id: string, data: Partial<SiteHours>): Promise<SiteHours> => arenasApi.put<SiteHours>(`${API_ENDPOINTS.arenas.siteHours}${id}/`, data),
  deleteSiteHours: (id: string): Promise<void> => arenasApi.delete<void>(`${API_ENDPOINTS.arenas.siteHours}${id}/`),
};

export const holidayService = {
  getHolidays: (): Promise<Holiday[]> => arenasApi.get<Holiday[]>(API_ENDPOINTS.arenas.holidays),
  createHoliday: (data: Omit<Holiday, 'id'>): Promise<Holiday> => arenasApi.post<Holiday>(API_ENDPOINTS.arenas.holidays, data),
  updateHoliday: (id: string, data: Partial<Holiday>): Promise<Holiday> => arenasApi.put<Holiday>(`${API_ENDPOINTS.arenas.holidays}${id}/`, data),
  deleteHoliday: (id: string): Promise<void> => arenasApi.delete<void>(`${API_ENDPOINTS.arenas.holidays}${id}/`),
};

export const specialistAvailabilityService = {
  getSpecialistAvailability: (): Promise<SpecialistAvailability[]> => arenasApi.get<SpecialistAvailability[]>(API_ENDPOINTS.arenas.availability),
};  