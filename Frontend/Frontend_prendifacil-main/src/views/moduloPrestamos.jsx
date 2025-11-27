import React, { useState, useEffect } from "react";
import { Plus, CheckCircle, Trash2 } from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/useAuth";
import jsPDF from "jspdf";

const ModuloPrestamos = () => {
  const { token, apiBaseUrl } = useAuth();
  const [prestamos, setPrestamos] = useState([]);
  const [empenos, setEmpenos] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    empeno_id: "",
    valor: "",
    estado: "ACTIVO",
    fecha_prestamo: "",
  });

  useEffect(() => {
    if (!token) return;
    fetchPrestamos();
    fetchEmpenos();
  }, [token]);

  const fetchPrestamos = async () => {
    const res = await axios.get(`${apiBaseUrl}/prestamos`, { headers: { Authorization: `Bearer ${token}` } });
    setPrestamos(res.data || []);
  };

  const fetchEmpenos = async () => {
    const res = await axios.get(`${apiBaseUrl}/empenos`, { headers: { Authorization: `Bearer ${token}` } });
    setEmpenos(res.data || []);
  };

  const generatePrestamoPDF = (prestamoDetallado) => {
    try {
      const doc = new jsPDF();
      const clienteNombre = prestamoDetallado?.empeno?.usuario?.nombres || "Cliente";
      const clienteId = prestamoDetallado?.empeno?.usuario?.identificacion || "";
      const interesPorcentaje = Number(prestamoDetallado?.empeno?.interes_porcentaje || 0); // tasa mensual
      const meses = Number(prestamoDetallado?.empeno?.meses || 0);
      const valorPrestamo = Number(prestamoDetallado?.valor || 0);
      const fechaPrestamo = prestamoDetallado?.fecha_prestamo ? new Date(prestamoDetallado.fecha_prestamo) : new Date();

      const i = interesPorcentaje / 100; // tasa mensual decimal
      const cuotaMensual = i > 0
        ? Number((valorPrestamo * i / (1 - Math.pow(1 + i, -meses))).toFixed(2))
        : Number((valorPrestamo / meses).toFixed(2));
      const totalAPagar = Number((cuotaMensual * meses).toFixed(2));
      const totalIntereses = Number((totalAPagar - valorPrestamo).toFixed(2));

      // Encabezado
      doc.setFontSize(16);
      doc.text("Recibo de Préstamo", 105, 20, { align: "center" });

      doc.setFontSize(11);
      doc.text(`Fecha: ${fechaPrestamo.toLocaleDateString()}`, 20, 35);
      doc.text(`Préstamo ID: ${prestamoDetallado.id_prestamo}`, 20, 42);

      // Datos del cliente
      doc.setFontSize(13);
      doc.text("Datos del Cliente", 20, 55);
      doc.setFontSize(11);
      doc.text(`Nombre: ${clienteNombre}`, 20, 63);
      if (clienteId) doc.text(`Identificación: ${clienteId}`, 20, 70);

      // Detalle del préstamo
      doc.setFontSize(13);
      doc.text("Detalle del Préstamo", 20, 85);
      doc.setFontSize(11);
      doc.text(`Valor del préstamo: $${valorPrestamo.toFixed(2)}`, 20, 93);
      doc.text(`Interés mensual: ${interesPorcentaje}%`, 20, 100);
      doc.text(`Meses: ${meses}`, 20, 107);
      doc.text(`Cuota mensual (capital + interés): $${cuotaMensual.toFixed(2)}`, 20, 114);
      doc.text(`Total a pagar: $${totalAPagar.toFixed(2)}`, 20, 121);
      doc.text(`Total intereses: $${totalIntereses.toFixed(2)}`, 20, 128);

      // Nota
      doc.setFontSize(10);
      doc.text(
        "La cuota mensual incluye amortización de capital e interés.",
        20,
        142
      );

      const fileName = `Recibo_Prestamo_${prestamoDetallado.id_prestamo}.pdf`;
      doc.save(fileName);
    } catch (err) {
      console.error("Error generando PDF del préstamo:", err);
      alert("No se pudo generar el PDF del recibo.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const createRes = await axios.post(`${apiBaseUrl}/prestamos`, formData, { headers: { Authorization: `Bearer ${token}` } });
      const created = createRes?.data;

      // Recuperar datos completos del préstamo para el recibo
      if (created?.id_prestamo) {
        const detRes = await axios.get(`${apiBaseUrl}/prestamo/${created.id_prestamo}`, { headers: { Authorization: `Bearer ${token}` } });
        const detallado = detRes?.data;
        if (detallado) {
          generatePrestamoPDF(detallado);
        }
      }

      setIsModalOpen(false);
      setFormData({ empeno_id: "", valor: "", estado: "ACTIVO", fecha_prestamo: "" });
      fetchPrestamos();
    } catch (error) {
      console.error("Error creando préstamo:", error);
      alert(error?.response?.data?.message || "No se pudo crear el préstamo");
    }
  };

  const handleDownloadReceipt = async (prestamoId) => {
    try {
      const detRes = await axios.get(`${apiBaseUrl}/prestamo/${prestamoId}`, { headers: { Authorization: `Bearer ${token}` } });
      const detallado = detRes?.data;
      if (detallado) {
        generatePrestamoPDF(detallado);
      } else {
        alert("No se encontró detalle del préstamo.");
      }
    } catch (error) {
      console.error("Error obteniendo detalle del préstamo:", error);
      alert(error?.response?.data?.message || "No se pudo obtener el detalle del préstamo");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Préstamos</h1>

      <div className="flex justify-end mb-4">
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-indigo-700"
        >
          <Plus className="w-5 h-5" /> Crear Préstamo
        </button>
      </div>

      <div className="bg-white shadow-lg rounded-lg p-6 overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empeño</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {prestamos.map((p, index) => (
              <tr key={p.id_prestamo} className={`hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{p.id_prestamo}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.empeno?.id_empeno || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.empeno?.usuario?.nombres || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${p.valor}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${p.estado === 'ACTIVO' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {p.estado}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <button
                    onClick={() => handleDownloadReceipt(p.id_prestamo)}
                    className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Descargar recibo
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center p-4">
          <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Crear Préstamo</h2>

            <form className="space-y-3" onSubmit={handleSubmit}>
              <select
                className="w-full border p-2 rounded"
                value={formData.empeno_id}
                onChange={(e) => setFormData({ ...formData, empeno_id: e.target.value })}
                required
              >
                <option value="">Selecciona empeño</option>
                {empenos.map((e) => (
                  <option key={e.id_empeno} value={e.id_empeno}>
                    Empeño {e.id_empeno} - {e.usuario?.nombres || 'Usuario desconocido'}
                  </option>
                ))}
              </select>

              <input
                type="number"
                className="w-full border p-2 rounded"
                placeholder="Valor del Préstamo"
                value={formData.valor}
                min={0}
                onChange={(e) => setFormData({ ...formData, valor: Number(e.target.value) })}
                required
              />
              <select
                className="w-full border p-2 rounded"
                value={formData.estado}
                onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                required
              >
                <option value="ACTIVO">Activo</option>
                <option value="INACTIVO">Inactivo</option>
              </select>
              <input
                type="date"
                className="w-full border p-2 rounded"
                value={formData.fecha_prestamo}
                onChange={(e) => setFormData({ ...formData, fecha_prestamo: e.target.value })}
                required
              />

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-300 rounded">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">
                  Crear Préstamo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModuloPrestamos;
