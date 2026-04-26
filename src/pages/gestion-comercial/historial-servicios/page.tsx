import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ServiceHistoryTable } from './components/service-history-table';
import { RegisterServiceFormComponent } from './components/register-service-form';

function HistorialServiciosPage() {
  // Estado para modal y búsqueda (lógica real se conecta después)
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  // Valores visuales de ejemplo para los cards (luego se conectará el backend)
  const totalVentas = 3370;
  const totalEfectivo = 1200;
  const totalNoEfectivo = 2170;
  const porcentajeVentas = 12;
  const porcentajeEfectivo = 8;
  const porcentajeNoEfectivo = 5;
  // Datos de ejemplo para la tabla
  const servicios = [
    {
      id: 1,
      fecha: '2024-01-01',
      categoria: 'Mantenimiento',
      modelo: 'Modelo X',
      marca: 'Marca Y',
      proveedor: 'Proveedor Z',
      estado: 'completado',
    },
  ];
  const filteredServicios = servicios.filter(s =>
    s.categoria.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.modelo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.marca.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.proveedor.toLowerCase().includes(searchTerm.toLowerCase())
  );
  return (
    <div className="max-w-7xl mx-auto pt-4 px-4 sm:px-6 lg:px-8">
      {/* Encabezado */}
      <div className="mb-8">
        <div className="flex items-end justify-between">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">Historial de Servicios</h1>
            <p className="text-gray-500 text-sm mt-3">Administra los servicios registrados en el sistema</p>
          </div>
        </div>
      </div>

      {/* Cards tipo dashboard personalizados y dinámicos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {/* Card Total Ventas Mejorado */}
        <div className="relative border border-yellow-400 rounded-2xl bg-white shadow-xl p-7 flex flex-col justify-between overflow-hidden">
          <span className="absolute top-4 right-4 z-10">
            <span className="bg-green-100 text-green-700 text-xs font-semibold px-2 py-1 rounded">+{porcentajeVentas}%</span>
          </span>
          <div className="flex items-center gap-3 mb-2">
            <span className="inline-flex items-center justify-center rounded-full bg-yellow-100 text-yellow-600 w-10 h-10 shadow group-hover:scale-110 transition-transform">
              {/* Icono de ventas: carrito */}
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M6 6h15l-1.5 9h-13z" stroke="currentColor" strokeWidth="2"/><circle cx="9" cy="20" r="1" fill="currentColor"/><circle cx="18" cy="20" r="1" fill="currentColor"/></svg>
            </span>
            <span className="text-3xl font-bold text-mono text-foreground">S/ {totalVentas.toLocaleString()}</span>
          </div>
          <div className="text-base font-medium text-yellow-700 mb-2">Total Ventas</div>
          <div className="border-b border-yellow-100 mb-2"></div>
          <div className="text-sm text-gray-700">Última semana: <span className="font-semibold">S/3,010</span></div>
        </div>
        {/* Card Total Efectivo Mejorado */}
        <div className="relative border border-green-400 rounded-2xl bg-white shadow-xl p-7 flex flex-col justify-between overflow-hidden">
          <span className="absolute top-4 right-4 z-10">
            <span className="bg-green-100 text-green-700 text-xs font-semibold px-2 py-1 rounded">+{porcentajeEfectivo}%</span>
          </span>
          <div className="flex items-center gap-3 mb-2">
            <span className="inline-flex items-center justify-center rounded-full bg-green-100 text-green-600 w-10 h-10 shadow group-hover:scale-110 transition-transform">
              {/* Icono de efectivo: billete */}
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="10" rx="2" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="2" stroke="currentColor" strokeWidth="2"/><path d="M7 7v2M17 7v2M7 17v-2M17 17v-2" stroke="currentColor" strokeWidth="2"/></svg>
            </span>
            <span className="text-3xl font-bold text-mono text-foreground">S/ {totalEfectivo.toLocaleString()}</span>
          </div>
          <div className="text-base font-medium text-green-700 mb-2">Total Efectivo</div>
          <div className="border-b border-green-100 mb-2"></div>
          <div className="text-sm text-gray-700">Última semana: <span className="font-semibold">S/1,000</span></div>
        </div>
        {/* Card Total No Efectivo Mejorado */}
        <div className="relative border border-violet-400 rounded-2xl bg-white shadow-xl p-7 flex flex-col justify-between overflow-hidden">
          <span className="absolute top-4 right-4 z-10">
            <span className="bg-green-100 text-green-700 text-xs font-semibold px-2 py-1 rounded">+{porcentajeNoEfectivo}%</span>
          </span>
          <div className="flex items-center gap-3 mb-2">
            <span className="inline-flex items-center justify-center rounded-full bg-violet-100 text-violet-600 w-10 h-10 shadow group-hover:scale-110 transition-transform">
              {/* Icono de no efectivo: tarjeta */}
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="10" rx="2" stroke="currentColor" strokeWidth="2"/><path d="M3 10h18" stroke="currentColor" strokeWidth="2"/><rect x="7" y="14" width="2" height="2" rx="0.5" fill="currentColor"/></svg>
            </span>
            <span className="text-3xl font-bold text-mono text-foreground">S/ {totalNoEfectivo.toLocaleString()}</span>
          </div>
          <div className="text-base font-medium text-violet-700 mb-2">Total No Efectivo</div>
          <div className="border-b border-violet-100 mb-2"></div>
          <div className="text-sm text-gray-700">Última semana: <span className="font-semibold">S/2,010</span></div>
        </div>
      </div>
      {/* Lista de Servicios */}
      <Card className="shadow-lg border border-gray-200 rounded-xl overflow-hidden mb-8">
        <div className="bg-gray-50 border-b p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="mb-4 md:mb-0">
            <h2 className="text-xl font-bold text-gray-900">Lista de Servicios</h2>
            <p className="text-gray-600 text-sm mt-1">
              {filteredServicios.length} servicios registrados
            </p>
          </div>
          <div className="flex flex-col md:flex-row gap-3 md:items-center">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar servicio..."
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
            />
            <Button
              className="bg-[#11A364] hover:bg-[#0e8e54] text-white font-semibold px-6 py-2 rounded-lg shadow hover:shadow-lg transition-all duration-200"
              onClick={() => setOpen(true)}
              title="Registra un nuevo servicio en el sistema"
            >
              Registrar Servicio
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <ServiceHistoryTable services={filteredServicios} />
        </div>
      </Card>

      {/* Modal de creación/edición de servicio */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl w-full">
          <DialogHeader>
            <DialogTitle>Registrar Servicio</DialogTitle>
            <DialogDescription>Registra un nuevo servicio en el sistema</DialogDescription>
          </DialogHeader>
          <RegisterServiceFormComponent onSubmit={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default HistorialServiciosPage;
