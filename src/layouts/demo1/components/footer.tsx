import { useState } from 'react';
import { generalSettings } from '@/config/general.config';
import { Container } from '@/components/common/container';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader } from '@/components/ui/dialog';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const [missionOpen, setMissionOpen] = useState(false);
  const [visionOpen, setVisionOpen] = useState(false);

  return (
    <footer className="footer">
      <Container>
        <div className="flex flex-col md:flex-row justify-center md:justify-between items-center gap-3 py-5">
          <div className="flex order-2 md:order-1  gap-2 font-normal text-sm">
            <span className="text-muted-foreground">{currentYear} &copy; Maczanita</span>
          </div>
          <nav className="flex order-1 md:order-2 gap-4 font-normal text-sm text-muted-foreground">
            <button
              className="hover:text-primary transition-colors font-semibold focus:outline-none"
              onClick={() => setMissionOpen(true)}
              style={{ background: 'none', border: 'none', padding: 0, margin: 0, cursor: 'pointer' }}
              type="button"
            >
              Misión
            </button>
            <button
              className="hover:text-primary transition-colors font-semibold focus:outline-none"
              onClick={() => setVisionOpen(true)}
              style={{ background: 'none', border: 'none', padding: 0, margin: 0, cursor: 'pointer' }}
              type="button"
            >
              Visión
            </button>
                  <Dialog open={visionOpen} onOpenChange={setVisionOpen}>
                      <DialogContent className="max-w-lg w-full border-0 rounded-3xl p-0 overflow-hidden shadow-xl animate-fade-in bg-white">
                      <div className="flex flex-col items-center px-10 py-10 relative">
                        <div className="w-20 h-20 rounded-full flex items-center justify-center mb-5 shadow-lg bg-[#11A364]/15 animate-bounce-slow">
                          <svg className="w-10 h-10 text-[#11A364] animate-spin-slow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <circle cx="12" cy="12" r="10" stroke="#11A364" strokeWidth="2" fill="#e6f9f0" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3" />
                          </svg>
                        </div>
                        <h2 className="text-3xl font-extrabold mb-2 tracking-tight" style={{ color: '#11A364', letterSpacing: '-0.02em' }}>Visión</h2>
                        <div className="w-16 border-b-4 border-[#11A364] rounded mb-6 shadow-sm"></div>
                        <div className="text-gray-700 text-lg leading-relaxed text-center drop-shadow-sm">
                          Nuestra visión es liderar el sector de reparación de dispositivos móviles en nuestro país, destacándonos por la excelencia en el servicio al cliente, la calidad de nuestros productos y la solidez de nuestras garantías. Aspiramos a expandir nuestra presencia a nivel nacional e internacional, estableciendo una cadena de tiendas que refleje nuestro compromiso con la honestidad, la responsabilidad, la dedicación y un servicio excepcional.
                        </div>
                      </div>
                      <style jsx>{`
                        @keyframes bounce-slow {
                          0%, 100% { transform: translateY(0); }
                          50% { transform: translateY(-10px); }
                        }
                        .animate-bounce-slow { animation: bounce-slow 2.5s infinite; }
                        @keyframes spin-slow {
                          0% { transform: rotate(0deg); }
                          100% { transform: rotate(360deg); }
                        }
                        .animate-spin-slow { animation: spin-slow 6s linear infinite; }
                        @keyframes fade-in {
                          from { opacity: 0; transform: scale(0.96); }
                          to { opacity: 1; transform: scale(1); }
                        }
                        .animate-fade-in { animation: fade-in 0.5s cubic-bezier(.4,0,.2,1) both; }
                      `}</style>
                    </DialogContent>
                  </Dialog>
          </nav>
        </div>
        <Dialog open={missionOpen} onOpenChange={setMissionOpen}>
           <DialogContent className="max-w-lg w-full border-0 rounded-3xl p-0 overflow-hidden shadow-xl animate-fade-in bg-white">
            <div className="flex flex-col items-center px-10 py-10 relative">
              <div className="w-20 h-20 rounded-full flex items-center justify-center mb-5 shadow-lg bg-[#11A364]/15 animate-bounce-slow">
                <svg className="w-10 h-10 text-[#11A364] animate-spin-slow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <circle cx="12" cy="12" r="10" stroke="#11A364" strokeWidth="2" fill="#e6f9f0" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m4 0h-1V8h-1m-4 0h1v4h1m-4 0h1v4h1" />
                </svg>
              </div>
              <h2 className="text-3xl font-extrabold mb-2 tracking-tight" style={{ color: '#11A364', letterSpacing: '-0.02em' }}>Misión</h2>
              <div className="w-16 border-b-4 border-[#11A364] rounded mb-6 shadow-sm"></div>
              <div className="text-gray-700 text-lg leading-relaxed text-center drop-shadow-sm">
                Nuestra misión es ofrecer soluciones de alta calidad para dispositivos móviles y productos confiables con garantía. Nos esforzamos por construir relaciones duraderas con nuestros clientes, brindando un servicio excepcional y guiándonos por nuestros valores fundamentales de honestidad, compromiso y dedicación al servicio.
              </div>
            </div>
            <style jsx>{`
              @keyframes bounce-slow {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-10px); }
              }
              .animate-bounce-slow { animation: bounce-slow 2.5s infinite; }
              @keyframes spin-slow {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
              .animate-spin-slow { animation: spin-slow 6s linear infinite; }
              @keyframes fade-in {
                from { opacity: 0; transform: scale(0.96); }
                to { opacity: 1; transform: scale(1); }
              }
              .animate-fade-in { animation: fade-in 0.5s cubic-bezier(.4,0,.2,1) both; }
            `}</style>
          </DialogContent>
        </Dialog>
      </Container>
    </footer>
  );
}
