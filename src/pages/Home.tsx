import { motion } from "framer-motion";
import { CalendarCheck, Globe, Settings } from "lucide-react";



export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gray-900 text-white">
        <img
          src="/assets/hero-banner.jpg"
          alt="Hero Banner"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="relative z-10 flex flex-col items-center justify-center text-center py-24 px-6">
          <motion.h1
            className="text-4xl md:text-6xl font-bold mb-4"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Agendamiento Inteligente Multiespecialista
          </motion.h1>
          <motion.p
            className="text-lg md:text-xl mb-6 max-w-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            Un sistema autónomo, flexible y escalable para la gestión de citas globales, 
            con integración a múltiples plataformas y optimización de recursos.
          </motion.p>
          <motion.a
            href="/login"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-semibold shadow-lg"
            whileHover={{ scale: 1.05 }}
          >
            Iniciar Sesión
          </motion.a>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-6xl mx-auto text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">¿Por qué nuestro sistema?</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Abordamos los principales desafíos del agendamiento moderno.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="bg-white dark:bg-gray-700 rounded-2xl shadow p-6 flex flex-col items-center">
            <CalendarCheck className="h-12 w-12 text-indigo-600 dark:text-indigo-400 mb-4" />
            <h3 className="font-semibold text-xl text-gray-900 dark:text-gray-100">Gestión Flexible</h3>
            <p className="text-gray-600 dark:text-gray-300 mt-2">
              Criterios personalizados por especialista, país, sede y festivos locales.
            </p>
          </div>
          <div className="bg-white dark:bg-gray-700 rounded-2xl shadow p-6 flex flex-col items-center">
            <Globe className="h-12 w-12 text-indigo-600 dark:text-indigo-400 mb-4" />
            <h3 className="font-semibold text-xl text-gray-900 dark:text-gray-100">Alcance Global</h3>
            <p className="text-gray-600 dark:text-gray-300 mt-2">
              Adaptable a diferentes husos horarios y contextos internacionales.
            </p>
          </div>
          <div className="bg-white dark:bg-gray-700 rounded-2xl shadow p-6 flex flex-col items-center">
            <Settings className="h-12 w-12 text-indigo-600 dark:text-indigo-400 mb-4" />
            <h3 className="font-semibold text-xl text-gray-900 dark:text-gray-100">Integración API</h3>
            <p className="text-gray-600 dark:text-gray-300 mt-2">
              Endpoints RESTful para interoperabilidad con sistemas externos.
            </p>
          </div>
        </div>
      </section>

      {/* About Project */}
      <section className="py-20 px-6 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <img
            src="/assets/scheduling.jpg"
            alt="Scheduling"
            className="rounded-2xl shadow-lg"
          />
          <div>
            <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-gray-100">El Reto</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              En un mundo con alta demanda de servicios especializados, el agendamiento 
              manual e inflexible genera conflictos y pérdidas de tiempo. Nuestro sistema 
              resuelve esta problemática con algoritmos de validación en tiempo real y 
              notificaciones automáticas.
            </p>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 px-6 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-6xl mx-auto text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Nuestro Equipo</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            DevV - 6 ingenieros de 7º semestre comprometidos con la innovación.
          </p>
        </div>
        <div className="max-w-4xl mx-auto">
          <img
            src="/assets/team.png"
            alt="Team"
            className="w-full max-h-[400px] object-contain rounded-xl shadow-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 p-2 transform hover:scale-105 transition-transform duration-500 ease-in-out"
          />
        </div>
      </section>

      {/* Modules */}
      <section className="py-20 px-6 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Nuestros Módulos</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Una arquitectura escalable con 5 componentes clave.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 max-w-6xl mx-auto">
          {[
            "AppointmentManagement",
            "SpecialistManagement",
            "ResourceManagement",
            "PaymentManagement",
            "SiteConfiguration",
          ].map((module) => (
            <div
              key={module}
              className="bg-gray-100 dark:bg-gray-700 rounded-xl p-6 shadow text-center"
            >
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{module}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-black text-gray-300 dark:text-gray-400 py-8 mt-auto">
        <div className="max-w-6xl mx-auto text-center">
          <p>
            © {new Date().getFullYear()} Visual Contact S.A.S. | Desarrollado por
            DevV
          </p>
        </div>
      </footer>
    </div>
  );
}
