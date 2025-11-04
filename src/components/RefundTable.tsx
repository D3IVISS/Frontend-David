import React, { useState } from "react";

interface Refund {
  id: number;
  amount: number;
  currency: string;
  status: string;
  created_at: string;
}

const RefundTable: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [mode, setMode] = useState<"view" | "create" | null>(null);

  const [refundId, setRefundId] = useState("");
  const [refund, setRefund] = useState<Refund | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Formulario crear
  const [form, setForm] = useState({
    paymentId: "",
    amount: "",
    currency: "CLP",
  });

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setRefund(null);
    try {
      const res = await fetch(`/api/cuervo/refunds/${refundId}`);
      if (!res.ok) throw new Error("No se encontró el reembolso");
      const data = await res.json();
      setRefund(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Error al buscar reembolso"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await fetch("/api/cuervo/refunds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      });
      setShowModal(false);
    } catch {
      setError("Error al crear reembolso");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-4">
      <button
        className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        onClick={() => {
          setMode("view");
          setShowModal(true);
        }}
      >
        Ver reembolso
      </button>
      <button
        className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors"
        onClick={() => {
          setMode("create");
          setShowModal(true);
        }}
      >
        Crear reembolso
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md relative">
            <button
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
              onClick={() => setShowModal(false)}
            >
              &times;
            </button>
            {mode === "view" && (
              <>
                <h2 className="text-lg font-bold mb-4">Buscar Reembolso</h2>
                <form
                  onSubmit={handleSearch}
                  className="flex flex-col gap-3 w-full"
                >
                  <input
                    type="number"
                    placeholder="ID de reembolso"
                    value={refundId}
                    onChange={(e) => setRefundId(e.target.value)}
                    className="border px-3 py-2 rounded w-full"
                    required
                  />
                  <button
                    type="submit"
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 w-full"
                    disabled={loading}
                  >
                    {loading ? "Buscando..." : "Buscar"}
                  </button>
                </form>
                {error && (
                  <div className="text-red-500 text-sm mt-2">{error}</div>
                )}
                {refund && (
                  <div className="mt-4 w-full bg-gray-50 rounded p-4 border">
                    <div>
                      <b>ID:</b> {refund.id}
                    </div>
                    <div>
                      <b>Monto:</b> {refund.amount} {refund.currency}
                    </div>
                    <div>
                      <b>Estado:</b> {refund.status}
                    </div>
                    <div>
                      <b>Fecha:</b> {refund.created_at}
                    </div>
                  </div>
                )}
              </>
            )}

            {mode === "create" && (
              <>
                <h2 className="text-lg font-bold mb-4">Crear Reembolso</h2>
                <form onSubmit={handleCreate} className="space-y-4">
                  <input
                    name="paymentId"
                    value={form.paymentId}
                    onChange={(e) =>
                      setForm({ ...form, paymentId: e.target.value })
                    }
                    className="border px-3 py-2 rounded w-full"
                    placeholder="ID de pago"
                    required
                  />
                  <input
                    name="amount"
                    value={form.amount}
                    onChange={(e) =>
                      setForm({ ...form, amount: e.target.value })
                    }
                    className="border px-3 py-2 rounded w-full"
                    placeholder="Monto"
                    type="number"
                    required
                  />
                  <input
                    name="currency"
                    value={form.currency}
                    onChange={(e) =>
                      setForm({ ...form, currency: e.target.value })
                    }
                    className="border px-3 py-2 rounded w-full"
                    placeholder="Moneda"
                    required
                  />
                  {error && <div className="text-red-500 text-sm">{error}</div>}
                  <button
                    type="submit"
                    className="bg-green-600 text-white px-4 py-2 rounded w-full"
                    disabled={loading}
                  >
                    {loading ? "Creando..." : "Crear reembolso"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RefundTable;
