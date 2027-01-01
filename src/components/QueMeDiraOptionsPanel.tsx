import { RotateCcw, Settings2, Sparkles } from 'lucide-react';
import {
  DEFAULT_GAME_OPTIONS,
  PRO_GAME_OPTIONS,
  type ContradictoryRuleMode,
  type QueMeDiraGameOptions,
  sanitizeGameOptions,
} from '../lib/queMeDira';

interface QueMeDiraOptionsPanelProps {
  options?: QueMeDiraGameOptions;
  onChange: (next: QueMeDiraGameOptions) => void;
  gameEnabled?: boolean | null;
  onToggleGameEnabled?: (enabled: boolean) => void;
  onOpenFullGame?: () => void;
  compact?: boolean;
}

interface ToggleRowDef {
  key: keyof Pick<
    QueMeDiraGameOptions,
    | 'useDifficultyOdds'
    | 'allowAllInStar'
    | 'enableStreakAndRanks'
    | 'enableDuelMode'
    | 'enablePhraseSimilarityHint'
    | 'enableSurpriseEvents'
    | 'enableConditionalBlocks'
    | 'enableRadiografiaMode'
    | 'enablePostPartidaNote'
  >;
  title: string;
  description: string;
  badge?: string;
}

const TOGGLE_ROWS: ReadonlyArray<ToggleRowDef> = [
  {
    key: 'useDifficultyOdds',
    title: 'Cuotas y multiplicadores según dificultad',
    description:
      'Básica: +1/-1 RAS (responde, particular/agencia, fotos) · Media: +2/-1 RAS (fianza, duración, hipoteca, mascotas) · Alta: +3/-1 RAS (edad, plazo notaría, frases exactas).',
    badge: '+1 / +2 / +3',
  },
  {
    key: 'allowAllInStar',
    title: 'Apuesta «All-In» o Farol (Estrella ★)',
    description:
      'Permite marcar 1 apuesta estrella por anuncio: puntúa el doble si aciertas, pero resta el doble si fallas.',
    badge: 'x2 / -2x',
  },
  {
    key: 'enableStreakAndRanks',
    title: 'Racha de aciertos y rangos',
    description:
      '3 anuncios positivos seguidos activan x1.5 en el siguiente. Desbloquea rangos: Novato, Ojeador, Captador Pro y Francotirador Inmobiliario.',
    badge: 'x1.5',
  },
  {
    key: 'enableDuelMode',
    title: 'Modo duelo entre agentes',
    description:
      'Apuesta contra un compañero o colaborador en el mismo anuncio antes de contactar. Quien acierte más suma +2 RAS de bonus.',
    badge: '+2 RAS',
  },
  {
    key: 'enablePhraseSimilarityHint',
    title: 'Criterio de similitud en frases abiertas',
    description:
      'Muestra un aviso en preguntas tipo «¿Quién eres?» o «¿Eres agencia?» recordando que cuenta cualquier frase con el mismo sentido.',
  },
  {
    key: 'enableSurpriseEvents',
    title: 'Cartas de «Evento Sorpresa» (giro del propietario)',
    description:
      'Al resolver, marca sucesos reales de la calle: El Fantasma, Intermediario Oculto, Cambio de Titular, Oferta en la mesa, Contraataque o Cuelgue.',
  },
  {
    key: 'enableConditionalBlocks',
    title: 'Bloques condicionales y pistas automáticas',
    description:
      'Adapta y destaca pistas según si el anuncio es alquiler/venta, lleva mucho tiempo publicado (≥ 30 días) o ha bajado de precio.',
  },
  {
    key: 'enableRadiografiaMode',
    title: 'Modo «Radiografía del anuncio» + canal',
    description:
      'Antes de apostar, anota 3 pistas rápidas del anuncio (redacción, fotos, precio) y elige el canal (WhatsApp, llamada o chat del portal).',
  },
  {
    key: 'enablePostPartidaNote',
    title: 'Aprendizaje Post-Partida («¿Qué me despistó?»)',
    description:
      'Añade un campo corto al resolver cada apuesta para guardar qué te sorprendió y mejorar tu ojo clínico por zona y canal.',
  },
];

export function QueMeDiraOptionsPanel({
  options,
  onChange,
  gameEnabled,
  onToggleGameEnabled,
  onOpenFullGame,
  compact = false,
}: QueMeDiraOptionsPanelProps) {
  const safe = sanitizeGameOptions(options);

  const patch = (partial: Partial<QueMeDiraGameOptions>) => {
    onChange({ ...safe, ...partial });
  };

  return (
    <section
      data-testid="qmd-options-panel"
      className="rounded-xl border border-[#dce3ec] bg-white p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#eef2f6] pb-3.5">
        <div>
          <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-[#0f2342] sm:text-lg">
            <Settings2 className="h-4.5 w-4.5 text-[#d97706]" aria-hidden="true" />
            <span>Opciones del juego ¿QUÉ ME DIRÁ?</span>
          </h3>
          <p className="mt-0.5 text-xs text-[#5c6f84]">
            Activa o desactiva las mecánicas avanzadas que quieras usar en tus apuestas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="qmd-preset-pro"
            onClick={() => onChange({ ...PRO_GAME_OPTIONS })}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#d97706] px-3 text-[11px] font-extrabold text-white hover:bg-[#b45309]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Activar todo Pro</span>
          </button>
          <button
            type="button"
            data-testid="qmd-preset-classic"
            onClick={() => onChange({ ...DEFAULT_GAME_OPTIONS })}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 text-[11px] font-bold text-[#475569] hover:bg-slate-50"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Modo clásico</span>
          </button>
          {onOpenFullGame && (
            <button
              type="button"
              onClick={onOpenFullGame}
              className="inline-flex h-8 items-center rounded-lg border border-[#0073b7] bg-[#f0f9ff] px-3 text-[11px] font-extrabold text-[#005a91] hover:bg-sky-100"
            >
              Abrir panel del juego
            </button>
          )}
        </div>
      </div>

      {onToggleGameEnabled && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-[#fffbeb] px-3 py-2.5">
          <span className="text-xs font-bold text-[#78350f]">
            Mostrar ¿QUÉ ME DIRÁ? en las tarjetas de anuncios
          </span>
          <button
            type="button"
            onClick={() => onToggleGameEnabled(!(gameEnabled === true))}
            className={`h-7 rounded-md px-3 text-[11px] font-extrabold transition-colors ${
              gameEnabled === true
                ? 'bg-[#0b7a4b] text-white hover:bg-[#09643d]'
                : 'border border-amber-300 bg-white text-[#78350f] hover:bg-amber-100'
            }`}
          >
            {gameEnabled === true ? 'Activado' : 'Desactivado'}
          </button>
        </div>
      )}

      {/* Rule selectors */}
      <div className={`mt-3 grid gap-3 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'}`}>
        <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3">
          <label
            htmlFor="qmd-contradictory-rule"
            className="block text-xs font-extrabold text-[#0f2342]"
          >
            Apuestas contradictorias (ej. SÍ responde + NO responde)
          </label>
          <p className="mt-0.5 text-[11px] text-[#5c6f84]">
            Decide qué ocurre si marcas SÍ en dos opciones opuestas a la vez.
          </p>
          <select
            id="qmd-contradictory-rule"
            data-testid="qmd-contradictory-rule"
            value={safe.contradictoryRule}
            onChange={(e) =>
              patch({ contradictoryRule: e.target.value as ContradictoryRuleMode })
            }
            className="mt-2 h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-bold text-[#0f2342]"
          >
            <option value="block">Bloquear (no permite cubrir ambos bandos)</option>
            <option value="penalty">Permitir con coste extra (+1 RAS por pareja opuesta)</option>
            <option value="allow">Permitir libremente sin penalización</option>
          </select>
        </div>

        <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3">
          <label
            htmlFor="qmd-silence-deadline"
            className="block text-xs font-extrabold text-[#0f2342]"
          >
            Regla de «respuesta real vs. silencio»
          </label>
          <p className="mt-0.5 text-[11px] text-[#5c6f84]">
            Tiempo límite para dar por válido «NO me responde» (también aplicable al Excel/PDF).
          </p>
          <select
            id="qmd-silence-deadline"
            data-testid="qmd-silence-deadline"
            value={safe.silenceDeadlineHours}
            onChange={(e) =>
              patch({
                silenceDeadlineHours: Number(e.target.value) as 24 | 48 | 72,
              })
            }
            className="mt-2 h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-bold text-[#0f2342]"
          >
            <option value={24}>24 horas sin respuesta</option>
            <option value={48}>48 horas sin respuesta (recomendado)</option>
            <option value={72}>72 horas sin respuesta</option>
          </select>
        </div>
      </div>

      {/* Individual option toggles */}
      <div className="mt-3 divide-y divide-[#eef2f6] rounded-lg border border-[#e2e8f0]">
        {TOGGLE_ROWS.map((row) => {
          const checked = safe[row.key];
          return (
            <label
              key={row.key}
              className="flex cursor-pointer items-start justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-[#f8fafc]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-[#0f2342]">
                    {row.title}
                  </span>
                  {row.badge && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-[#92400e]">
                      {row.badge}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-[#5c6f84]">
                  {row.description}
                </p>
              </div>
              <input
                type="checkbox"
                data-testid={`qmd-opt-${row.key}`}
                checked={checked}
                onChange={(e) => patch({ [row.key]: e.target.checked })}
                className="mt-1 h-4.5 w-4.5 shrink-0 cursor-pointer rounded border-[#cbd5e1] text-[#d97706] focus:ring-[#d97706]"
              />
            </label>
          );
        })}
      </div>
    </section>
  );
}
