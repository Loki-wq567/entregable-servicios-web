import { ReactElement } from 'react';
import { Link } from 'react-router';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { useAuth } from '@/auth/context/auth-context';

interface IAboutTable {
  status: string;
  info: ReactElement | string;
}
type IAboutTables = Array<IAboutTable>;

const About = () => {
  const { user } = useAuth();
  
  const tables: IAboutTables = [
    { status: 'Nombres:', info: user?.empleado?.nombres || user?.nombres || '-' },
    { status: 'Apellidos:', info: user?.empleado?.apellidos || user?.apellidos || '-' },
    { status: 'Rol:', info: user?.rol?.nombre || '-' },
    { status: 'Cargo:', info: user?.empleado?.cargo || user?.cargo || '-' },
    { status: 'Sucursal:', info: user?.empleado?.sucursal?.nombre || '-' },
    { status: 'Dirección:', info: user?.empleado?.direccion || '-' },
    { status: 'DNI:', info: user?.empleado?.dni || '-' },
    {
      status: 'Email:',
      info: user?.email ? (
        <Link to={`mailto:${user.email}`} className="text-foreground hover:text-primary-active">
          {user.email}
        </Link>
      ) : '-',
    },
  ];

  const renderTable = (table: IAboutTable, index: number) => {
    return (
      <TableRow key={index} className="border-0">
        <TableCell className="text-sm text-secondary-foreground py-2">
          {table.status}
        </TableCell>
        <TableCell className="text-sm text-mono py-2">{table.info}</TableCell>
      </TableRow>
    );
  };

  return (
    <Card>
      <CardHeader className="ps-8">
        <CardTitle>About</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableBody>
            {tables.map((table, index) => {
              return renderTable(table, index);
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export { About, type IAboutTable, type IAboutTables };
