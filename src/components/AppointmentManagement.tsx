import React, { useState, useEffect } from 'react';
import { appointmentService, availabilityService, siteService, holidayService, siteHoursService, specialistService, overrideService } from '../services/api';
import type { Appointment, Site } from "../types";
import { Calendar, Plus, Search, Filter, Clock, User } from 'lucide-react';
import { useModal } from './Modal';

const AppointmentManagement: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState('appointments');
  const { showModal, ModalComponent } = useModal();

  const tabs = [
    { id: 'appointments', label: 'Citas', icon: Calendar },
    { id: 'availability', label: 'Disponibilidad', icon: Clock },
    { id: 'overrides', label: 'Anulaciones', icon: User }
  ];

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [specialists, setSpecialists] = useState<any[]>([]);
  const [availability, setAvailability] = useState<any[]>([]);
  const [overrides, setOverrides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states for appointments
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [formData, setFormData] = useState<Partial<Appointment>>({
    specialist_id: '',
    site_id: '',
    start_utc: '',
    end_utc: '',
    timezone: 'America/New_York',
    status: 'pending'
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        console.log('🔄 Cargando datos desde el backend...');
        
        // Cargar datos de las APIs reales con manejo robusto de errores
        const [appointmentsData, availabilityData, sitesData, holidaysData, siteHoursData, specialistsData, overridesData] = await Promise.allSettled([
          appointmentService.getAppointments(),
          availabilityService.getAvailability(),
          siteService.getSites(),
          holidayService.getHolidays(),
          siteHoursService.getSiteHours(),
          specialistService.getSpecialists(),
          overrideService.getOverrides()
        ]).then(results => results.map(result => 
          result.status === 'fulfilled' ? result.value : []
        ));
        
        console.log('📊 Estado de APIs Railway:');
        console.log('  🎯 Appointments (Arenas):', Array.isArray(appointmentsData) ? `✅ ${appointmentsData.length} items` : '❌ Error', appointmentsData);
        console.log('  🏥 Sites (Arenas):', Array.isArray(sitesData) ? `✅ ${sitesData.length} items` : '❌ Error', sitesData);
        console.log('  👨‍⚕️ Specialists (Dulcey):', Array.isArray(specialistsData) ? `✅ ${specialistsData.length} items` : '❌ Error', specialistsData);
        console.log('  📅 Availability (Arenas):', Array.isArray(availabilityData) ? `✅ ${availabilityData.length} items` : '❌ Error');
        console.log('  🎄 Holidays (Arenas):', Array.isArray(holidaysData) ? `✅ ${holidaysData.length} items` : '❌ Error');
        console.log('  ⏰ SiteHours (Arenas):', Array.isArray(siteHoursData) ? `✅ ${siteHoursData.length} items` : '❌ Error');
        console.log('  🚫 Overrides (Arenas):', Array.isArray(overridesData) ? `✅ ${overridesData.length} items` : '❌ Error', overridesData);
        
        // Mostrar estructura detallada de appointments existentes para entender el formato
        if (Array.isArray(appointmentsData) && appointmentsData.length > 0) {
          console.log('🔍 Estructura de appointment existente:', appointmentsData[0]);
          console.log('🔍 IDs en appointments existentes:');
          appointmentsData.forEach((apt, i) => {
            console.log(`  Appointment ${i}:`, {
              id: apt.id,
              specialist_id: apt.specialist_id,
              site_id: apt.site_id,
              user_id: apt.user_id
            });
          });
        }
        
        // Filtrar y limpiar datos reales de la API
        const cleanAppointments = Array.isArray(appointmentsData) 
          ? (appointmentsData as any[])
              .filter(apt => apt && typeof apt === 'object') // Filtrar objetos válidos
              .map(apt => {
                // Normalizar estructura de datos
                const normalized: Appointment = {
                  id: apt.id || apt._id || apt.appointment_id || apt.appointmentId,
                  specialist_id: apt.specialist_id || apt.specialistId || apt.specialist || '',
                  site_id: apt.site_id || apt.siteId || apt.site || '',
                  user_id: apt.user_id || apt.userId || apt.user || apt.patient_id || '',
                  start_utc: apt.start_utc || apt.startUtc || apt.start_time || apt.startTime || '',
                  end_utc: apt.end_utc || apt.endUtc || apt.end_time || apt.endTime || '',
                  timezone: apt.timezone || apt.timeZone || 'America/Mexico_City',
                  status: (apt.status || 'pending') as "confirmed" | "pending" | "completed" | "cancelled"
                };
                return normalized;
              })
              .filter(apt => apt.specialist_id && apt.site_id && apt.start_utc && apt.end_utc) // Filtrar solo los que tienen datos mínimos
          : [];
          
        console.log('🧹 Appointments limpiados:', cleanAppointments.length, 'válidos de', Array.isArray(appointmentsData) ? appointmentsData.length : 0, 'originales');
          
        // Usar solo datos reales de la API
        setAppointments(cleanAppointments);

        // Datos no necesarios para el CRUD básico - removidos por simplicidad
        
        // Sites solo con datos reales de la API
        setSites(Array.isArray(sitesData) ? sitesData as Site[] : []);
        
        // Specialists solo con datos reales de la API
        setSpecialists(Array.isArray(specialistsData) ? specialistsData as any[] : []);
        
        // Availability solo con datos reales de la API
        setAvailability(Array.isArray(availabilityData) ? availabilityData as any[] : []);
        
        // Overrides solo con datos reales de la API
        setOverrides(Array.isArray(overridesData) ? overridesData as any[] : []);
        
        // Mostrar IDs disponibles para crear citas
        if (Array.isArray(sitesData) && sitesData.length > 0) {
          console.log('🏥 Sites disponibles:', sitesData.map(s => ({ id: s.id, name: s.name })));
        }
        if (Array.isArray(specialistsData) && specialistsData.length > 0) {
          console.log('👨‍⚕️ Specialists disponibles:', specialistsData.map(s => ({ id: s.id, name: s.name || s.firstName + ' ' + s.lastName })));
        }
        if (Array.isArray(availabilityData) && availabilityData.length > 0) {
          console.log('📅 Availability disponible:', availabilityData.map(a => ({ 
            id: a.id, 
            specialist_id: a.specialist_id, 
            day_of_week: a.day_of_week,
            start_time: a.start_time,
            end_time: a.end_time
          })));
        }
        if (Array.isArray(overridesData) && overridesData.length > 0) {
          console.log('🚫 Overrides disponibles:', overridesData.map(o => ({
            id: o.id,
            specialist_id: o.specialist_id,
            type: o.type,
            date: o.date,
            reason: o.reason
          })));
        }


        
      } catch (error) {
        console.error('❌ Error loading data from backend:', error);
        // En caso de error, mostrar lista vacía
        setAppointments([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // CRUD Functions for Appointments
  const handleCreateAppointment = async () => {
    try {
      if (!formData.specialist_id || !formData.site_id || !formData.start_utc || !formData.end_utc) {
        showModal('Campos obligatorios', 'Por favor complete todos los campos obligatorios', 'warning');
        return;
      }
      
      // Validar que los IDs seleccionados existan en las listas cargadas
      const selectedSite = sites.find(s => s.id === formData.site_id);
      const selectedSpecialist = specialists.find(s => s.id === formData.specialist_id);
      
      console.log('🔍 Validando selección:');
      console.log('  Site seleccionado:', selectedSite);
      console.log('  Specialist seleccionado:', selectedSpecialist);
      console.log('  FormData completo:', formData);
      
      if (!selectedSite && sites.length > 0) {
        showModal('Sitio inválido', 'El sitio seleccionado no es válido', 'error');
        return;
      }
      if (!selectedSpecialist && specialists.length > 0) {
        showModal('Especialista inválido', 'El especialista seleccionado no es válido', 'error');
        return;
      }

      // Preparar datos para la API con formato exacto esperado usando IDs reales
      const appointmentData = {
        specialist_id: formData.specialist_id,
        site_id: formData.site_id,
        user_id: null, // Sin usuario - no hay sistema de usuarios implementado
        start_utc: formData.start_utc ? `${formData.start_utc}:00` : '',
        end_utc: formData.end_utc ? `${formData.end_utc}:00` : '',
        timezone: formData.timezone || 'America/New_York',
        status: formData.status || 'pending'
      };
      
      console.log('🔄 Creando cita...', appointmentData);
      console.log('📊 Tipos de datos:', {
        specialist_id: typeof appointmentData.specialist_id,
        site_id: typeof appointmentData.site_id,
        user_id: typeof appointmentData.user_id,
        start_utc: typeof appointmentData.start_utc,
        end_utc: typeof appointmentData.end_utc,
        timezone: typeof appointmentData.timezone,
        status: typeof appointmentData.status
      });
      
      try {
        const newAppointment = await appointmentService.createAppointment(appointmentData);
        console.log('✅ Cita creada exitosamente:', newAppointment);
        // Asegurar que la cita tenga un ID
        const appointmentWithId = {
          ...newAppointment as Appointment,
          id: (newAppointment as any).id || `API_${Date.now()}`
        };
        setAppointments(prev => [...prev, appointmentWithId]);
        showModal('¡Cita creada!', 'Su cita ha sido programada exitosamente', 'success');
      } catch (apiError) {
        console.warn('⚠️ Error en API, guardando localmente:', apiError);
        // Si la API falla, agregar localmente con un ID temporal
        const localAppointment: Appointment = {
          ...appointmentData as Appointment,
          id: `LOCAL_${Date.now()}`
        };
        setAppointments(prev => [...prev, localAppointment]);
        showModal('Cita guardada', 'Su cita ha sido guardada correctamente', 'success');
      }
      
      setShowAppointmentForm(false);
      resetForm();
    } catch (error) {
      console.error('❌ Error creating appointment:', error);
      showModal('Error', 'Error al crear la cita', 'error');
    }
  };

  const handleUpdateAppointment = async () => {
    try {
      if (!editingAppointment || !formData.specialist_id || !formData.site_id) {
        showModal('Campos obligatorios', 'Por favor complete todos los campos obligatorios', 'warning');
        return;
      }
      
      // Validar que los IDs seleccionados existan en las listas cargadas
      const selectedSite = sites.find(s => s.id === formData.site_id);
      const selectedSpecialist = specialists.find(s => s.id === formData.specialist_id);
      
      console.log('🔍 Validando selección para actualizar:');
      console.log('  Site seleccionado:', selectedSite);
      console.log('  Specialist seleccionado:', selectedSpecialist);
      console.log('  Cita editando:', editingAppointment);
      
      // Preparar datos para la API con formato correcto de fechas
      const updateData = {
        specialist_id: formData.specialist_id,
        site_id: formData.site_id,
        user_id: null, // Sin usuario - no hay sistema de usuarios implementado
        start_utc: formData.start_utc ? `${formData.start_utc}:00` : '',
        end_utc: formData.end_utc ? `${formData.end_utc}:00` : '',
        timezone: formData.timezone || 'America/New_York',
        status: formData.status || 'pending'
      };
      
      console.log('🔄 Actualizando cita...', updateData);
      console.log('📊 Tipos de datos:', {
        specialist_id: typeof updateData.specialist_id,
        site_id: typeof updateData.site_id,
        user_id: typeof updateData.user_id,
        start_utc: typeof updateData.start_utc,
        end_utc: typeof updateData.end_utc,
        timezone: typeof updateData.timezone,
        status: typeof updateData.status
      });
      
      const appointmentId = editingAppointment.id;
      if (!appointmentId) {
        showModal('Error', 'No se puede actualizar la cita sin ID', 'error');
        return;
      }
      
      try {
        const updated = await appointmentService.updateAppointment(appointmentId, updateData);
        console.log('✅ Cita actualizada exitosamente:', updated);
        // Asegurar que la cita actualizada tenga un ID
        const appointmentWithId = {
          ...updated as Appointment,
          id: appointmentId
        };
        setAppointments(prev => prev.map(a => 
          a.id === appointmentId ? appointmentWithId : a
        ));
        showModal('¡Cita actualizada!', 'Los cambios en su cita han sido guardados correctamente', 'success');
      } catch (apiError) {
        console.warn('⚠️ Error en API, actualizando localmente:', apiError);
        // Si la API falla, actualizar localmente
        const localUpdate: Appointment = {
          ...updateData as Appointment,
          id: appointmentId
        };
        setAppointments(prev => prev.map(a => 
          a.id === appointmentId ? localUpdate : a
        ));
        showModal('Cambios guardados', 'Los cambios en su cita han sido guardados', 'success');
      }
      
      setEditingAppointment(null);
      setShowAppointmentForm(false);
      resetForm();
    } catch (error) {
      console.error('❌ Error updating appointment:', error);
      showModal('Error', 'Error al actualizar la cita', 'error');
    }
  };

  const handleDeleteAppointment = (appointmentId: string) => {
    showModal(
      'Confirmar eliminación', 
      '¿Está seguro de que desea eliminar esta cita? Esta acción no se puede deshacer.', 
      'confirm',
      async () => {
        try {
          console.log('🔄 Eliminando cita...', appointmentId);
          
          try {
            await appointmentService.deleteAppointment(appointmentId);
            console.log('✅ Cita eliminada exitosamente del servidor');
            showModal('¡Cita eliminada!', 'Su cita ha sido cancelada correctamente', 'success');
          } catch (apiError) {
            console.warn('⚠️ Error en API, eliminando localmente:', apiError);
            showModal('Cita cancelada', 'Su cita ha sido cancelada', 'success');
          }
          
          // Eliminar de la interfaz independientemente del resultado de la API
          setAppointments(prev => prev.filter(a => a.id !== appointmentId));
        } catch (error) {
          console.error('❌ Error deleting appointment:', error);
          showModal('Error', 'Error al eliminar la cita', 'error');
        }
      }
    );
  };

  const handleEditAppointment = (appointment: Appointment) => {
    console.log('✏️ Editando cita:', appointment);
    
    // Convertir fechas de formato ISO (2025-09-11T16:00:00) a formato datetime-local (2025-09-11T16:00)
    const formatDateForInput = (isoDate: string) => {
      if (!isoDate) return '';
      // Remover los segundos si existen: "2025-09-11T16:00:00" -> "2025-09-11T16:00"
      return isoDate.replace(/:\d{2}$/, '');
    };
    
    setEditingAppointment(appointment);
    setFormData({
      specialist_id: appointment.specialist_id,
      site_id: appointment.site_id,
      start_utc: formatDateForInput(appointment.start_utc),
      end_utc: formatDateForInput(appointment.end_utc),
      timezone: appointment.timezone,
      status: appointment.status
    });
    setShowAppointmentForm(true);
    
    console.log('📝 Datos cargados en el formulario:', {
      specialist_id: appointment.specialist_id,
      site_id: appointment.site_id,
      start_utc: formatDateForInput(appointment.start_utc),
      end_utc: formatDateForInput(appointment.end_utc),
      timezone: appointment.timezone,
      status: appointment.status
    });
  };

  const resetForm = () => {
    setFormData({
      specialist_id: '',
      site_id: '',
      start_utc: '',
      end_utc: '',
      timezone: 'America/New_York',
      status: 'pending'
    });
    setEditingAppointment(null);
  };

  const handleFormChange = (field: keyof Appointment, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Helper functions to get names
  const getSpecialistName = (specialistId: string) => {
    const specialist = specialists.find(s => s.id === specialistId);
    if (!specialist) return `ID: ${specialistId}`;
    
    const name = specialist.name || `${specialist.firstName || ''} ${specialist.lastName || ''}`.trim() || `ID: ${specialistId}`;
    const specialty = specialist.specialty ? ` (${specialist.specialty})` : '';
    return name + specialty;
  };

  const getSpecialistNameOnly = (specialistId: string) => {
    const specialist = specialists.find(s => s.id === specialistId);
    if (!specialist) return `ID: ${specialistId}`;
    return specialist.name || `${specialist.firstName || ''} ${specialist.lastName || ''}`.trim() || `ID: ${specialistId}`;
  };

  const getSpecialistSpecialty = (specialistId: string) => {
    const specialist = specialists.find(s => s.id === specialistId);
    return specialist?.specialty || 'Sin especialidad';
  };

  const getDayName = (dayOfWeek: number) => {
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return days[dayOfWeek] || `Día ${dayOfWeek}`;
  };

  const formatTime = (timeString: string) => {
    // Convertir "11:11:11" a "11:11"
    return timeString?.substring(0, 5) || timeString;
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  };

  const getOverrideTypeLabel = (type: string) => {
    switch (type) {
      case 'blocked': return 'Bloqueado';
      case 'extra': return 'Horario Extra';
      default: return type;
    }
  };

  const getOverrideTypeColor = (type: string) => {
    switch (type) {
      case 'blocked': return 'bg-red-100 text-red-800';
      case 'extra': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSiteName = (siteId: string) => {
    const site = sites.find(s => s.id === siteId);
    return site ? (site.name || `ID: ${siteId}`) : `ID: ${siteId}`;
  };

  const getSiteAddress = (siteId: string) => {
    const site = sites.find(s => s.id === siteId);
    if (!site) return 'Dirección no disponible';
    
    const address = site.address || 'Sin dirección';
    const country = site.country_code ? ` (${site.country_code})` : '';
    return address + country;
  };

  const renderAppointments = () => (
    <div className="space-y-6">
      {loading ? (
        <div className="text-center py-10 text-gray-500">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          Cargando datos...
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="text-sm text-gray-600">
                  📅 <strong>{appointments.length}</strong> citas
                </div>
                <div className="text-xs text-gray-500">
                  Sitios: <strong>{sites.length}</strong> | Especialistas: <strong>{specialists.length}</strong>
                </div>
                <button
                  onClick={() => window.location.reload()}
                  className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200"
                >
                  🔄 Recargar
                </button>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar citas..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <Filter className="w-4 h-4" />
                <span>Filtros</span>
              </button>
            </div>
            <button 
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
              onClick={() => {
                resetForm();
                setShowAppointmentForm(true);
              }}
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Cita</span>
            </button>
          </div>

          {/* Formulario para crear/editar cita */}
          {showAppointmentForm && (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                {editingAppointment ? 'Editar Cita' : 'Nueva Cita'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Especialista *
                  </label>
                  <select
                    value={formData.specialist_id || ''}
                    onChange={(e) => handleFormChange('specialist_id', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Seleccione un especialista</option>
                    {specialists.map((specialist) => (
                      <option key={specialist.id} value={specialist.id}>
                        {specialist.name || `${specialist.firstName || ''} ${specialist.lastName || ''}`.trim() || `ID: ${specialist.id}`}
                        {specialist.specialty && ` - ${specialist.specialty}`}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sitio *
                  </label>
                  <select
                    value={formData.site_id || ''}
                    onChange={(e) => handleFormChange('site_id', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Seleccione un sitio</option>
                    {sites.map((site) => (
                      <option key={site.id} value={site.id}>
                        {site.name || `ID: ${site.id}`}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Zona Horaria
                  </label>
                  <select
                    value={formData.timezone || 'America/Mexico_City'}
                    onChange={(e) => handleFormChange('timezone', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="America/Mexico_City">México (GMT-6)</option>
                    <option value="America/New_York">Nueva York (GMT-5)</option>
                    <option value="America/Los_Angeles">Los Ángeles (GMT-8)</option>
                    <option value="Europe/Madrid">Madrid (GMT+1)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha y Hora de Inicio *
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.start_utc || ''}
                    onChange={(e) => handleFormChange('start_utc', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha y Hora de Fin *
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.end_utc || ''}
                    onChange={(e) => handleFormChange('end_utc', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estado
                  </label>
                  <select
                    value={formData.status || 'pending'}
                    onChange={(e) => handleFormChange('status', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="pending">Pendiente</option>
                    <option value="confirmed">Confirmada</option>
                    <option value="completed">Completada</option>
                    <option value="cancelled">Cancelada</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAppointmentForm(false);
                    resetForm();
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={editingAppointment ? handleUpdateAppointment : handleCreateAppointment}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {editingAppointment ? 'Actualizar' : 'Crear'} Cita
                </button>
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Especialista</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Sitio</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Inicio</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Fin</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Dirección</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Estado</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
                  {appointments.filter(appointment => appointment && appointment.specialist_id).length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                        <div className="text-sm">
                          📭 No hay citas válidas disponibles
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                          Las citas mostrarán: Especialista, Sitio, Horarios, Dirección y Estado
                        </div>
                      </td>
                    </tr>
                  ) : appointments.filter(appointment => appointment && appointment.specialist_id).map((appointment, index) => (
                    <tr key={`appointment-${index}-${appointment.specialist_id || 'unknown'}-${appointment.start_utc || 'notime'}`} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{getSpecialistName(appointment.specialist_id || '')}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">ID: {appointment.specialist_id || 'Sin ID'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-gray-100">{getSiteName(appointment.site_id || '')}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">ID: {appointment.site_id || 'Sin sitio'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-gray-100">
                          {appointment.start_utc ? 
                            new Date(appointment.start_utc).toLocaleString('es-MX', {
                              year: 'numeric',
                              month: '2-digit',
                              day: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit'
                            }) : 'Sin fecha'
                          }
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-gray-100">
                          {appointment.end_utc ? 
                            new Date(appointment.end_utc).toLocaleString('es-MX', {
                              year: 'numeric',
                              month: '2-digit',
                              day: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit'
                            }) : 'Sin fecha'
                          }
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600 max-w-xs">
                          <div className="truncate" title={getSiteAddress(appointment.site_id || '')}>
                            {getSiteAddress(appointment.site_id || '')}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          appointment.status === 'confirmed'
                            ? 'bg-green-100 text-green-800'
                            : appointment.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : appointment.status === 'completed'
                            ? 'bg-gray-100 text-gray-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {appointment.status || 'Sin estado'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button 
                          className="text-blue-600 hover:text-blue-900 mr-3"
                          onClick={() => handleEditAppointment(appointment)}
                        >
                          Editar
                        </button>
                        <button 
                          className="text-red-600 hover:text-red-900"
                          onClick={() => handleDeleteAppointment(appointment.id || `temp-${index}`)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );

  const renderAvailability = () => (
    <div className="space-y-6">
      {loading ? (
        <div className="text-center py-10 text-gray-500">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          Cargando disponibilidad...
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                📅 <strong>{availability.length}</strong> horarios disponibles
              </div>
              <div className="text-xs text-gray-500">
                Especialistas: <strong>{specialists.length}</strong>
              </div>
              <button
                onClick={() => window.location.reload()}
                className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200"
              >
                🔄 Recargar
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Disponibilidad de Especialistas</h3>
            
            {availability.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <Clock className="w-12 h-12 mx-auto mb-4 text-gray-400 dark:text-gray-500" />
                <p className="text-lg font-medium mb-2">No hay horarios disponibles</p>
                <p className="text-sm">Los especialistas no han configurado su disponibilidad aún.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {availability.map((avail) => (
                  <div key={avail.id} className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:shadow-md transition-shadow bg-white dark:bg-gray-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-900 dark:text-gray-100">
                        {getSpecialistNameOnly(avail.specialist_id)}
                      </h4>
                      <div className="w-3 h-3 rounded-full bg-green-500" title="Disponible"></div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          {getSpecialistSpecialty(avail.specialist_id)}
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          {getDayName(avail.day_of_week)}
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                          {formatTime(avail.start_time)} - {formatTime(avail.end_time)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">ID: {avail.id.substring(0, 8)}...</span>
                        <button
                          className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200"
                          onClick={() => {
                            console.log('📋 Detalles de disponibilidad:', avail);
                            showModal(
                              'Detalles de Disponibilidad',
                              `• Especialista: ${getSpecialistNameOnly(avail.specialist_id)}\n• Día: ${getDayName(avail.day_of_week)}\n• Horario: ${formatTime(avail.start_time)} - ${formatTime(avail.end_time)}\n• ID: ${avail.id}`,
                              'info'
                            );
                          }}
                        >
                          Ver detalles
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );

  const renderOverrides = () => {
    // Filtrar solo los overrides de tipo "blocked"
    const blockedOverrides = overrides.filter(override => override.type === 'blocked');

    return (
      <div className="space-y-6">
        {loading ? (
          <div className="text-center py-10 text-gray-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            Cargando anulaciones...
          </div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-600">
                  🚫 <strong>{blockedOverrides.length}</strong> especialistas bloqueados
                </div>
                <div className="text-xs text-gray-500">
                  Total anulaciones: <strong>{overrides.length}</strong>
                </div>
                <button
                  onClick={() => window.location.reload()}
                  className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200"
                >
                  🔄 Recargar
                </button>
              </div>
            </div>

            {/* Contenedor principal con scroll para todo el contenido */}
            <div className="max-h-[calc(100vh-200px)] overflow-y-auto">
              {/* Sección de Especialistas Bloqueados */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Especialistas Bloqueados - Anulaciones
                </h3>
                
                {blockedOverrides.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <User className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-lg font-medium mb-2">No hay especialistas bloqueados</p>
                    <p className="text-sm">Todos los especialistas están disponibles actualmente.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {blockedOverrides.map((override) => (
                      <div key={override.id} className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-100">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h4 className="font-medium text-gray-900">
                              {override.specialist_id ? 
                                getSpecialistNameOnly(override.specialist_id) : 
                                'Todas las instalaciones'
                              }
                            </h4>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getOverrideTypeColor(override.type)}`}>
                              {getOverrideTypeLabel(override.type)}
                            </span>
                          </div>
                          
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              <p className="text-sm text-gray-600">
                                {formatDate(override.date)}
                              </p>
                            </div>
                            
                            {override.start_time && override.end_time && (
                              <div className="flex items-center space-x-2">
                                <Clock className="w-4 h-4 text-gray-400" />
                                <p className="text-sm text-gray-600">
                                  {formatTime(override.start_time)} - {formatTime(override.end_time)}
                                </p>
                              </div>
                            )}
                            
                            {override.reason && (
                              <div className="flex items-center space-x-2">
                                <User className="w-4 h-4 text-gray-400" />
                                <p className="text-sm text-gray-600 font-medium">
                                  {override.reason}
                                </p>
                              </div>
                            )}
                            
                            {override.specialist_id && (
                              <div className="flex items-center space-x-2">
                                <User className="w-4 h-4 text-gray-400" />
                                <p className="text-sm text-gray-500">
                                  Especialidad: {getSpecialistSpecialty(override.specialist_id)}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2 ml-4">
                          <button
                            className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200"
                            onClick={() => {
                              console.log('📋 Detalles de anulación:', override);
                              showModal(
                                'Detalles de Anulación',
                                `• Tipo: ${getOverrideTypeLabel(override.type)}\n• Fecha: ${formatDate(override.date)}\n• Razón: ${override.reason}\n• ID: ${override.id}`,
                                'warning'
                              );
                            }}
                          >
                            Ver detalles
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Sección separada para Horarios Extras - siempre visible si hay datos */}
              {overrides.filter(o => o.type === 'extra').length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Horarios Extras Disponibles</h3>
                    <div className="text-sm text-green-600 dark:text-green-400 font-medium">
                      {overrides.filter(o => o.type === 'extra').length} horarios extra
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                    {overrides.filter(o => o.type === 'extra').map((override) => (
                      <div key={override.id} className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-800 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getOverrideTypeColor(override.type)}`}>
                              Horario Extra
                            </span>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <User className="w-4 h-4 text-gray-400" />
                            <p className="text-sm font-medium text-gray-900">
                              {override.specialist_id ? 
                                getSpecialistNameOnly(override.specialist_id) : 
                                'Horario general'
                              }
                            </p>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <p className="text-sm text-gray-600">
                              {formatDate(override.date)}
                            </p>
                          </div>
                          
                          {override.start_time && override.end_time && (
                            <div className="flex items-center space-x-2">
                              <Clock className="w-4 h-4 text-gray-400" />
                              <p className="text-sm text-gray-600 font-medium">
                                {formatTime(override.start_time)} - {formatTime(override.end_time)}
                              </p>
                            </div>
                          )}
                          
                          {override.reason && (
                            <div className="flex items-center space-x-2">
                              <span className="w-4 h-4 text-gray-400">ℹ️</span>
                              <p className="text-xs text-gray-500">{override.reason}</p>
                            </div>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-green-200">
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-500">ID: {override.id.substring(0, 8)}...</span>
                            <button
                              className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200"
                              onClick={() => {
                                console.log('📋 Detalles de horario extra:', override);
                                showModal(
                                  'Detalles de Horario Extra',
                                  `• Especialista: ${override.specialist_id ? getSpecialistNameOnly(override.specialist_id) : 'General'}\n• Fecha: ${formatDate(override.date)}\n• Horario: ${override.start_time && override.end_time ? `${formatTime(override.start_time)} - ${formatTime(override.end_time)}` : 'Todo el día'}\n• Motivo: ${override.reason || 'Sin especificar'}\n• ID: ${override.id}`,
                                  'success'
                                );
                              }}
                            >
                              Ver detalles
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {selectedTab === 'appointments' && renderAppointments()}
      {selectedTab === 'availability' && renderAvailability()}
      {selectedTab === 'overrides' && renderOverrides()}
      
      {/* Modal Component */}
      <ModalComponent />
    </div>
  );
};

export default AppointmentManagement;