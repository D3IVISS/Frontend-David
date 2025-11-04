export const STATUS_COLORS = {
  // Appointment statuses
  confirmed: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800',
  
  // General statuses
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800',
  maintenance: 'bg-yellow-100 text-yellow-800',
  draft: 'bg-blue-100 text-blue-800',
  archived: 'bg-gray-100 text-gray-800',
  
  // Payment statuses
  paid: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  refunded: 'bg-purple-100 text-purple-800',
  
  // Resource statuses
  available: 'bg-green-100 text-green-800',
  occupied: 'bg-red-100 text-red-800',
  
  // Service statuses
  online: 'bg-green-100 text-green-800',
  offline: 'bg-red-100 text-red-800'
} as const;

export const STATUS_LABELS = {
  // Appointment statuses
  confirmed: 'Confirmada',
  pending: 'Pendiente',
  completed: 'Completada',
  cancelled: 'Cancelada',
  
  // General statuses
  active: 'Activo',
  inactive: 'Inactivo',
  maintenance: 'Mantenimiento',
  draft: 'Borrador',
  archived: 'Archivada',
  
  // Payment statuses
  paid: 'Pagada',
  failed: 'Fallida',
  refunded: 'Reembolsada',
  
  // Resource statuses
  available: 'Disponible',
  occupied: 'Ocupado',
  
  // Service statuses
  online: 'En línea',
  offline: 'Desconectado'
} as const;

export const APPOINTMENT_TYPES = [
  'consultation',
  'surgery',
  'followup',
  'emergency'
] as const;

export const SPECIALIST_SPECIALTIES = [
  'cardiology',
  'neurology',
  'pediatrics',
  'dermatology',
  'orthopedics',
  'psychiatry',
  'radiology',
  'surgery'
] as const;

export const RESOURCE_TYPES = [
  'room',
  'equipment',
  'vehicle'
] as const;

export const PAYMENT_METHODS = [
  'card',
  'cash',
  'transfer'
] as const;

export const DAYS_OF_WEEK = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado'
] as const;

export const TIME_ZONES = [
  'America/Santiago',
  'America/Argentina/Buenos_Aires',
  'America/Lima',
  'America/Bogota'
] as const;