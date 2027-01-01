import { useState } from 'react';
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Layers,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react';
import firstIconImg from '../assets/images/rastreapisos_first_icon_1798742514509.jpg';
import { StoreTariffsBand } from './StoreTariffsBand';
import { PageMotionWrapper } from './PageMotionWrapper';
import type { AppView } from '../types';

const YOUTUBE_PROOF_IMAGE = '/assets/aistudio/image_d11092c3.png';
const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@pisoparticular7815';
const SERANKING_PROOF_IMAGE = '/assets/aistudio/image_43de4f3b.png';
const SERANKING_URL = 'https://seranking.com/';

interface RastreaPisosHistoryViewProps {
  onNavigate: (view: AppView) => void;
}

const HISTORY_MILESTONES = [
  {
    step: '01',
    title: 'La primera idea y el primer icono',
    description:
      'Todo nació con un objetivo simple: ayudar a las personas a encontrar piso directo de particulares sin perder horas ni pagar comisiones innecesarias. Aquella lupa azul con el ojo verde reflejaba nuestra misión desde el primer día: mirar donde otros no miran.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'De búsqueda manual a rastreo multipor­tal',
    description:
      'Con la experiencia en Valencia dimos el salto de revisar anuncios a mano a unificar oportunidades procedentes de los principales portales, eliminando duplicados y separando particulares reales de agencias encubiertas.',
    icon: Layers,
  },
  {
    step: '03',
    title: 'Equipo local de House Finders y verificación',
    description:
      'Sumamos profesionales en Gran Vía Marqués del Turia (Valencia), verificación real de anuncios, soporte por WhatsApp y herramientas de seguimiento para que cada cliente tome decisiones con seguridad.',
    icon: ShieldCheck,
  },
  {
    step: '04',
    title: 'Una plataforma en evolución constante',
    description:
      'Hoy RastreaPisos combina tecnología, criterio humano y una comunidad de clientes que nos valora con 4,5 estrellas en Google Reseñas, mientras seguimos trabajando cada día hacia las cinco estrellas.',
    icon: Sparkles,
  },
] as const;

export function RastreaPisosHistoryView({ onNavigate }: RastreaPisosHistoryViewProps) {
  const [zoomImage, setZoomImage] = useState<{ src: string; alt: string } | null>(null);

  return (
    <PageMotionWrapper testId="rastreapisos-history-view" className="bg-white text-[#06143d]">
      {/* Hero showcasing the original first icon */}
      <section className="border-b border-[#e2e8f0] bg-gradient-to-b from-white via-white to-[#f3f6fd] py-14 lg:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-[#ff4d36]">Nuestros orígenes</p>
            <h1 className="mt-2 text-[clamp(2.3rem,4.5vw,3.9rem)] leading-[1.06] font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
              Historia de RastreaPisos.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4f6278]">
              Antes del diseño actual y de las herramientas de rastreo inteligente,{' '}
              <strong className="font-bold text-[#06143d]">RastreaPisos comenzó con esta lupa</strong>:
              un ojo atento buscando oportunidades reales de vivienda para que encontrar piso fuera
              más transparente, rápido y directo.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('que-es')}
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#ff4d36] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e13c26]"
              >
                <span>¿Qué es RastreaPisos?</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('equipo-valencia')}
                className="inline-flex h-11 items-center whitespace-nowrap rounded-lg border border-[#cbd5e1] bg-white px-5 text-sm font-bold text-[#06143d] transition-colors hover:border-[#06143d]"
              >
                Conoce al Equipo Internacional
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="mx-auto max-w-sm rounded-3xl border border-[#e2e8f0] bg-white p-8 text-center shadow-sm">
              <img
                src={firstIconImg}
                alt="Primer icono histórico de RastreaPisos: lupa azul con ojo verde"
                className="mx-auto h-48 w-48 rounded-2xl object-contain"
              />
              <p className="mt-5 text-xs font-extrabold tracking-[0.12em] text-[#2541ff] uppercase">
                Primer icono original
              </p>
              <p className="mt-1.5 text-sm text-[#4f6278]">
                La lupa azul con el ojo verde que marcó el nacimiento de RastreaPisos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Origin manifesto: why RastreaPisos was born */}
      <section className="border-b border-[#e2e8f0] bg-[#06143d] py-14 text-white lg:py-18">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-[#ff6b57]">
              Pioneros en búsqueda directa de particulares
            </p>
            <h2 className="mt-2 text-[clamp(1.9rem,3.4vw,2.75rem)] leading-tight font-extrabold tracking-tight text-white [text-wrap:balance]">
              ¿Por qué nació RastreaPisos? Porque alguien tenía que inventarlo.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#cbd5e1]">
              Fuimos pioneros en ayudar a las personas a encontrar su hogar porque los portales
              inmobiliarios no ofrecían un filtro real de particulares y buscar vivienda exigía
              invertir demasiado tiempo frente a anuncios mezclados y desactualizados.
            </p>
          </div>

          <div className="mt-9 grid gap-5 md:grid-cols-2">
            <article className="rounded-2xl border border-white/15 bg-white/5 p-6">
              <p className="font-mono text-xs font-extrabold tracking-[0.12em] text-[#ff6b57] uppercase">
                En alquiler
              </p>
              <h3 className="mt-2 text-lg font-extrabold text-white">
                Cuando lograbas encontrarlo, ya estaba reservado
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#cbd5e1]">
                Sin un filtro exclusivo de particulares, había que revisar decenas de anuncios uno
                a uno. Para cuando conseguías localizar al propietario y llamar, el piso ya se
                había reservado y estaban a punto de retirar el anuncio.
              </p>
            </article>

            <article className="rounded-2xl border border-white/15 bg-white/5 p-6">
              <p className="font-mono text-xs font-extrabold tracking-[0.12em] text-[#8fa4ff] uppercase">
                En compra
              </p>
              <h3 className="mt-2 text-lg font-extrabold text-white">
                Los particulares quedaban ocultos bajo las exclusivas
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#cbd5e1]">
                Los pisos de particulares no aparecían en las primeras posiciones porque iban
                bajando día tras día frente a muchísimas agencias que pagan a los portales por
                posicionar arriba los inmuebles que gestionan en exclusiva.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Evolution comparison: 1st icon -> 2nd logo -> Current logo */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-18">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[clamp(1.8rem,3.2vw,2.6rem)] leading-tight font-extrabold tracking-tight text-[#06143d]">
            Evolución de nuestra identidad visual
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#4f6278]">
            Desde el primer icono hasta la marca actual, la lupa siempre ha sido el corazón de
            RastreaPisos: ver antes y con claridad las mejores viviendas disponibles.
          </p>
        </div>

        <div className="mt-10 grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {/* 01 · First icon */}
          <div className="flex flex-col items-center rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-5 text-center">
            <span className="font-mono text-[10.5px] font-extrabold tracking-[0.12em] text-[#2541ff] uppercase">
              01 · Primer icono
            </span>
            <div className="mt-4 flex h-24 items-center justify-center">
              <img
                src={firstIconImg}
                alt="Primer icono de RastreaPisos: lupa azul con ojo verde"
                className="h-20 w-20 rounded-xl object-contain mix-blend-multiply"
              />
            </div>
            <h3 className="mt-3 text-sm font-extrabold text-[#06143d]">
              Lupa con ojo verde
            </h3>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#4f6278]">
              El icono original que simbolizaba observar de cerca cada anuncio particular.
            </p>
          </div>

          {/* 02 · First full wordmark logo (RastreaPisos.com) */}
          <div className="flex flex-col items-center rounded-2xl border border-[#e2e8f0] bg-white p-5 text-center shadow-xs">
            <span className="font-mono text-[10.5px] font-extrabold tracking-[0.12em] text-[#1484cb] uppercase">
              02 · Primer logo
            </span>
            <div className="mt-4 flex h-24 w-full items-center justify-center">
              <div
                className="inline-flex items-center justify-center whitespace-nowrap select-none"
                role="img"
                aria-label="Primer logo RastreaPisos.com con lupa azul y ojo verde en la letra o"
              >
                <span
                  className="text-[17px] leading-none font-black tracking-tight text-[#1484cb]"
                  style={{ fontFamily: "Impact, 'Arial Narrow', sans-serif" }}
                >
                  Rastrea
                </span>
                <span
                  className="text-[17px] leading-none font-black tracking-tight text-[#ed7b3a]"
                  style={{ fontFamily: "Impact, 'Arial Narrow', sans-serif" }}
                >
                  Pis
                </span>
                <img
                  src={firstIconImg}
                  alt=""
                  aria-hidden="true"
                  className="-mx-0.5 h-6 w-6 shrink-0 object-contain mix-blend-multiply"
                />
                <span
                  className="text-[17px] leading-none font-black tracking-tight text-[#ed7b3a]"
                  style={{ fontFamily: "Impact, 'Arial Narrow', sans-serif" }}
                >
                  s
                </span>
                <span
                  className="ml-0.5 self-end pb-0.5 text-[9.5px] leading-none font-black text-[#1484cb]"
                  style={{ fontFamily: "Impact, 'Arial Narrow', sans-serif" }}
                >
                  .com
                </span>
              </div>
            </div>
            <h3 className="mt-3 text-sm font-extrabold text-[#06143d]">
              RastreaPisos.com
            </h3>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#4f6278]">
              Primer logotipo completo integrando la lupa verde como la «o».
            </p>
          </div>

          {/* 03 · Second minimalist icon */}
          <div className="flex flex-col items-center rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-5 text-center">
            <span className="font-mono text-[10.5px] font-extrabold tracking-[0.12em] text-[#2c88c9] uppercase">
              03 · Segundo icono
            </span>
            <div className="mt-4 flex h-24 items-center justify-center">
              <svg
                viewBox="0 0 110 120"
                className="h-20 w-20"
                role="img"
                aria-label="Segundo icono de RastreaPisos: lupa azul minimalista con ojo lineal"
              >
                <g transform="translate(46, 46)">
                  <line
                    x1="20"
                    y1="26"
                    x2="34"
                    y2="46"
                    stroke="#2c88c9"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  <line
                    x1="31"
                    y1="42"
                    x2="45"
                    y2="62"
                    stroke="#2c88c9"
                    strokeWidth="16"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="33"
                    fill="#ffffff"
                    stroke="#2c88c9"
                    strokeWidth="6.5"
                  />
                  <path
                    d="M-22 0 C-11 -16, 11 -16, 22 0 C11 16, -11 16, -22 0 Z"
                    fill="none"
                    stroke="#2c88c9"
                    strokeWidth="2.8"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="11"
                    fill="none"
                    stroke="#2c88c9"
                    strokeWidth="2.4"
                  />
                  <circle cx="0" cy="0" r="5" fill="#2c88c9" />
                </g>
              </svg>
            </div>
            <h3 className="mt-3 text-sm font-extrabold text-[#06143d]">
              Lupa lineal azul
            </h3>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#4f6278]">
              Trazo plano monocromático más limpio y reconocible en móvil.
            </p>
          </div>

          {/* 04 · Second minimalist logo */}
          <div className="flex flex-col items-center rounded-2xl border border-[#e2e8f0] bg-white p-5 text-center shadow-xs">
            <span className="font-mono text-[10.5px] font-extrabold tracking-[0.12em] text-[#ec7a44] uppercase">
              04 · Segundo logo
            </span>
            <div className="mt-4 flex h-24 w-full items-center justify-center">
              <svg
                viewBox="0 0 360 110"
                className="h-auto w-full max-w-[175px]"
                role="img"
                aria-label="Segundo logo de RastreaPisos en azul y naranja con lupa y ojo lineal azul"
              >
                <text
                  x="6"
                  y="68"
                  fill="#2589c9"
                  fontFamily="Impact, 'Arial Narrow', sans-serif"
                  fontSize="56"
                  fontWeight="700"
                  letterSpacing="-1"
                >
                  Rastrea
                </text>
                <text
                  x="193"
                  y="68"
                  fill="#ec7a44"
                  fontFamily="Impact, 'Arial Narrow', sans-serif"
                  fontSize="56"
                  fontWeight="700"
                  letterSpacing="-1"
                >
                  Pis
                </text>
                <g transform="translate(279, 49)">
                  <line
                    x1="12"
                    y1="18"
                    x2="24"
                    y2="37"
                    stroke="#2589c9"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <line
                    x1="21"
                    y1="32"
                    x2="31"
                    y2="48"
                    stroke="#2589c9"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="21"
                    fill="#ffffff"
                    stroke="#2589c9"
                    strokeWidth="4.5"
                  />
                  <path
                    d="M-14 0 C-7 -10, 7 -10, 14 0 C7 10, -7 10, -14 0 Z"
                    fill="none"
                    stroke="#2589c9"
                    strokeWidth="2.4"
                  />
                  <circle cx="0" cy="0" r="5" fill="#2589c9" />
                  <circle cx="-1.5" cy="-1.5" r="1.6" fill="#ffffff" />
                </g>
                <text
                  x="306"
                  y="68"
                  fill="#ec7a44"
                  fontFamily="Impact, 'Arial Narrow', sans-serif"
                  fontSize="56"
                  fontWeight="700"
                  letterSpacing="-1"
                >
                  s
                </text>
              </svg>
            </div>
            <h3 className="mt-3 text-sm font-extrabold text-[#06143d]">
              Línea azul y naranja
            </h3>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#4f6278]">
              El segundo icono integrado dentro de la palabra RastreaPisos.
            </p>
          </div>

          {/* 05 · Third icon (navy magnifying glass + coral house with keyhole) */}
          <div className="flex flex-col items-center rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-5 text-center">
            <span className="font-mono text-[10.5px] font-extrabold tracking-[0.12em] text-[#06143d] uppercase">
              05 · Tercer icono
            </span>
            <div className="mt-4 flex h-24 items-center justify-center">
              <svg
                viewBox="0 0 110 120"
                className="h-20 w-20"
                role="img"
                aria-label="Tercer icono de RastreaPisos: lupa azul marino con casa coral y cerradura"
              >
                {/* Handle */}
                <path
                  d="M64 78 L80 78 L88 108 L64 108 Z"
                  fill="#06143d"
                  transform="rotate(-12 72 90)"
                />
                {/* Outer navy lens ring */}
                <circle
                  cx="48"
                  cy="48"
                  r="38"
                  fill="#ffffff"
                  stroke="#06143d"
                  strokeWidth="12"
                />
                {/* Coral house */}
                <path
                  d="M48 26 L70 45 H64 V64 H32 V45 H26 Z"
                  fill="#ff4d36"
                />
                {/* White keyhole */}
                <circle cx="48" cy="48" r="5" fill="#ffffff" />
                <path d="M45 50 H51 L52.5 59 H43.5 Z" fill="#ffffff" />
              </svg>
            </div>
            <h3 className="mt-3 text-sm font-extrabold text-[#06143d]">
              Lupa con casa y llave
            </h3>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#4f6278]">
              Paso al azul marino y coral con la casa y la cerradura en el centro.
            </p>
          </div>

          {/* 06 · Current logo */}
          <div className="flex flex-col items-center rounded-2xl border border-[#dce3ec] bg-white p-5 text-center shadow-xs">
            <span className="font-mono text-[10.5px] font-extrabold tracking-[0.12em] text-[#ff4d36] uppercase">
              06 · Logo actual
            </span>
            <div className="mt-4 flex h-24 items-center justify-center">
              <img
                src="/assets/aistudio/image_99db041c.png"
                alt="Logo actual de RastreaPisos"
                className="h-10 w-auto object-contain"
              />
            </div>
            <h3 className="mt-3 text-sm font-extrabold text-[#06143d]">RastreaPisos hoy</h3>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#4f6278]">
              Plataforma multipor­tal con verificación, alertas y equipo House Finder.
            </p>
          </div>
        </div>
      </section>

      {/* YouTube 14-year historical proof */}
      <section className="border-t border-[#e2e8f0] bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-sm font-semibold text-[#ff4d36]">
                Archivo público en YouTube
              </p>
              <h2 className="mt-2 text-[clamp(1.85rem,3.2vw,2.65rem)] leading-tight font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
                14 años demostrando nuestra trayectoria en España
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#4f6278]">
                Una búsqueda directa por{' '}
                <strong className="font-bold text-[#06143d]">«rastreapisos»</strong> en YouTube
                conserva nuestros primeros videotutoriales publicados hace más de una década,
                acreditando que somos el buscador de inmuebles de particulares más antiguo del
                mercado en España.
              </p>

              <div className="mt-6 space-y-3">
                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#ff4d36] uppercase">
                      Hace 14 años
                    </span>
                    <span className="font-mono text-xs font-bold text-[#64748b] tabular-nums">
                      18:45 · 650 vistas
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-[#06143d]">
                    COMO FUNCIONA RASTREAPISOS (Versión de Escritorio)
                  </p>
                  <p className="mt-0.5 text-xs text-[#4f6278]">
                    Canal <strong className="text-[#06143d]">ratreapisos</strong> · Con nuestro
                    primer icono de la lupa y el ojo verde.
                  </p>
                </div>

                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#2541ff] uppercase">
                      Hace 12 años
                    </span>
                    <span className="font-mono text-xs font-bold text-[#64748b] tabular-nums">
                      34:18 · 541 vistas
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-[#06143d]">
                    ¿Cómo utilizar correctamente RastreaPisos.com?
                  </p>
                  <p className="mt-0.5 text-xs text-[#4f6278]">
                    Canal <strong className="text-[#06143d]">pisoparticular</strong> · Guía
                    completa de búsqueda de vivienda particular.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={YOUTUBE_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="history-youtube-channel-link"
                  className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg bg-[#06143d] px-4 text-xs font-bold text-white transition-colors hover:bg-[#ff4d36]"
                >
                  <span>Ver canal en YouTube</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    setZoomImage({
                      src: YOUTUBE_PROOF_IMAGE,
                      alt: 'Captura ampliada de YouTube con el vídeo de RastreaPisos publicado hace 14 años',
                    })
                  }
                  className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg border border-[#cbd5e1] bg-white px-4 text-xs font-bold text-[#06143d] transition-colors hover:border-[#06143d]"
                >
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ampliar captura</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <button
                type="button"
                onClick={() =>
                  setZoomImage({
                    src: YOUTUBE_PROOF_IMAGE,
                    alt: 'Captura ampliada de YouTube con el vídeo de RastreaPisos publicado hace 14 años',
                  })
                }
                aria-label="Ampliar captura histórica de YouTube de RastreaPisos"
                className="group relative block w-full overflow-hidden rounded-2xl border border-[#dce3ec] bg-[#f8fafc] text-left shadow-sm transition-all hover:border-[#ff4d36]"
              >
                <img
                  src={YOUTUBE_PROOF_IMAGE}
                  alt="Captura de YouTube buscando rastreapisos que muestra vídeos publicados hace 14 años y hace 12 años"
                  className="aspect-[16/9] w-full object-cover object-top"
                />
                <div className="flex items-center justify-between gap-3 border-t border-[#e2e8f0] bg-white px-4 py-2.5 text-xs text-[#4f6278]">
                  <span className="truncate font-semibold text-[#06143d]">
                    Captura real de resultados en YouTube («rastreapisos»)
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-bold text-[#ff4d36] group-hover:underline">
                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ampliar</span>
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SE Ranking domain age proof (registered 3 Aug 2011) */}
      <section className="border-t border-[#e2e8f0] bg-[#f8fafc] py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-7">
              <button
                type="button"
                onClick={() =>
                  setZoomImage({
                    src: SERANKING_PROOF_IMAGE,
                    alt: 'Captura ampliada de SE Ranking verificando que rastreapisos.com fue registrado el 3 de agosto de 2011',
                  })
                }
                aria-label="Ampliar captura de antigüedad del dominio rastreapisos.com en SE Ranking"
                className="group relative block w-full overflow-hidden rounded-2xl border border-[#dce3ec] bg-white text-left shadow-sm transition-all hover:border-[#2541ff]"
              >
                <img
                  src={SERANKING_PROOF_IMAGE}
                  alt="Resultado de SE Ranking mostrando rastreapisos.com creado el 3 ago 2011 con más de 15 años de antigüedad"
                  className="aspect-[16/9] w-full object-cover object-top"
                />
                <div className="flex items-center justify-between gap-3 border-t border-[#e2e8f0] bg-white px-4 py-2.5 text-xs text-[#4f6278]">
                  <span className="truncate font-semibold text-[#06143d]">
                    Verificación pública en SE Ranking («rastreapisos.com»)
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-bold text-[#2541ff] group-hover:underline">
                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ampliar</span>
                  </span>
                </div>
              </button>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-5">
              <p className="text-sm font-semibold text-[#2541ff]">
                Antigüedad verificada del dominio
              </p>
              <h2 className="mt-2 text-[clamp(1.85rem,3.2vw,2.65rem)] leading-tight font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
                Dominio registrado el 3 de agosto de 2011
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#4f6278]">
                Cualquier comprobación independiente de antigüedad en{' '}
                <strong className="font-bold text-[#06143d]">SE Ranking</strong> confirma que{' '}
                <strong className="font-bold text-[#06143d]">rastreapisos.com</strong> lleva
                registrado de forma continua desde{' '}
                <strong className="font-bold text-[#06143d]">2011</strong>, sumando más de 15 años
                de historia al servicio de particulares.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
                  <p className="text-[11px] font-bold tracking-wide text-[#64748b] uppercase">
                    Creación
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-[#06143d] tabular-nums">
                    3 ago 2011
                  </p>
                </div>
                <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
                  <p className="text-[11px] font-bold tracking-wide text-[#64748b] uppercase">
                    Edad verificada
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-[#2541ff] tabular-nums">
                    +15 años
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={SERANKING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="history-seranking-link"
                  className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg bg-[#2541ff] px-4 text-xs font-bold text-white transition-colors hover:bg-[#06143d]"
                >
                  <span>Comprobar en SE Ranking</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    setZoomImage({
                      src: SERANKING_PROOF_IMAGE,
                      alt: 'Captura ampliada de SE Ranking verificando que rastreapisos.com fue registrado el 3 de agosto de 2011',
                    })
                  }
                  className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg border border-[#cbd5e1] bg-white px-4 text-xs font-bold text-[#06143d] transition-colors hover:border-[#06143d]"
                >
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ampliar captura</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Milestones timeline */}
      <section className="border-t border-[#e2e8f0] bg-[#f4f7fc] py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#2541ff]">Evolución</p>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-[#06143d]">
              Etapas que nos han traído hasta aquí
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {HISTORY_MILESTONES.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.step}
                  className="rounded-2xl border border-[#e2e8f0] bg-white p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef2ff] text-[#2541ff]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-sm font-extrabold text-[#ff4d36] tabular-nums">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold text-[#06143d]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4f6278]">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Real Store Tariffs */}
      <StoreTariffsBand
        onNavigate={onNavigate}
        compact
        title="Hoy más sencillo que nunca: tarifas reales de la Tienda"
        subtitle="Después de más de 15 años rastreando inmuebles de particulares en múltiples portales, puedes pagar solo por un anuncio suelto o activar acceso total sin suscripciones."
      />

      {/* Bottom CTA */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-18">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#06143d] p-8 text-white sm:flex-row sm:items-center lg:p-10">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">
              Seguimos creciendo junto a nuestros clientes
            </h2>
            <p className="mt-1.5 text-sm text-[#cbd5e1]">
              Consulta las tarifas vigentes en la Tienda, lee valoraciones reales o revisa cómo funciona el servicio actual.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('tienda')}
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#ff4d36] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e13c26]"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span>Ir a la Tienda</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('clientes-satisfechos')}
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-white/25 bg-white/10 px-5 text-sm font-bold text-white transition-colors hover:bg-white/20"
            >
              <span>Clientes satisfechos</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('como-funciona')}
              className="inline-flex h-11 items-center whitespace-nowrap rounded-lg border border-white/25 px-5 text-sm font-bold text-white transition-colors hover:bg-white/10"
            >
              Cómo funciona
            </button>
          </div>
        </div>
      </section>

      {zoomImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Captura histórica ampliada"
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomImage(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06143d]/80 p-4"
        >
          <div className="relative max-h-[92vh] w-full max-w-5xl overflow-auto rounded-2xl bg-white p-3 shadow-2xl">
            <button
              type="button"
              aria-label="Cerrar captura ampliada"
              onClick={() => setZoomImage(null)}
              className="absolute top-5 right-5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#06143d] text-white hover:bg-[#ff4d36]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <img
              src={zoomImage.src}
              alt={zoomImage.alt}
              className="h-auto w-full rounded-xl"
            />
          </div>
        </div>
      )}
    </PageMotionWrapper>
  );
}
