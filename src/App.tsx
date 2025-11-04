import { useState } from "react";
import {
  Layout,
  Calendar,
  Users,
  Settings,
  CreditCard,
  UserCheck,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { SimpleThemeToggle } from "./components/ThemeToggle";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";

// Páginas públicas
import Home from "./pages/Home";
import Contact from "./pages/Contact";
import Login from "./pages/Login";

// Dashboard y secciones internas
import Dashboard from "./components/Dashboard";
import AppointmentManagement from "./components/AppointmentManagement";
import SpecialistManagement from "./components/SpecialistManagement";
import ResourceManagement from "./components/ResourceManagement";
import PaymentManagement from "./components/PaymentManagement";
import SiteConfiguration from "./components/SiteConfiguration";

// Protección de rutas
import ProtectedRoute from "./components/ProtectedRoute";

function DashboardLayout() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const navigate = useNavigate();

  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  const menuItems = [
    { id: "dashboard", icon: BarChart3, label: "Dashboard", component: Dashboard },
    { id: "appointments", icon: Calendar, label: "Citas", component: AppointmentManagement },
    { id: "specialists", icon: Users, label: "Especialistas", component: SpecialistManagement },
    { id: "resources", icon: UserCheck, label: "Recursos", component: ResourceManagement },
    { id: "payments", icon: CreditCard, label: "Pagos", component: PaymentManagement },
    { id: "configuration", icon: Settings, label: "Configuración", component: SiteConfiguration },
  ];

  const ActiveComponent =
    menuItems.find((item) => item.id === activeSection)?.component || Dashboard;

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {/* Sidebar */}
      <div
        className={`bg-white dark:bg-gray-800 shadow-lg transition-all duration-300 ${
          sidebarCollapsed ? "w-16" : "w-64"
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          {!sidebarCollapsed && (
            <div className="flex items-center space-x-2">
              <Layout className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              <h1 className="text-xl font-bold text-gray-800 dark:text-white">SmartScheduling</h1>
            </div>
          )}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            ) : (
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            )}
          </button>
        </div>

        <nav className="mt-8">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center px-4 py-3 text-left transition-colors ${
                  activeSection === item.id
                    ? "bg-blue-50 dark:bg-blue-900/20 border-r-2 border-blue-600 dark:border-blue-400 text-blue-600 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${sidebarCollapsed ? "mx-auto" : "mr-3"}`}
                />
                {!sidebarCollapsed && (
                  <span className="font-medium">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
              {menuItems.find((item) => item.id === activeSection)?.label}
            </h2>
            <div className="flex items-center space-x-4">
              <SimpleThemeToggle />
              <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                <div className="w-2 h-2 bg-green-500 dark:bg-green-400 rounded-full"></div>
                <span>Todos los servicios online</span>
              </div>
              {user && (
                <div className="flex items-center space-x-3">
                  <span className="text-gray-700 dark:text-gray-200 font-medium">
                    {user.username} ({user.role})
                  </span>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Cerrar sesión</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-6 overflow-y-auto h-full bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
          {activeSection === 'dashboard' ? (
            <Dashboard onNavigate={setActiveSection} />
          ) : (
            <ActiveComponent />
          )}
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/" element={<Home />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />

        {/* Dashboard protegido */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />

        {/* Ejemplo de ruta solo para admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <div className="p-10 text-3xl font-bold">
                Zona exclusiva para Admin 👑
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
