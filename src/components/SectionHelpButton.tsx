import { Compass } from 'lucide-react';
import { TourId } from '../lib/guidedTour';

interface SectionHelpButtonProps {
  tourId: TourId;
  onClick: () => void;
  label?: string;
  compact?: boolean;
  className?: string;
}

const SECTION_TITLES: Record<TourId, string> = {
  filtros: 'Ayuda de Filtros',
  'filtros-preferidos': 'Ayuda de Filtros guardados',
  listados: 'Ayuda de Listados',
  anuncio: 'Ayuda de Anuncios',
  'que-me-dira': 'Ayuda de Juego ¿Qué me dirá?',
  agenda: 'Ayuda de Agenda',
  tienda: 'Ayuda de Tienda',
  carrito: 'Ayuda de Carrito',
  pago: 'Ayuda de Pago',
  'guias-recursos': 'Ayuda de Guías y recursos',
  cuenta: 'Ayuda de Mi cuenta',
  'mi-cuenta': 'Ayuda de Panel Mi cuenta',
  verificador: 'Ayuda de Verificador',
  crm: 'Ayuda de CRM',
  'ficha-anuncio': 'Ayuda de Ficha de anuncio',
  hipoteca: 'Ayuda de Calculadora hipotecaria',
  'mis-anuncios': 'Ayuda de Mis anuncios',
  chats: 'Ayuda de Historial de chats',
  tramites: 'Ayuda de Trámites inmobiliarios',
  estadisticas: 'Ayuda de Mis estadísticas',
  tickets: 'Ayuda de Soporte y tickets',
  documentos: 'Ayuda de Contratos y Documentos',
  expedientes: 'Ayuda de Expedientes y archivo documental',
};

export function SectionHelpButton({
  tourId,
  onClick,
  label = 'Ayuda',
  compact = false,
  className = '',
}: SectionHelpButtonProps) {
  const title = label !== 'Ayuda' ? label : SECTION_TITLES[tourId];
  return (
    <button
      type="button"
      data-testid={`section-help-${tourId}`}
      onClick={onClick}
      aria-label={title}
      title={`${SECTION_TITLES[tourId]} · Abrir minirecorrido interactivo`}
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#bfdbfe] bg-[#eff6ff] font-bold text-[#005a91] transition-colors hover:border-[#0073b7] hover:bg-[#dbeafe] hover:text-[#06143d] ${
        compact ? 'h-7 px-2.5 text-[11px]' : 'h-8 px-3 text-xs'
      } ${className}`}
    >
      <Compass className="h-3.5 w-3.5 shrink-0 text-[#0073b7]" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
