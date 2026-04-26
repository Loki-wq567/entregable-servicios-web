
import { Fragment, useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Toolbar, ToolbarActions, ToolbarHeading } from '@/layouts/demo1/components/toolbar';
import { addDays, format } from 'date-fns';
import { CalendarDays } from 'lucide-react';
import { DateRange } from 'react-day-picker';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Container } from '@/components/common/container';
import { Demo1LightSidebarContent } from './';



import { useEffect } from 'react';

export function Demo1LightSidebarPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(2025, 0, 20),
    to: addDays(new Date(2025, 0, 20), 20),
  });
  const [tempDateRange, setTempDateRange] = useState<DateRange | undefined>(date);

  // Mostrar modales solo si sessionStorage.getItem('showMotivation') === 'true'
  const [showMotivational, setShowMotivational] = useState(false);
  const [showBirthday, setShowBirthday] = useState(false);
  const [showMeeting, setShowMeeting] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('showMotivation') === 'true') {
      setShowMotivational(true);
      sessionStorage.removeItem('showMotivation');
    }
  }, []);

  const handleCloseMotivational = () => {
    setShowMotivational(false);
    setShowBirthday(true);
  };
  const handleCloseBirthday = () => {
    setShowBirthday(false);
    setShowMeeting(true);
  };
  const handleCloseMeeting = () => {
    setShowMeeting(false);
  };

  const defaultStartDate = new Date();

  const handleDateRangeReset = () => {
    setTempDateRange(date);
  };
  const handleDateRangeApply = () => {
    setDate(tempDateRange);
    setIsOpen(false);
  };

  return (
    <Fragment>
      {/* Modales motivacionales secuenciales */}
      <Dialog open={showMotivational} onOpenChange={v => v ? setShowMotivational(true) : handleCloseMotivational()}>
        <DialogContent className="max-w-lg w-full border-0 rounded-3xl p-0 overflow-hidden shadow-xl animate-fade-in bg-white">
          <div className="flex flex-col items-center px-10 py-10 relative">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-5 shadow-lg bg-[#11A364]/15 animate-bounce-slow">
              {/* Icono motivacional: Trofeo */}
              <svg className="w-12 h-12 text-[#11A364]" fill="none" viewBox="0 0 48 48" stroke="currentColor">
                <rect x="14" y="8" width="20" height="16" rx="6" fill="#e6f9f0" stroke="#11A364" strokeWidth="2.5" />
                <path d="M24 24v8" stroke="#11A364" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="24" cy="38" r="4" fill="#11A364" />
                <path d="M14 12c-4 0-6 2-6 6 0 4 2 8 6 8" stroke="#11A364" strokeWidth="2" fill="none" />
                <path d="M34 12c4 0 6 2 6 6 0 4-2 8-6 8" stroke="#11A364" strokeWidth="2" fill="none" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-2" style={{ color: '#11A364' }}>¡Motivación para tu día!</h2>
            <div className="w-16 border-b-4 border-[#11A364] rounded mb-6 shadow-sm"></div>
            <div className="text-gray-700 text-lg leading-relaxed text-center drop-shadow-sm">
              ¡Recuerda que cada cliente es una oportunidad para crecer! Tu actitud positiva y dedicación hacen la diferencia. ¡Vamos equipo!
            </div>
          </div>
          <style>
            {`
            @keyframes bounce-slow { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
            .animate-bounce-slow { animation: bounce-slow 2.5s infinite; }
            @keyframes spin-slow { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            .animate-spin-slow { animation: spin-slow 6s linear infinite; }
            @keyframes fade-in { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
            .animate-fade-in { animation: fade-in 0.5s cubic-bezier(.4,0,.2,1) both; }
            `}
          </style>
        </DialogContent>
      </Dialog>
      <Dialog open={showBirthday} onOpenChange={v => v ? setShowBirthday(true) : handleCloseBirthday()}>
        <DialogContent className="max-w-lg w-full border-0 rounded-3xl p-0 overflow-hidden shadow-xl animate-fade-in bg-white">
          <div className="flex flex-col items-center px-10 py-10 relative">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-5 shadow-lg bg-[#11A364]/15 animate-bounce-slow">
              {/* Icono cumpleaños: Pastel */}
              <svg className="w-12 h-12 text-[#11A364]" fill="none" viewBox="0 0 48 48" stroke="currentColor">
                <rect x="10" y="20" width="28" height="14" rx="6" fill="#e6f9f0" stroke="#11A364" strokeWidth="2.5" />
                <ellipse cx="24" cy="20" rx="14" ry="6" fill="#e6f9f0" stroke="#11A364" strokeWidth="2.5" />
                <rect x="22" y="10" width="4" height="10" rx="2" fill="#11A364" />
                <circle cx="24" cy="10" r="2" fill="#FFD700" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-2" style={{ color: '#11A364' }}>¡Cumpleaños de tu cliente!</h2>
            <div className="w-16 border-b-4 border-[#11A364] rounded mb-6 shadow-sm"></div>
            <div className="text-gray-700 text-lg leading-relaxed text-center drop-shadow-sm">
              Recuerda que tu cliente <b>Juan Pérez</b>, quien te compró un celular el 10/01/2025, cumple años el <b>25/01/2026</b>. ¡Aprovecha para felicitarlo y fortalecer la relación!
            </div>
          </div>
          <style>
            {`
            @keyframes bounce-slow { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
            .animate-bounce-slow { animation: bounce-slow 2.5s infinite; }
            @keyframes spin-slow { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            .animate-spin-slow { animation: spin-slow 6s linear infinite; }
            @keyframes fade-in { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
            .animate-fade-in { animation: fade-in 0.5s cubic-bezier(.4,0,.2,1) both; }
            `}
          </style>
        </DialogContent>
      </Dialog>
      <Dialog open={showMeeting} onOpenChange={v => v ? setShowMeeting(true) : handleCloseMeeting()}>
        <DialogContent className="max-w-lg w-full border-0 rounded-3xl p-0 overflow-hidden shadow-xl animate-fade-in bg-white">
          <div className="flex flex-col items-center px-10 py-10 relative">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-5 shadow-lg bg-[#11A364]/15 animate-bounce-slow">
              {/* Icono reunión: Calendario con check */}
              <svg className="w-12 h-12 text-[#11A364]" fill="none" viewBox="0 0 48 48" stroke="currentColor">
                <rect x="8" y="12" width="32" height="24" rx="6" fill="#e6f9f0" stroke="#11A364" strokeWidth="2.5" />
                <rect x="14" y="8" width="4" height="8" rx="2" fill="#11A364" />
                <rect x="30" y="8" width="4" height="8" rx="2" fill="#11A364" />
                <path d="M18 28l6 6 8-10" stroke="#11A364" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-2" style={{ color: '#11A364' }}>Reunión pendiente</h2>
            <div className="w-16 border-b-4 border-[#11A364] rounded mb-6 shadow-sm"></div>
            <div className="text-gray-700 text-lg leading-relaxed text-center drop-shadow-sm">
              Hay una reunión pendiente programada para el <b>28/02/2026</b> a las <b>10:00 a.m.</b>. No olvides asistir y estar preparado.
            </div>
          </div>
          <style>
            {`
            @keyframes bounce-slow { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
            .animate-bounce-slow { animation: bounce-slow 2.5s infinite; }
            @keyframes spin-slow { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            .animate-spin-slow { animation: spin-slow 6s linear infinite; }
            @keyframes fade-in { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
            .animate-fade-in { animation: fade-in 0.5s cubic-bezier(.4,0,.2,1) both; }
            `}
          </style>
        </DialogContent>
      </Dialog>
      {/* ...contenido dashboard... */}
      <Container>
        <Toolbar>
          <ToolbarHeading
            title="Dashboard"
            description="Central Hub for Personal Customization"
          />
          <ToolbarActions>
            <Popover open={isOpen} onOpenChange={setIsOpen}>
              <PopoverTrigger asChild>
                <Button id="date" variant="outline">
                  <CalendarDays size={16} className="me-0.5" />
                  {date?.from ? (
                    date.to ? (
                      <>
                        {format(date.from, 'LLL dd, y')} -{' '}
                        {format(date.to, 'LLL dd, y')}
                      </>
                    ) : (
                      format(date.from, 'LLL dd, y')
                    )
                  ) : (
                    <span>Pick a date range</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={tempDateRange?.from || defaultStartDate}
                  selected={tempDateRange}
                  onSelect={setTempDateRange}
                  numberOfMonths={2}
                />
                <div className="flex items-center justify-end gap-1.5 border-t border-border p-3">
                  <Button variant="outline" onClick={handleDateRangeReset}>
                    Reset
                  </Button>
                  <Button onClick={handleDateRangeApply}>Apply</Button>
                </div>
              </PopoverContent>
            </Popover>
          </ToolbarActions>
        </Toolbar>
      </Container>
      <Container>
        <Demo1LightSidebarContent />
      </Container>
    </Fragment>
  );
}
