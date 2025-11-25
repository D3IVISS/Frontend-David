import { Edit, Phone, Plus, Search, Trash2, User } from "lucide-react";
import React, { useEffect, useState } from "react";
import { specialistService } from "../services/api";
import { Specialist } from "../types";
import SpecialistForm from "./SpecialistForm";
import LoadingSpinner from "./LoadingSpinner";

const SpecialistManagement: React.FC = () => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    specialty: "",
    email: "",
    phone: "",
    site: "",
    schedule: "",
    userId: "",
    userFullName: "",
    userEmail: "",
    userPhone: "",
  });

  useEffect(() => {
    setLoading(true);
    specialistService
      .getSpecialists()
      .then((data) => {
        setSpecialists(Array.isArray(data) ? data : []);
        setError(null);
      })
      .catch(() => setError("Error al cargar especialistas"))
      .finally(() => setLoading(false));
  }, []);

  const handleEditClick = (specialist: Specialist) => {
    setEditId(specialist.id);
    setShowAddForm(true);
    setForm({
      name: specialist.name || "",
      specialty: specialist.specialty || "",
      email: specialist.email || "",
      phone: specialist.phone || "",
      site: specialist.site || "",
      schedule: specialist.schedule || "",
      userId: specialist.user?.id || "",
      userFullName: specialist.user?.fullName || "",
      userEmail: specialist.user?.email || "",
      userPhone: specialist.user?.phone || "",
    });
  };

  const handleDeleteSpecialist = async (id: string) => {
    if (!window.confirm("¿Seguro que deseas eliminar este especialista?"))
      return;
    setLoading(true);
    try {
      await specialistService.deleteSpecialist(id);
      setSpecialists((prev) => prev.filter((s) => s.id !== id));
      setError(null);
    } catch {
      setError("Error al eliminar especialista");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar especialistas..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option value="">Todas las especialidades</option>
            <option value="cardiology">Cardiología</option>
            <option value="neurology">Neurología</option>
            <option value="pediatrics">Pediatría</option>
          </select>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar Especialista</span>
        </button>
      </div>

      {/* Specialists Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full">
            <LoadingSpinner text="Cargando especialistas..." color="indigo" size="md" />
          </div>
        ) : error ? (
          <div className="col-span-full text-center text-red-600 py-8">
            {error}
          </div>
        ) : specialists.length === 0 ? (
          <div className="col-span-full text-center py-8">
            No hay especialistas registrados.
          </div>
        ) : (
          specialists.map((specialist) => (
            <div
              key={specialist.id}
              className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                      {specialist.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {specialist.specialty}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${
                    specialist.user?.active
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {specialist.user?.active ? "Activo" : "Inactivo"}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
                  <User className="w-4 h-4" />
                  <span>{specialist.user?.fullName}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
                  <Phone className="w-4 h-4" />
                  <span>{specialist.user?.phone}</span>
                </div>
              </div>

              <div className="flex space-x-2">
                <button
                  className="flex-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 py-2 px-3 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center space-x-1"
                  onClick={() => handleEditClick(specialist)}
                  disabled={loading}
                >
                  <Edit className="w-4 h-4" />
                  <span>Editar</span>
                </button>
                <button
                  className="flex-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 py-2 px-3 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors flex items-center justify-center space-x-1"
                  onClick={() => handleDeleteSpecialist(specialist.id)}
                  disabled={loading}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Eliminar</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showAddForm && (
        <SpecialistForm
          form={form}
          setForm={setForm}
          setSpecialists={setSpecialists}
          setShowAddForm={setShowAddForm}
          editId={editId}
          setEditId={setEditId}
          loading={loading}
          setLoading={setLoading}
          error={error}
          setError={setError}
        />
      )}
    </div>
  );
};

export default SpecialistManagement;
