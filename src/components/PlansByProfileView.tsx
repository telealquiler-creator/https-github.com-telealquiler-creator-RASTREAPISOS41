import { ArrowLeft, Check } from 'lucide-react';
import type { AppView } from '../types';

interface PlansByProfileViewProps {
  onBackHome: () => void;
  onNavigate: (view: AppView) => void;
}

const PROFILES = [
  {
    id: 'comprador',
    kicker: 'Particular comprador / inquilino',
    title: 'Encuentra antes que nadie sin comisiones',
    priceNote: 'Desde 0,99 € por contacto o acceso en Tienda',
    accent: 'border-[#0b7a4b]',
    ctaLabel: 'Ver opciones en Tienda',
    ctaView: 'tienda' as AppView,
    ctaStyle: 'bg-[#0b7a4b] hover:bg-[#09623d] text-white',
    features: [
      'Acceso directo a teléfonos y WhatsApp de particulares',
      'Filtros avanzados, alertas y dibujo de zona en mapa',
      'Comparador de precios frente a la media del barrio',
      'Planificador «¿Cómo llegar?» y calculadora hipotecaria',
      'Certificado opcional de inquilino solvente',
    ],
  },
  {
    id: 'vendedor',
    kicker: 'Particular vendedor / propietario',
    title: 'Publica gratis o delega con garantías',
    priceNote: 'Publicación gratuita en 3 pasos · Sin exclusividad',
    accent: 'border-[#ff4d36]',
    ctaLabel: 'Publicar anuncio gratis',
    ctaView: 'publicar-gratis' as AppView,
    ctaStyle: 'bg-[#ff4d36] hover:bg-[#e63e28] text-white',
    features: [
      'Alta guiada en 3 pasos con subida de hasta 10 fotos',
      'Tasador «Valora tu casa» con comparables reales',
      'Acceso al tablón «Compradores que buscan»',
      'Opción de delegar venta o alquiler en agencia verificada',
      'Checklists de trámites, arras y contratos',
    ],
  },
  {
    id: 'profesional',
    kicker: 'Profesional / inmobiliaria / captador',
    title: 'Capta y gestiona en una sola plataforma',
    priceNote: 'Tarifa profesional a medida y red comercial',
    accent: 'border-[#0f2342]',
    ctaLabel: 'Solicitar acceso profesional',
    ctaView: 'contactar' as AppView,
    ctaStyle: 'bg-[#0f2342] hover:bg-[#1a3668] text-white',
    features: [
      'CRM comercial, seguimiento de visitas y citas',
      'Filtrado de propietarios particulares y demandas activas',
      'Panel de verificaciones y captación por zonas',
      'Gestión de facturación y comisiones de red',
      'Soporte prioritario y recorridos de equipo',
    ],
  },
];

export function PlansByProfileView({
  onBackHome,
  onNavigate,
}: PlansByProfileViewProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12" data-testid="planes-view">
      <div className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-[#06143d] px-5 py-7 text-white sm:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Volver a inicio</span>
        </button>
        <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          Planes por perfil en RastreaPisos
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-white/80">
          Elige el itinerario que encaja contigo: sin renovaciones automáticas sorpresa ni comisiones ocultas.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {PROFILES.map((p) => (
          <article
            key={p.id}
            className={`flex flex-col justify-between rounded-2xl border-2 bg-white p-6 ${p.accent}`}
          >
            <div>
              <p className="text-xs font-bold text-[#5c6f84]">{p.kicker}</p>
              <h2 className="mt-1 font-display text-xl font-extrabold text-[#06143d]">
                {p.title}
              </h2>
              <p className="mt-2 text-xs font-bold text-[#0f2342]">{p.priceNote}</p>
              <ul className="mt-5 space-y-2.5 border-t border-[#e2e8f0] pt-4 text-sm text-[#334155]">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a4b]" aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onNavigate(p.ctaView)}
              className={`mt-6 h-11 w-full rounded-xl px-4 text-xs font-extrabold transition-colors ${p.ctaStyle}`}
            >
              {p.ctaLabel}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
