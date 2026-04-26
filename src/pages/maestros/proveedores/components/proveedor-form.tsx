import { useState, useEffect } from 'react';

interface ProveedorFormProps {
  onSubmit: (data: any) => void;
  onCancel?: () => void;
  defaultValues?: any;
  isLoading?: boolean;
}

export function ProveedorForm({
  onSubmit,
  onCancel,
  defaultValues,
  isLoading = false,
}: ProveedorFormProps) {
  const [formData, setFormData] = useState({
    nombre: '',
    ruc: '',
    razonSocial: '',
    telefono: '',
    email: '',
    estado: '1',
  });

  useEffect(() => {
    if (defaultValues) {
      setFormData({
        nombre: defaultValues.nombre || '',
        ruc: defaultValues.ruc || '',
        razonSocial: defaultValues.razonSocial || '',
        telefono: defaultValues.telefono || '',
        email: defaultValues.email || '',
        // Backend no devuelve estado en ProveedorResponseDTO, usar 1 (Activo) por defecto
        estado: String(defaultValues.estado ?? '1'),
      });
    }
  }, [defaultValues]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // ProveedorRequestDTO espera: nombre, ruc, razonSocial, telefono, email, estado (Integer)
    // Nota: Backend no devuelve estado en ProveedorResponseDTO, pero lo espera en el request
    onSubmit({
      nombre: formData.nombre,
      ruc: formData.ruc,
      razonSocial: formData.razonSocial,
      telefono: formData.telefono,
      email: formData.email,
      estado: Number(formData.estado),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nombre *</label>
            <input
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              placeholder="Nombre del proveedor"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">RUC *</label>
            <input
              name="ruc"
              value={formData.ruc}
              onChange={handleChange}
              placeholder="20123456789"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              required
              minLength={11}
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Razón Social *</label>
          <input
            name="razonSocial"
            value={formData.razonSocial}
            onChange={handleChange}
            placeholder="Razón social del proveedor"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono *</label>
            <input
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              placeholder="987654321"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="proveedor@example.com"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Estado *</label>
          <select
            name="estado"
            value={formData.estado}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
          >
            <option value="1">Activo</option>
            <option value="0">Inactivo</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t pt-6 mt-6">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 rounded bg-[#11A364] text-white hover:bg-[#0e8e54]"
        >
          {isLoading ? 'Guardando...' : (defaultValues ? 'Guardar Cambios' : 'Crear Proveedor')}
        </button>
      </div>
    </form>
  );
}
