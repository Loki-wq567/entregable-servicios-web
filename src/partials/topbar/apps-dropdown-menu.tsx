
import React, { useState, useEffect } from 'react';
import { Store } from 'lucide-react';
import { useAuth } from '@/auth/context/auth-context';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Sucursal {
  id: number;
  nombre: string;
  direccion: string;
  estado: number;
}



function AppsDropdownMenu({ trigger }: { trigger: React.ReactNode }) {
  const { user } = useAuth();
  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [openModal, setOpenModal] = useState(false);
  
  // Handler para click en sucursal
  const handleSucursalClick = (sucursal: Sucursal) => {
    // Aquí puedes hacer lo que necesites con la sucursal seleccionada
    // Por ejemplo, redirigir, mostrar info, etc.
    alert(`Sucursal seleccionada: ${sucursal.nombre}`);
  };


  useEffect(() => {
    const fetchSucursales = async () => {
      setLoading(true);
      setError("");
      try {
        const authCamel = localStorage.getItem('auth-camel');
        const parsedAuth = authCamel ? JSON.parse(authCamel) : null;
        const token = parsedAuth?.accessToken;

        console.log("User object:", user);
        console.log("User sucursalId:", user?.sucursalId);
        console.log("User is_admin:", user?.is_admin);
        console.log("Token from localStorage:", token);

        // Validar sucursalId para usuarios no admin
        const sucursalId = user?.empleado?.sucursal?.id;
        const endpoint = user?.is_admin
          ? "http://localhost:8080/api/v1/sucursal"
          : sucursalId
            ? `http://localhost:8080/api/v1/sucursal/${sucursalId}`
            : null;

        if (!endpoint) {
          setError("No se encontró la sucursal del usuario.");
          setLoading(false);
          return;
        }

        console.log("Fetching from endpoint:", endpoint);

        const response = await fetch(endpoint, {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { "Authorization": `Bearer ${token}` } : {})
          }
        });

        console.log("Response status:", response.status);

        if (!response.ok) {
          throw new Error("Error al obtener sucursales");
        }
        const data = await response.json();
        console.log("Response data:", data);

        // Si no es admin, envuelve el resultado en un array
        const result = Array.isArray(data) ? data : (data.content || data);
        console.log("Result before array conversion:", result);

        const finalResult = Array.isArray(result) ? result : [result];
        console.log("Final result:", finalResult);

        setSucursales(finalResult);
      } catch (err) {
        console.error("Error fetching sucursales:", err);
        setError(err instanceof Error ? err.message : "Error desconocido");
      } finally {
        setLoading(false);
      }
    };
    fetchSucursales();
  }, [user?.is_admin, user?.empleado?.sucursal?.id]);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[220px]">
          <div className="p-4">
            <div style={{ fontWeight: 'bold', fontSize: '15px', color: '#333', marginBottom: 6 }}>
              {user?.is_admin ? 'Top Sucursales' : 'Mi Sucursal'}
            </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 8 }}>
            {loading ? (
              <span style={{ color: '#888', fontSize: 13 }}>Cargando sucursales...</span>
            ) : (
              sucursales.slice(0, 5).map(s => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSucursalClick(s)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '6px 0',
                    background: 'none',
                    border: 'none',
                    width: '100%',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <Store size={18} style={{ color: '#8E8E93' }} />
                  <span style={{ fontSize: 14, color: '#222' }}>{s.nombre}</span>
                </button>
              ))
            )}
            {error && (
              <div style={{ color: 'red', fontSize: '12px', marginTop: '6px' }}>{error}</div>
            )}
          </div>
        </div>
        <div className="grid p-5 border-t border-t-border">
          <Button variant="outline" size="sm" onClick={() => setOpenModal(true)}>
            Ver todas las sucursales
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>

    {/* Modal para todas las sucursales */}
    <Dialog open={openModal} onOpenChange={setOpenModal}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{user?.is_admin ? 'Todas las Sucursales' : 'Mi Sucursal'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {loading ? (
            <p className="text-gray-500 text-sm">Cargando sucursales...</p>
          ) : sucursales.length === 0 ? (
            <p className="text-gray-500 text-sm">No hay sucursales disponibles</p>
          ) : (
            sucursales.map(s => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSucursalClick(s)}
                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors text-left"
              >
                <Store size={20} className="text-gray-600" />
                <div>
                  <p className="font-medium text-gray-900">{s.nombre}</p>
                  <p className="text-sm text-gray-600">{s.direccion}</p>
                </div>
              </button>
            ))
          )}
          {error && (
            <p className="text-red-600 text-sm">{error}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}

export default AppsDropdownMenu;
