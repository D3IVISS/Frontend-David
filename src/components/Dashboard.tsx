import React from 'react';
import { Calendar, Users, CreditCard, Clock, Activity } from 'lucide-react';

interface DashboardProps {
  onNavigate?: (section: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const stats = [
    {
      title: 'Citas Hoy',
      value: '24',
      change: '+12%',
      icon: Calendar,
      color: 'bg-blue-500'
    },
    {
      title: 'Especialistas Activos',
      value: '18',
      change: '+3%',
      icon: Users,
      color: 'bg-green-500'
    },
    {
      title: 'Ingresos del Día',
      value: '$2,847',
      change: '+18%',
      icon: CreditCard,
      color: 'bg-purple-500'
    },
    {
      title: 'Tiempo Promedio',
      value: '42 min',
      change: '-5%',
      icon: Clock,
      color: 'bg-orange-500'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition-colors duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                  <p className={`text-sm ${stat.change.startsWith('+') ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {stat.change} vs ayer
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-lg ${stat.color} flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Appointments */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition-colors duration-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Citas Recientes</h3>
            <button 
              onClick={() => onNavigate?.('appointments')}
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium transition-colors"
            >
              Ver más
            </button>
          </div>
          <div className="space-y-4">
            {[
              { patient: 'Ana García', specialist: 'Dr. López', time: '10:30', status: 'confirmed' },
              { patient: 'Carlos Ruiz', specialist: 'Dra. Martín', time: '11:15', status: 'pending' },
              { patient: 'María Silva', specialist: 'Dr. Torres', time: '12:00', status: 'completed' }
            ].map((appointment, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg transition-colors duration-200">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{appointment.patient}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{appointment.specialist} - {appointment.time}</p>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  appointment.status === 'confirmed' 
                    ? 'bg-green-100 text-green-800'
                    : appointment.status === 'pending'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {appointment.status === 'confirmed' ? 'Confirmada' : 
                   appointment.status === 'pending' ? 'Pendiente' : 'Completada'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Service Status */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition-colors duration-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Estado de Servicios</h3>
            <Activity className="w-5 h-5 text-green-500" />
          </div>
          <div className="space-y-4">
            {[
              { name: 'Servicio Arenas', status: 'online', description: 'Gestión de citas y disponibilidad' },
              { name: 'Servicio Cuervo', status: 'online', description: 'Procesamiento de pagos' },
              { name: 'Servicio Dulcey', status: 'online', description: 'Gestión de recursos' }
            ].map((service, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg transition-colors duration-200">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{service.name}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{service.description}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 dark:bg-green-400 rounded-full"></div>
                  <span className="text-sm text-green-600 dark:text-green-400 font-medium">Online</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;