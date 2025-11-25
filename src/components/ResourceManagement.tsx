import { Edit, Plus, Search, Trash2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { resourceService } from "../services/api";
import { Resource } from "../types";
import ResourceCard from "./ResourceCard";
import LoadingSpinner from "./LoadingSpinner";

const siteOptions = [
  { id: "7f3c9d9e-8b2a-4f6e-9e3c-1a2f4e9c3b7d", name: "Tunja" },
  { id: "3a1d8f2e-9c4b-4d3e-8f7a-2b6c1d9e0a3f", name: "Villa de Leyva" },
  { id: "e9b7a3c1-2f4e-4d6b-9c8a-7f3d1e0b2a9c", name: "Sáchica" },
  { id: "1d9e0a3f-7f3c-4b6e-8b2a-3c1e9f7a2d4b", name: "Paipa" },
  { id: "4e9c3b7d-1a2f-4f6e-9c8a-3c1e0a3f2b6c", name: "Duitama" },
  { id: "2b6c1d9e-3a1d-4d3e-8f7a-9c4b7f3c0e1a", name: "Tibasosa" },
  { id: "9c8a7f3d-2f4e-4d6b-1e0b-3c1e8b2a0a3f", name: "Nobsa" },
  { id: "3c1e9f7a-1d9e-4b6e-7f3c-2a9c0e1a8b2f", name: "Monguí" },
  { id: "8b2a3c1e-4e9c-4f6e-1a2f-7f3d9e0b2d4b", name: "Iza" },
  { id: "0a3f2b6c-9c8a-4d3e-3a1d-1e0b7f3c8b2a", name: "Toca" },
  { id: "7f3d1e0b-2f4e-4d6b-9c8a-3c1e0a3f2b6c", name: "Cómbita" },
  { id: "1a2f7f3d-4e9c-4f6e-3c1e-8b2a9c8a0e1b", name: "Soracá" },
  { id: "2d4b3a1d-1d9e-4b6e-9c4b-7f3c0a3f8b2a", name: "Oicatá" },
  { id: "9c4b7f3c-2f4e-4d6b-1e0b-3a1d8b2a0a3f", name: "Motavita" },
  { id: "3a1d1e0b-9c8a-4d3e-2b6c-7f3c0e1a8b2f", name: "Sora" },
  { id: "4f6e3c1e-1a2f-4e9c-8b2a-9c8a7f3d0a3f", name: "Chíquiza" },
  { id: "8b2a9c4b-2f4e-4d6b-3a1d-1e0b7f3c0a3f", name: "Samacá" },
  { id: "0e1a7f3c-1d9e-4b6e-9c8a-3c1e2b6c0a3f", name: "Ráquira" },
  { id: "2b6c3c1e-4e9c-4f6e-1a2f-7f3d9c8a0e1b", name: "Tinjacá" },
];

// Utilidad para obtener el nombre de la sede por id
const getSiteName = (id: string) => {
  const site = siteOptions.find((s) => s.id === id);
  return site ? site.name : "-";
};

type ResourceFormProps = {
  form: {
    name: string;
    type: string;
    siteId: string;
    status: string;
  };
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  loading: boolean;
  editId: string | null;
  onCancel: () => void;
};
function ResourceForm({
  form,
  onChange,
  onSubmit,
  loading,
  editId,
  onCancel,
}: ResourceFormProps) {
  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Nombre
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            placeholder="Nombre del recurso"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Tipo
          </label>
          <select
            name="type"
            value={form.type}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">Seleccionar tipo</option>
            <option value="room">Sala</option>
            <option value="equipment">Equipo</option>
            <option value="vehicle">Vehículo</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sitio
          </label>
          <select
            name="site"
            value={form.siteId}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">Seleccionar sede</option>
            {siteOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Estado
          </label>
          <select
            name="status"
            value={form.status}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">Seleccionar estado</option>
            <option value="active">Activo</option>
            <option value="inactive">Inactivo</option>
          </select>
        </div>
      </div>
      <div className="flex space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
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
  );
}

const policies = [
  {
    id: 1,
    name: "Política de Cancelación",
    description: "Reglas para cancelación de citas",
    status: "active",
  },
  {
    id: 2,
    name: "Política de Horarios",
    description: "Configuración de horarios de atención",
    status: "active",
  },
  {
    id: 3,
    name: "Política de Emergencias",
    description: "Protocolo para casos de emergencia",
    status: "inactive",
  },
];

export default function ResourceManagement() {
  const [selectedTab, setSelectedTab] = useState("resources");
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "",
    siteId: "",
    status: "",
    description: "",
  });
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    resourceService
      .getResources()
      .then((data) => setResources(Array.isArray(data) ? data : []))
      .catch(() => setError("Error al cargar recursos"))
      .finally(() => setLoading(false));
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleAddOrEditResource = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) await resourceService.updateResource(editId, form);
      else await resourceService.createResource(form);
      const updated = await resourceService.getResources();
      setResources(Array.isArray(updated) ? updated : []);
      setShowAddForm(false);
      setEditId(null);
      setForm({
        name: "",
        type: "",
        siteId: "",
        status: "",
        description: "",
      });
      setError(null);
    } catch {
      setError(editId ? "Error al editar recurso" : "Error al agregar recurso");
    } finally {
      setLoading(false);
    }
  };
  const handleEditClick = (resource: Resource & { active?: boolean }) => {
    setEditId(resource.id);
    setShowAddForm(true);
    // Soporta status string o active boolean
    let normalizedStatus = "";
    if (typeof resource.active === "boolean") {
      normalizedStatus = resource.active ? "active" : "inactive";
    } else if (resource.status) {
      normalizedStatus = resource.status.toString().trim().toLowerCase();
      if (
        /(a\s*[-_]*\s*c\s*[-_]*\s*t\s*[-_]*\s*i\s*[-_]*\s*v\s*[-_]*\s*o|a\s*[-_]*\s*c\s*[-_]*\s*t\s*[-_]*\s*i\s*[-_]*\s*v\s*[-_]*\s*e)/.test(
          normalizedStatus
        )
      ) {
        normalizedStatus = "active";
      } else if (
        /(i\s*[-_]*\s*n\s*[-_]*\s*a\s*[-_]*\s*c\s*[-_]*\s*t\s*[-_]*\s*i\s*[-_]*\s*v\s*[-_]*\s*o|i\s*[-_]*\s*n\s*[-_]*\s*a\s*[-_]*\s*c\s*[-_]*\s*t\s*[-_]*\s*i\s*[-_]*\s*v\s*[-_]*\s*e)/.test(
          normalizedStatus
        )
      ) {
        normalizedStatus = "inactive";
      } else {
        normalizedStatus = "inactive";
      }
    }
    setForm({
      name: resource.name || "",
      type: resource.type || "",
      siteId: resource.siteId || "",
      status: normalizedStatus,
      description: resource.description || "",
    });
  };
  const handleDeleteResource = async (id: string) => {
    if (!window.confirm("¿Seguro que deseas eliminar este recurso?")) return;
    setLoading(true);
    try {
      await resourceService.deleteResource(id);
      setResources((prev) => prev.filter((r) => r.id !== id));
      setError(null);
    } catch {
      setError("Error al eliminar recurso");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: "resources", label: "Recursos" },
            { id: "policies", label: "Políticas" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                selectedTab === tab.id
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
      {selectedTab === "resources" && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar recursos..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                <option value="">Todos los tipos</option>
                <option value="room">Salas</option>
                <option value="equipment">Equipos</option>
              </select>
            </div>
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
              onClick={() => setShowAddForm(true)}
            >
              <Plus className="w-4 h-4" />
              <span>Agregar Recurso</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {loading ? (
              <div className="col-span-full">
                <LoadingSpinner text="Cargando recursos..." color="green" size="md" />
              </div>
            ) : error ? (
              <div className="col-span-full text-center text-red-600 py-8">
                {error}
              </div>
            ) : resources.length === 0 ? (
              <div className="col-span-full text-center py-8">
                No hay recursos registrados.
              </div>
            ) : (
              resources.map((resource) => (
                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteResource}
                  getSiteName={getSiteName}
                />
              ))
            )}
          </div>
          {showAddForm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full p-8">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  {editId ? "Editar Recurso" : "Agregar Nuevo Recurso"}
                </h3>
                {error && <div className="text-red-600 dark:text-red-400 mb-2">{error}</div>}
                <ResourceForm
                  form={form}
                  onChange={handleInputChange}
                  onSubmit={handleAddOrEditResource}
                  loading={loading}
                  editId={editId}
                  onCancel={() => {
                    setShowAddForm(false);
                    setEditId(null);
                  }}
                />
              </div>
            </div>
          )}
        </>
      )}
      {selectedTab === "policies" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Políticas de Especialistas
            </h3>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors">
              Nueva Política
            </button>
          </div>
          <div className="space-y-4">
            {policies.map((policy) => (
              <div
                key={policy.id}
                className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="font-medium text-gray-900 dark:text-gray-100">
                        {policy.name}
                      </h4>
                      {/* Puedes migrar getStatusBadge a un util o dejarlo aquí si solo se usa en policies */}
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full border text-xs font-semibold ${
                          policy.status === "active"
                            ? "bg-green-100 text-green-800 border-green-200"
                            : policy.status === "inactive"
                            ? "bg-red-100 text-red-800 border-red-200"
                            : "bg-gray-100 text-gray-800 border-gray-200"
                        }`}
                      >
                        {policy.status === "active" ? (
                          <span className="mr-1">●</span>
                        ) : policy.status === "inactive" ? (
                          <span className="mr-1">●</span>
                        ) : null}
                        {policy.status === "active"
                          ? "Activo"
                          : policy.status === "inactive"
                          ? "Inactivo"
                          : "Desconocido"}
                      </span>
                    </div>
                  </div>
                  <div className="flex space-x-2 ml-4">
                    <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-red-400 hover:text-red-600 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
