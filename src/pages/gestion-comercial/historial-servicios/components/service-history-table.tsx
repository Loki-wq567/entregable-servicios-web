import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface ServiceHistoryTableProps {
  services: any[];
  onEdit?: (service: any) => void;
  onDelete?: (serviceId: string) => void;
}

const getStatusBadge = (estado?: string) => {
  const variants: any = {
    completado: 'default',
    pendiente: 'secondary',
    'en-progreso': 'outline',
  };

  const labels: any = {
    completado: 'Completado',
    pendiente: 'Pendiente',
    'en-progreso': 'En Progreso',
  };

  const status = estado || 'pendiente';
  return (
    <Badge variant={variants[status] || 'secondary'}>
      {labels[status] || 'Desconocido'}
    </Badge>
  );
};

export function ServiceHistoryTable({
  services,
  onEdit,
  onDelete,
}: ServiceHistoryTableProps) {
  if (services.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No hay servicios registrados aún
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Fecha</TableHead>
            <TableHead>Categoría</TableHead>
            <TableHead>Modelo</TableHead>
            <TableHead>Marca</TableHead>
            <TableHead>Proveedor</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {services.map((service) => (
            <TableRow key={service.id}>
              <TableCell className="text-sm">
                {service.fecha || new Date().toLocaleDateString()}
              </TableCell>
              <TableCell className="text-sm">{service.categoria}</TableCell>
              <TableCell className="text-sm">{service.modelo}</TableCell>
              <TableCell className="text-sm">{service.marca}</TableCell>
              <TableCell className="text-sm">{service.proveedor}</TableCell>
              <TableCell>{getStatusBadge(service.estado)}</TableCell>
              <TableCell className="text-right space-x-2">
                {onEdit && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(service)}
                  >
                    Editar
                  </Button>
                )}
                {onDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(service.id)}
                  >
                    Eliminar
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
