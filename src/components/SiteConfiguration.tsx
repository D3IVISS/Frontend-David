import React, { useState, useEffect } from 'react';
import { Clock, MapPin, Calendar, Plus, Edit, Trash2 } from 'lucide-react';
import { Site, SiteHours, Holiday } from '../types';
import { siteService, siteHoursService, holidayService } from '../services/api';
import FormModal from './FormModal';
import { useModal } from './Modal';

const SiteConfiguration: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState('sites');
  const [loading, setLoading] = useState(false);
  
  // Estados para los datos reales
  const [sites, setSites] = useState<Site[]>([]);
  const [siteHours, setSiteHours] = useState<SiteHours[]>([]);
  const [holidays, setHolidays] = useState<Holiday[]>([]);

  // Estados para formularios
  const [showSiteForm, setShowSiteForm] = useState(false);
  const [showHourForm, setShowHourForm] = useState(false);
  const [showHolidayForm, setShowHolidayForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Site | SiteHours | Holiday | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  // Estados para los formularios
  const [siteForm, setSiteForm] = useState({
    name: '',
    country_code: '',
    timezone: '',
    address: '',
    active: true
  });

  const [hourForm, setHourForm] = useState({
    site_id: '',
    day_of_week: 1,
    start_time: '',
    end_time: ''
  });

  const [holidayForm, setHolidayForm] = useState({
    name: '',
    date: '',
    country_code: ''
  });

  const tabs = [
    { id: 'sites', label: 'Sitios', icon: MapPin },
    { id: 'hours', label: 'Horarios', icon: Clock },
    { id: 'holidays', label: 'Feriados', icon: Calendar }
  ];

  // Modal hook
  const { showModal, ModalComponent } = useModal();

  // Funciones para cargar datos
  const loadSites = async () => {
    try {
      setLoading(true);
      console.log('🏥 Cargando sitios...');
      const data = await siteService.getSites();
      setSites(data);
      console.log('✅ Sitios cargados:', data);
    } catch (error) {
      console.error('❌ Error cargando sitios:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSiteHours = async () => {
    try {
      setLoading(true);
      console.log('🕒 Cargando horarios de sitios...');
      const data = await siteHoursService.getSiteHours();
      setSiteHours(data);
      console.log('✅ Horarios cargados:', data);
    } catch (error) {
      console.error('❌ Error cargando horarios:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadHolidays = async () => {
    try {
      setLoading(true);
      console.log('📅 Cargando feriados...');
      const data = await holidayService.getHolidays();
      setHolidays(data);
      console.log('✅ Feriados cargados:', data);
    } catch (error) {
      console.error('❌ Error cargando feriados:', error);
    } finally {
      setLoading(false);
    }
  };

  // Cargar datos al montar el componente y al cambiar de tab
  useEffect(() => {
    switch (selectedTab) {
      case 'sites':
        loadSites();
        break;
      case 'hours':
        loadSiteHours();
        break;
      case 'holidays':
        loadHolidays();
        break;
    }
  }, [selectedTab]);

  // Función para obtener el nombre del sitio por ID
  const getSiteName = (siteId: string) => {
    const site = sites.find(s => s.id === siteId);
    return site ? site.name : `Sitio ${siteId}`;
  };

  // Función para formatear los días de la semana
  const getDayName = (dayOfWeek: number) => {
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return days[dayOfWeek] || `Día ${dayOfWeek}`;
  };

  // Función para formatear tiempo
  const formatTime = (timeString: string) => {
    try {
      // Asume formato HH:mm:ss y convierte a HH:mm
      const [hours, minutes] = timeString.split(':');
      return `${hours}:${minutes}`;
    } catch {
      return timeString;
    }
  };

  // Función para formatear fecha
  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('es-MX', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  // Funciones para resetear formularios
  const resetSiteForm = () => {
    setSiteForm({
      name: '',
      country_code: '',
      timezone: '',
      address: '',
      active: true
    });
    setEditingItem(null);
  };

  const resetHourForm = () => {
    setHourForm({
      site_id: '',
      day_of_week: 1,
      start_time: '',
      end_time: ''
    });
    setEditingItem(null);
  };

  const resetHolidayForm = () => {
    setHolidayForm({
      name: '',
      date: '',
      country_code: ''
    });
    setEditingItem(null);
  };

  // Funciones CRUD para Sitios
  const handleCreateSite = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const newSite = await siteService.createSite(siteForm);
      setSites(prev => [...prev, newSite]);
      setShowSiteForm(false);
      resetSiteForm();
      showModal('Éxito', 'Sitio creado correctamente', 'success');
    } catch (error) {
      console.error('Error creando sitio:', error);
      showModal('Error', 'No se pudo crear el sitio. Por favor, intenta nuevamente.', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditSite = (site: Site) => {
    setSiteForm({
      name: site.name,
      country_code: site.country_code,
      timezone: site.timezone,
      address: site.address,
      active: site.active
    });
    setEditingItem(site);
    setShowSiteForm(true);
  };

  const handleUpdateSite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    
    setFormLoading(true);
    try {
      const updatedSite = await siteService.updateSite(editingItem.id, siteForm);
      setSites(prev => prev.map(site => site.id === editingItem.id ? updatedSite : site));
      setShowSiteForm(false);
      resetSiteForm();
      showModal('Éxito', 'Sitio actualizado correctamente', 'success');
    } catch (error) {
      console.error('Error actualizando sitio:', error);
      showModal('Error', 'No se pudo actualizar el sitio. Por favor, intenta nuevamente.', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteSite = (siteId: string) => {
    showModal(
      'Confirmar eliminación',
      '¿Estás seguro de que deseas eliminar este sitio? Esta acción no se puede deshacer.',
      'confirm',
      async () => {
        try {
          await siteService.deleteSite(siteId);
          setSites(prev => prev.filter(site => site.id !== siteId));
          showModal('Éxito', 'Sitio eliminado correctamente', 'success');
        } catch (error) {
          console.error('Error eliminando sitio:', error);
          showModal('Error', 'No se pudo eliminar el sitio. Por favor, intenta nuevamente.', 'error');
        }
      },
      'Eliminar',
      'Cancelar'
    );
  };

  // Funciones CRUD para Horarios
  const handleCreateHour = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const newHour = await siteHoursService.createSiteHours(hourForm);
      setSiteHours(prev => [...prev, newHour]);
      setShowHourForm(false);
      resetHourForm();
      showModal('Éxito', 'Horario creado correctamente', 'success');
    } catch (error) {
      console.error('Error creando horario:', error);
      showModal('Error', 'No se pudo crear el horario. Por favor, intenta nuevamente.', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditHour = (hour: SiteHours) => {
    setHourForm({
      site_id: hour.site_id,
      day_of_week: hour.day_of_week,
      start_time: hour.start_time,
      end_time: hour.end_time
    });
    setEditingItem(hour);
    setShowHourForm(true);
  };

  const handleUpdateHour = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    
    setFormLoading(true);
    try {
      const updatedHour = await siteHoursService.updateSiteHours(editingItem.id, hourForm);
      setSiteHours(prev => prev.map(hour => hour.id === editingItem.id ? updatedHour : hour));
      setShowHourForm(false);
      resetHourForm();
      showModal('Éxito', 'Horario actualizado correctamente', 'success');
    } catch (error) {
      console.error('Error actualizando horario:', error);
      showModal('Error', 'No se pudo actualizar el horario. Por favor, intenta nuevamente.', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteHour = (hourId: string) => {
    showModal(
      'Confirmar eliminación',
      '¿Estás seguro de que deseas eliminar este horario? Esta acción no se puede deshacer.',
      'confirm',
      async () => {
        try {
          await siteHoursService.deleteSiteHours(hourId);
          setSiteHours(prev => prev.filter(hour => hour.id !== hourId));
          showModal('Éxito', 'Horario eliminado correctamente', 'success');
        } catch (error) {
          console.error('Error eliminando horario:', error);
          showModal('Error', 'No se pudo eliminar el horario. Por favor, intenta nuevamente.', 'error');
        }
      },
      'Eliminar',
      'Cancelar'
    );
  };

  // Funciones CRUD para Feriados
  const handleCreateHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const newHoliday = await holidayService.createHoliday(holidayForm);
      setHolidays(prev => [...prev, newHoliday]);
      setShowHolidayForm(false);
      resetHolidayForm();
      showModal('Éxito', 'Feriado creado correctamente', 'success');
    } catch (error) {
      console.error('Error creando feriado:', error);
      showModal('Error', 'No se pudo crear el feriado. Por favor, intenta nuevamente.', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditHoliday = (holiday: Holiday) => {
    setHolidayForm({
      name: holiday.name,
      date: holiday.date,
      country_code: holiday.country_code
    });
    setEditingItem(holiday);
    setShowHolidayForm(true);
  };

  const handleUpdateHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    
    setFormLoading(true);
    try {
      const updatedHoliday = await holidayService.updateHoliday(editingItem.id, holidayForm);
      setHolidays(prev => prev.map(holiday => holiday.id === editingItem.id ? updatedHoliday : holiday));
      setShowHolidayForm(false);
      resetHolidayForm();
      showModal('Éxito', 'Feriado actualizado correctamente', 'success');
    } catch (error) {
      console.error('Error actualizando feriado:', error);
      showModal('Error', 'No se pudo actualizar el feriado. Por favor, intenta nuevamente.', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteHoliday = (holidayId: string) => {
    showModal(
      'Confirmar eliminación',
      '¿Estás seguro de que deseas eliminar este feriado? Esta acción no se puede deshacer.',
      'confirm',
      async () => {
        try {
          await holidayService.deleteHoliday(holidayId);
          setHolidays(prev => prev.filter(holiday => holiday.id !== holidayId));
          showModal('Éxito', 'Feriado eliminado correctamente', 'success');
        } catch (error) {
          console.error('Error eliminando feriado:', error);
          showModal('Error', 'No se pudo eliminar el feriado. Por favor, intenta nuevamente.', 'error');
        }
      },
      'Eliminar',
      'Cancelar'
    );
  };

  const renderSites = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Gestión de Sitios</h3>
          <div className="flex items-center space-x-4 mt-2">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              🏥 <strong>{sites.length}</strong> sitios configurados
            </div>
            <button
              onClick={() => loadSites()}
              className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 px-2 py-1 rounded hover:bg-blue-200 dark:hover:bg-blue-800"
              disabled={loading}
            >
              {loading ? '🔄 Cargando...' : '🔄 Recargar'}
            </button>
          </div>
        </div>
        <button 
          onClick={() => setShowSiteForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar Sitio</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          Cargando sitios...
        </div>
      ) : sites.length === 0 ? (
        <div className="text-center py-10 text-gray-500 dark:text-gray-400">
          <MapPin className="w-12 h-12 mx-auto mb-4 text-gray-400 dark:text-gray-500" />
          <p className="text-lg font-medium mb-2">No hay sitios configurados</p>
          <p className="text-sm">Agrega el primer sitio para comenzar.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sites.map((site) => (
            <div key={site.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">{site.name}</h4>
                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                      <p className="break-words">{site.address}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                      <p>{site.timezone}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs">🌍</span>
                      <p>{site.country_code}</p>
                    </div>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  site.active 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {site.active ? 'Activo' : 'Inactivo'}
                </span>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-600">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-gray-500 dark:text-gray-400">ID: {site.id.substring(0, 8)}...</span>
                </div>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => handleEditSite(site)}
                    className="flex-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 py-2 px-3 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center space-x-1"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Editar</span>
                  </button>
                  <button 
                    onClick={() => handleDeleteSite(site.id)}
                    className="flex-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 py-2 px-3 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors flex items-center justify-center space-x-1"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Eliminar</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderHours = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Horarios de Atención</h3>
          <div className="flex items-center space-x-4 mt-2">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              🕒 <strong>{siteHours.length}</strong> configuraciones de horario
            </div>
            <button
              onClick={() => loadSiteHours()}
              className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 px-2 py-1 rounded hover:bg-blue-200 dark:hover:bg-blue-800"
              disabled={loading}
            >
              {loading ? '🔄 Cargando...' : '🔄 Recargar'}
            </button>
          </div>
        </div>
        <button 
          onClick={() => setShowHourForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar Horario</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          Cargando horarios...
        </div>
      ) : siteHours.length === 0 ? (
        <div className="text-center py-10 text-gray-500 dark:text-gray-400">
          <Clock className="w-12 h-12 mx-auto mb-4 text-gray-400 dark:text-gray-500" />
          <p className="text-lg font-medium mb-2">No hay horarios configurados</p>
          <p className="text-sm">Configura los horarios de atención de cada sitio.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Sitio</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Día</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Hora Inicio</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Hora Fin</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
                {siteHours.map((hours, index) => (
                  <tr key={`${hours.site_id}-${hours.day_of_week}-${index}`} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-gray-100">
                      {getSiteName(hours.site_id)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                      {getDayName(hours.day_of_week)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                      {formatTime(hours.start_time)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                      {formatTime(hours.end_time)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleEditHour(hours)}
                          className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium"
                        >
                          Editar
                        </button>
                        <button 
                          onClick={() => handleDeleteHour(hours.id)}
                          className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 text-sm font-medium"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

  const renderHolidays = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Gestión de Feriados</h3>
          <div className="flex items-center space-x-4 mt-2">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              📅 <strong>{holidays.length}</strong> feriados configurados
            </div>
            <button
              onClick={() => loadHolidays()}
              className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 px-2 py-1 rounded hover:bg-blue-200 dark:hover:bg-blue-800"
              disabled={loading}
            >
              {loading ? '🔄 Cargando...' : '🔄 Recargar'}
            </button>
          </div>
        </div>
        <button 
          onClick={() => setShowHolidayForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar Feriado</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          Cargando feriados...
        </div>
      ) : holidays.length === 0 ? (
        <div className="text-center py-10 text-gray-500 dark:text-gray-400">
          <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-400 dark:text-gray-500" />
          <p className="text-lg font-medium mb-2">No hay feriados configurados</p>
          <p className="text-sm">Configura los días feriados del año.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {holidays.map((holiday) => (
                <div key={holiday.id} className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:shadow-md transition-shadow bg-white dark:bg-gray-700">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-gray-100">{holiday.name}</h4>
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                      {holiday.country_code}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                      <p className="text-sm text-gray-600 dark:text-gray-300">{formatDate(holiday.date)}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs">🌍</span>
                      <p className="text-xs text-gray-500 dark:text-gray-400">País: {holiday.country_code}</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-600">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400">ID: {holiday.id.substring(0, 8)}...</span>
                    </div>
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handleEditHoliday(holiday)}
                        className="flex-1 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium"
                      >
                        Editar
                      </button>
                      <button 
                        onClick={() => handleDeleteHoliday(holiday.id)}
                        className="flex-1 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 text-sm font-medium"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-600">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500'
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
      {selectedTab === 'sites' && renderSites()}
      {selectedTab === 'hours' && renderHours()}
      {selectedTab === 'holidays' && renderHolidays()}

      {/* Modal para Sitios */}
      <FormModal
        isOpen={showSiteForm}
        onClose={() => {
          setShowSiteForm(false);
          resetSiteForm();
        }}
        title={editingItem ? 'Editar Sitio' : 'Crear Nuevo Sitio'}
        onSubmit={editingItem ? handleUpdateSite : handleCreateSite}
        isLoading={formLoading}
        submitText={editingItem ? 'Actualizar' : 'Crear'}
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="site-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nombre del Sitio
            </label>
            <input
              id="site-name"
              type="text"
              value={siteForm.name}
              onChange={(e) => setSiteForm(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              placeholder="Ej: Clínica Principal"
              required
            />
          </div>

          <div>
            <label htmlFor="site-address" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Dirección
            </label>
            <textarea
              id="site-address"
              value={siteForm.address}
              onChange={(e) => setSiteForm(prev => ({ ...prev, address: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              rows={3}
              placeholder="Dirección completa del sitio"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="site-country" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Código de País
              </label>
              <input
                id="site-country"
                type="text"
                value={siteForm.country_code}
                onChange={(e) => setSiteForm(prev => ({ ...prev, country_code: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                placeholder="Ej: CO, MX, US"
                required
              />
            </div>

            <div>
              <label htmlFor="site-timezone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Zona Horaria
              </label>
              <input
                id="site-timezone"
                type="text"
                value={siteForm.timezone}
                onChange={(e) => setSiteForm(prev => ({ ...prev, timezone: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                placeholder="Ej: America/Bogota"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="site-active" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Estado
            </label>
            <select
              id="site-active"
              value={siteForm.active.toString()}
              onChange={(e) => setSiteForm(prev => ({ ...prev, active: e.target.value === 'true' }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              required
            >
              <option value="true">Activo</option>
              <option value="false">Inactivo</option>
            </select>
          </div>
        </div>
      </FormModal>

      {/* Modal para Horarios */}
      <FormModal
        isOpen={showHourForm}
        onClose={() => {
          setShowHourForm(false);
          resetHourForm();
        }}
        title={editingItem ? 'Editar Horario' : 'Crear Nuevo Horario'}
        onSubmit={editingItem ? handleUpdateHour : handleCreateHour}
        isLoading={formLoading}
        submitText={editingItem ? 'Actualizar' : 'Crear'}
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="hour-site" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Sitio
            </label>
            <select
              id="hour-site"
              value={hourForm.site_id}
              onChange={(e) => setHourForm(prev => ({ ...prev, site_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              required
            >
              <option value="">Seleccionar sitio</option>
              {sites.map(site => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="hour-day" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Día de la Semana
            </label>
            <select
              id="hour-day"
              value={hourForm.day_of_week}
              onChange={(e) => setHourForm(prev => ({ ...prev, day_of_week: parseInt(e.target.value) }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              required
            >
              <option value={0}>Domingo</option>
              <option value={1}>Lunes</option>
              <option value={2}>Martes</option>
              <option value={3}>Miércoles</option>
              <option value={4}>Jueves</option>
              <option value={5}>Viernes</option>
              <option value={6}>Sábado</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="hour-start" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Hora de Inicio
              </label>
              <input
                id="hour-start"
                type="time"
                value={hourForm.start_time.slice(0, 5)}
                onChange={(e) => setHourForm(prev => ({ ...prev, start_time: e.target.value + ':00' }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                required
              />
            </div>

            <div>
              <label htmlFor="hour-end" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Hora de Fin
              </label>
              <input
                id="hour-end"
                type="time"
                value={hourForm.end_time.slice(0, 5)}
                onChange={(e) => setHourForm(prev => ({ ...prev, end_time: e.target.value + ':00' }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                required
              />
            </div>
          </div>
        </div>
      </FormModal>

      {/* Modal para Feriados */}
      <FormModal
        isOpen={showHolidayForm}
        onClose={() => {
          setShowHolidayForm(false);
          resetHolidayForm();
        }}
        title={editingItem ? 'Editar Feriado' : 'Crear Nuevo Feriado'}
        onSubmit={editingItem ? handleUpdateHoliday : handleCreateHoliday}
        isLoading={formLoading}
        submitText={editingItem ? 'Actualizar' : 'Crear'}
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="holiday-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nombre del Feriado
            </label>
            <input
              id="holiday-name"
              type="text"
              value={holidayForm.name}
              onChange={(e) => setHolidayForm(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              placeholder="Ej: Día de la Independencia"
              required
            />
          </div>

          <div>
            <label htmlFor="holiday-date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Fecha
            </label>
            <input
              id="holiday-date"
              type="date"
              value={holidayForm.date}
              onChange={(e) => setHolidayForm(prev => ({ ...prev, date: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              required
            />
          </div>

          <div>
            <label htmlFor="holiday-country" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Código de País
            </label>
            <input
              id="holiday-country"
              type="text"
              value={holidayForm.country_code}
              onChange={(e) => setHolidayForm(prev => ({ ...prev, country_code: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              placeholder="Ej: CO, MX, US"
              required
            />
          </div>
        </div>
      </FormModal>

      {/* Modal Component */}
      <ModalComponent />
    </div>
  );
};

export default SiteConfiguration;