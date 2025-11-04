import React from "react";
import { specialistService } from "../services/api";
import { Specialist } from "../types";

interface SpecialistFormProps {
  form: any;
  setForm: React.Dispatch<React.SetStateAction<any>>;
  setSpecialists: React.Dispatch<React.SetStateAction<Specialist[]>>;
  setShowAddForm: React.Dispatch<React.SetStateAction<boolean>>;
  editId: string | null;
  setEditId: React.Dispatch<React.SetStateAction<string | null>>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  error: string | null;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
}

const SpecialistForm: React.FC<SpecialistFormProps> = ({
  form,
  setForm,
  setSpecialists,
  setShowAddForm,
  editId,
  setEditId,
  loading,
  setLoading,
  error,
  setError,
}) => {
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAddOrEditSpecialist = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const specialistPayload = {
        name: form.name,
        specialty: form.specialty,
        email: form.email,
        phone: form.phone,
        site: form.site,
        schedule: form.schedule,
        user: {
          id: form.userId || undefined,
          fullName: form.userFullName,
          email: form.userEmail,
          phone: form.userPhone,
          active: true,
        },
      };

      if (editId) {
        await specialistService.updateSpecialist(editId, specialistPayload);
      } else {
        await specialistService.createSpecialist(specialistPayload);
      }

      const updated = await specialistService.getSpecialists();
      setSpecialists(Array.isArray(updated) ? updated : []);
      setShowAddForm(false);
      setEditId(null);
      setForm({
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
      setError(null);
    } catch {
      setError(
        editId
          ? "Error al editar especialista"
          : "Error al agregar especialista"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full p-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {editId ? "Editar Especialista" : "Agregar Nuevo Especialista"}
        </h3>
        {error && <div className="text-red-600 mb-2">{error}</div>}
        <form className="space-y-4" onSubmit={handleAddOrEditSpecialist}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre completo
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Dr. Juan López"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Usuario (Nombre completo)
              </label>
              <input
                type="text"
                name="userFullName"
                value={form.userFullName}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Nombre del usuario"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Usuario (Email)
              </label>
              <input
                type="email"
                name="userEmail"
                value={form.userEmail}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="usuario@correo.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Usuario (Teléfono)
              </label>
              <input
                type="tel"
                name="userPhone"
                value={form.userPhone}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="+56 9 1234 5678"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Especialidad
              </label>
              <select
                name="specialty"
                value={form.specialty}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Seleccionar especialidad</option>
                <option value="cardiology">Cardiología</option>
                <option value="neurology">Neurología</option>
                <option value="pediatrics">Pediatría</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="especialista@clinica.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teléfono
              </label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="+56 9 1234 5678"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sede
              </label>
              <input
                type="text"
                name="site"
                value={form.site}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Clínica Norte"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Horario
              </label>
              <input
                type="text"
                name="schedule"
                value={form.schedule}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="8:00 - 16:00"
                required
              />
            </div>
          </div>
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              disabled={loading}
            >
              {loading
                ? editId
                  ? "Guardando..."
                  : "Agregando..."
                : editId
                ? "Guardar"
                : "Agregar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SpecialistForm;
