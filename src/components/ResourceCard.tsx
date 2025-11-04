import {
  CheckCircle,
  Edit,
  MapPin,
  Trash2,
  Wrench,
  XCircle,
} from "lucide-react";

const getStatusProps = (status: string) => {
  // Normaliza el status para aceptar variantes en español y mayúsculas/minúsculas
  const normalized = (status || "").toString().trim().toLowerCase();
  if (["active", "activo"].includes(normalized)) {
    return {
      color: "bg-green-100 text-green-800 border-green-200",
      label: "Activo",
      icon: <CheckCircle className="w-4 h-4 text-green-500 mr-1" />,
    };
  }
  if (["inactive", "inactivo"].includes(normalized)) {
    return {
      color: "bg-red-100 text-red-800 border-red-200",
      label: "Inactivo",
      icon: <XCircle className="w-4 h-4 text-red-500 mr-1" />,
    };
  }
  if (normalized === "available") {
    return {
      color: "bg-green-100 text-green-800 border-green-200",
      label: "Disponible",
      icon: <CheckCircle className="w-4 h-4 text-green-500 mr-1" />,
    };
  }
  if (normalized === "maintenance") {
    return {
      color: "bg-yellow-100 text-yellow-800 border-yellow-200",
      label: "Mantenimiento",
      icon: <Wrench className="w-4 h-4 text-yellow-500 mr-1" />,
    };
  }
  if (normalized === "occupied") {
    return {
      color: "bg-red-100 text-red-800 border-red-200",
      label: "Ocupado",
      icon: <XCircle className="w-4 h-4 text-red-500 mr-1" />,
    };
  }
  if (normalized === "draft") {
    return {
      color: "bg-yellow-100 text-yellow-800 border-yellow-200",
      label: "Borrador",
      icon: <Wrench className="w-4 h-4 text-yellow-500 mr-1" />,
    };
  }
  return {
    color: "bg-gray-100 text-gray-800 border-gray-200",
    label: "Desconocido",
    icon: <CheckCircle className="w-4 h-4 text-gray-500 mr-1" />,
  };
};

import { Resource } from "../types/index";

type ResourceCardProps = {
  resource: Resource;
  onEdit: (resource: Resource) => void;
  onDelete: (id: string) => void;
  getSiteName: (id: string) => string;
};

const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  onEdit,
  onDelete,
  getSiteName,
}) => {
  const { color, label, icon } = getStatusProps(resource.status);
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">{resource.name}</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 capitalize">
            {resource.type === "room"
              ? "Sala"
              : resource.type === "equipment"
              ? "Equipo"
              : resource.type}
          </p>
        </div>
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-full border text-xs font-semibold ${color}`}
        >
          {icon}
          {label}
        </span>
      </div>
      <div className="space-y-2 mb-4">
        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
          <MapPin className="w-4 h-4" />
          <span>{getSiteName(resource.siteId)}</span>
        </div>
        {resource.description && (
          <div className="text-xs text-gray-500 dark:text-gray-400">{resource.description}</div>
        )}
      </div>
      <div className="flex space-x-2">
        <button
          className="flex-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 py-2 px-3 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center space-x-1"
          onClick={() => onEdit(resource)}
        >
          <Edit className="w-4 h-4" />
          <span>Editar</span>
        </button>
        <button
          className="flex-1 bg-red-100 text-red-700 py-2 px-3 rounded-lg hover:bg-red-200 transition-colors flex items-center justify-center space-x-1"
          onClick={() => onDelete(resource.id)}
        >
          <Trash2 className="w-4 h-4" />
          <span>Eliminar</span>
        </button>
      </div>
    </div>
  );
};

export default ResourceCard;
