import { useState, useEffect } from 'react';

interface ColorFormProps {
  onSubmit: (data: any) => void;
  onCancel?: () => void;
  defaultValues?: any;
  isLoading?: boolean;
}

export function ColorForm({
  onSubmit,
  onCancel,
  defaultValues,
  isLoading = false,
}: ColorFormProps) {
  const [formData, setFormData] = useState({
    nombre: '',
    hex: '#000000',
    estado: '1',
  });

  useEffect(() => {
    if (defaultValues) {
      setFormData({
        nombre: defaultValues.nombre || '',
        hex: defaultValues.hex || '#000000',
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
    // ColorRequestDTO espera: nombre (String), hex (String), estado (Integer)
    onSubmit({
      nombre: formData.nombre,
      hex: formData.hex,
      estado: Number(formData.estado),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Nombre *</label>
          <input
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            placeholder="Ej: Rojo Oscuro"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Color (Hex) *</label>
          <div className="flex gap-3">
            <input
              type="color"
              name="hex"
              value={formData.hex}
              onChange={handleChange}
              className="w-16 h-12 border border-gray-300 rounded-lg cursor-pointer"
              required
            />
            <input
              type="text"
              name="hex"
              value={formData.hex}
              onChange={handleChange}
              placeholder="#000000"
              pattern="^#[0-9A-Fa-f]{6}$"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors font-mono uppercase"
              required
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">Formato: #RRGGBB (ej: #FF0000)</p>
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
          {isLoading ? 'Guardando...' : (defaultValues ? 'Guardar Cambios' : 'Crear Color')}
        </button>
      </div>
    </form>
  );
}
