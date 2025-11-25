import { Download, Filter, Search } from "lucide-react";
import React, { useState } from "react";
import { useApi } from "../hooks/useApi";
import { paymentService } from "../services/api";
import type { Payment } from "../types";
import { formatCurrency, formatDate } from "../utils/formatters";
import RefundTable from "./RefundTable";
import LoadingSpinner from "./LoadingSpinner";

const PaymentManagement: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState("payments");
  const tabs = [{ id: "payments", label: "Pagos" }];

  const [showCreatePayment, setShowCreatePayment] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showRefundTable, setShowRefundTable] = useState(false);

  // Hook para cargar pagos
  const {
    data: payments,
    loading: loadingPayments,
    error: errorPayments,
    refetch: refetchPayments,
  } = useApi<Payment[]>(() => paymentService.getPayments(), []);

  // Helpers visuales
  function getStatusColor(status: string) {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "refunded":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  }

  function getStatusLabel(status: string) {
    switch (status) {
      case "completed":
        return "Completado";
      case "pending":
        return "Pendiente";
      case "failed":
        return "Fallido";
      case "refunded":
        return "Reembolsado";
      default:
        return status;
    }
  }

  const renderPayments = () => {
    let filtered = payments || [];
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          String(p.id).includes(term) ||
          String(p.amount).includes(term) ||
          (p.currency && p.currency.toLowerCase().includes(term)) ||
          (p.status && p.status.toLowerCase().includes(term))
      );
    }
    filtered = filtered.slice().sort((a, b) => Number(a.id) - Number(b.id));
    const paginated = filtered.slice(0, 10);

    return (
      <div className="space-y-6">
        {/* Filtros y acciones */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar pagos..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={loadingPayments}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              <Filter className="w-4 h-4" />
              <span>Filtros</span>
            </button>
          </div>
          <div className="flex items-center space-x-2">
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              onClick={() => setShowRefundTable((v) => !v)}
            >
              {showRefundTable ? "Ocultar reembolsos" : "Ver reembolsos"}
            </button>
            <button
              className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors"
              onClick={() => setShowCreatePayment(true)}
            >
              Crear pago
            </button>
            <button className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center space-x-2">
              <Download className="w-4 h-4" />
              <span>Exportar</span>
            </button>
          </div>
        </div>

        {/* Tabla de pagos */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            {loadingPayments ? (
              <LoadingSpinner text="Cargando pagos..." color="purple" size="md" />
            ) : errorPayments ? (
              <div className="text-center text-red-500 dark:text-red-400 py-8">{errorPayments}</div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Monto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Moneda
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Fecha
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
                  {paginated.map((payment) => (
                    <tr key={payment.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                        {payment.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                        {formatCurrency(
                          Number(payment.amount),
                          payment.currency || "CLP"
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                        {payment.currency || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                            payment.status
                          )}`}
                        >
                          {getStatusLabel(payment.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {payment.created_at &&
                        !isNaN(Date.parse(payment.created_at))
                          ? formatDate(payment.created_at)
                          : payment.createdAt &&
                            !isNaN(Date.parse(payment.createdAt))
                          ? formatDate(payment.createdAt)
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Modal Crear Pago */}
        {showCreatePayment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
            <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md relative">
              <button
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
                onClick={() => setShowCreatePayment(false)}
              >
                &times;
              </button>
              <h2 className="text-lg font-bold mb-4">Crear Pago</h2>
              <CreatePaymentForm
                onSuccess={() => {
                  setShowCreatePayment(false);
                  refetchPayments();
                }}
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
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

      {showRefundTable && <RefundTable />}
      {selectedTab === "payments" && renderPayments()}
    </div>
  );
};

function CreatePaymentForm({ onSuccess }: { onSuccess: () => void }) {
  const [form, setForm] = React.useState({
    appointmentId: "",
    amount: "",
    currency: "CLP",
    method: "card",
  });
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await paymentService.processPayment({
        ...form,
        amount: Number(form.amount),
      });
      onSuccess();
    } catch {
      setError("Error al crear pago");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        name="appointmentId"
        value={form.appointmentId}
        onChange={handleChange}
        className="border px-3 py-2 rounded w-full"
        placeholder="ID de cita"
        required
      />
      <input
        name="amount"
        value={form.amount}
        onChange={handleChange}
        className="border px-3 py-2 rounded w-full"
        placeholder="Monto"
        type="number"
        required
      />
      <input
        name="currency"
        value={form.currency}
        onChange={handleChange}
        className="border px-3 py-2 rounded w-full"
        placeholder="Moneda"
        required
      />
      <select
        name="method"
        value={form.method}
        onChange={handleChange}
        className="border px-3 py-2 rounded w-full"
      >
        <option value="card">Tarjeta</option>
        <option value="cash">Efectivo</option>
        <option value="transfer">Transferencia</option>
      </select>
      {error && <div className="text-red-500 text-sm">{error}</div>}
      <button
        type="submit"
        className="bg-blue-600 text-white px-4 py-2 rounded w-full"
        disabled={loading}
      >
        {loading ? "Creando..." : "Crear pago"}
      </button>
    </form>
  );
}

export default PaymentManagement;
