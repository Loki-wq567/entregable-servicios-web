// import { Fragment } from 'react';
import { PageMenu } from '@/pages/public-profile';
import { UserHero } from '@/partials/common/user-hero';
import { DropdownMenu9 } from '@/partials/dropdown-menu/dropdown-menu-9';
import { Navbar, NavbarActions } from '@/partials/navbar/navbar';
import {
  EllipsisVertical,
  Luggage,
  Mail,
  // MapPin,
  MessageSquareText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/common/container';
import { ProfileDefaultContent } from '.';
import { useAuth } from '@/auth/context/auth-context';

export function ProfileDefaultPage() {
  const { user } = useAuth();
  
  // Obtener primer nombre y primer apellido desde empleado
  const primerNombre = user?.empleado?.nombres?.split(' ')[0] || user?.nombres?.split(' ')[0] || user?.first_name || '';
  const primerApellido = user?.empleado?.apellidos?.split(' ')[0] || user?.apellidos?.split(' ')[0] || user?.last_name || '';
  const nombreCompleto = `${primerNombre} ${primerApellido}`.trim() || 'Usuario';
  
  const initials = `${primerNombre?.[0] ?? ''}${primerApellido?.[0] ?? ''}`.trim().toUpperCase() || 'U';

  const image = (
    <div className="flex items-center justify-center rounded-full border-3 border-[#11A364] size-[100px] shrink-0 bg-white text-gray-800 text-2xl font-semibold">
      {initials}
    </div>
  );
  return (
    <>
      <UserHero
        name={nombreCompleto}
        image={image}
        info={[
          { label: user?.company_name || 'Empresa', icon: Luggage },
        ]}
      />
      <Container>
        <Navbar>
          <PageMenu />
          <NavbarActions>
            <Button variant="outline" mode="icon">
              <MessageSquareText />
            </Button>
            <DropdownMenu9
              trigger={
                <Button variant="outline" mode="icon">
                  <EllipsisVertical />
                </Button>
              }
            />
          </NavbarActions>
        </Navbar>
      </Container>
      <Container>
        <ProfileDefaultContent />
      </Container>
    </>
  );

}
