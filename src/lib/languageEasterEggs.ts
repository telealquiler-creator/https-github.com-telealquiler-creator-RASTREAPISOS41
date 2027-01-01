import { applyGoogleTranslateLanguage, getLanguageMeta, normalizeLanguageCode } from './googleTranslate';
import {
  applyConlangDomTranslation,
  resolveExtraConlangCode,
  restoreConlangDomTranslation,
} from './conlangTranslate';
import {
  applyKlingonDomTranslation,
  restoreKlingonDomTranslation,
} from './klingonTranslate';

export type LanguagePopupIntervalUnit = 'seconds' | 'minutes' | 'hours';

export interface LanguagePopupSettings {
  enabled: boolean;
  intervalValue: number;
  intervalUnit: LanguagePopupIntervalUnit;
  initialDelaySeconds: number;
  displaySeconds: number;
  /** Also weave language easter-egg cards into the Freemium promo motivation banner */
  includeInPromoBanner: boolean;
  updatedAt: string | null;
  updatedBy: string | null;
}

export const DEFAULT_LANGUAGE_POPUP_SETTINGS: LanguagePopupSettings = {
  enabled: true,
  intervalValue: 35,
  intervalUnit: 'seconds',
  initialDelaySeconds: 6,
  displaySeconds: 11,
  includeInPromoBanner: true,
  updatedAt: null,
  updatedBy: null,
};

export interface LanguageEasterEggCard {
  id: string;
  langCode: string;
  flagCode: string;
  badge: string;
  headline: string;
  body: string;
  ctaLabel: string;
  accent: 'orange' | 'green' | 'blue' | 'navy';
}

export const LANGUAGE_EASTER_EGG_CARDS: ReadonlyArray<LanguageEasterEggCard> = [
  {
    id: 'ee-klingon',
    langCode: 'tlh',
    flagCode: 'klingon',
    badge: 'Aviso intergaláctico',
    headline: '¡Se acaba de registrar un Klingon!',
    body: 'Ahora le buscamos piso a los Klingons y hemos traducido la web a tlhIngan Hol. Si quieres comprobarlo o deshacer, aquí tienes el botón.',
    ctaLabel: 'Ver en Klingon',
    accent: 'orange',
  },
  {
    id: 'ee-vulcan',
    langCode: 'vul',
    flagCode: 'vulcan',
    badge: 'Pura lógica',
    headline: 'Se ha registrado un Vulcano',
    body: 'Es lo más lógico: ahora también le buscamos piso a los Vulcanos en Vuhlkansu. ¡Larga vida y prosperidad sin comisiones!',
    ctaLabel: 'Ver en Vulcano',
    accent: 'navy',
  },
  {
    id: 'ee-valyrian',
    langCode: 'x-valyrian',
    flagCode: 'valyrian',
    badge: 'Siete Reinos',
    headline: 'Se ha registrado un seguidor de Juego de Tronos',
    body: 'Para que se sienta como en Rocadragón, hemos traducido la página a Alto Valyrio. Valar morghulis… menos tu búsqueda de piso.',
    ctaLabel: 'Ver en Alto Valyrio',
    accent: 'orange',
  },
  {
    id: 'ee-gallifreyan',
    langCode: 'x-gallifreyan',
    flagCode: 'gallifreyan',
    badge: 'Señores del Tiempo',
    headline: 'Un Señor del Tiempo acaba de entrar',
    body: 'También hemos traducido la web para los fans de Doctor Who en Galifreyano circular. Quizá no quepa una TARDIS, pero sí un buen piso.',
    ctaLabel: 'Ver en Galifreyano',
    accent: 'blue',
  },
  {
    id: 'ee-sanskrit',
    langCode: 'sa',
    flagCode: 'sanskrit',
    badge: 'Archivo histórico',
    headline: 'Se ha registrado un historiador',
    body: 'Para estar a la altura, ahora puedes traducir la página a sánscrito clásico. ¿Te animas a buscar piso en una lengua milenaria?',
    ctaLabel: 'Ver en Sánscrito',
    accent: 'green',
  },
  {
    id: 'ee-dothraki',
    langCode: 'x-dothraki',
    flagCode: 'dothraki',
    badge: 'Mar Dothraki',
    headline: 'Ha llegado un jinete Dothraki',
    body: 'También hemos preparado la web en Dothraki para quienes buscan piso con fuerza… aunque sin caballos en el salón.',
    ctaLabel: 'Ver en Dothraki',
    accent: 'orange',
  },
  {
    id: 'ee-sindarin',
    langCode: 'sjn',
    flagCode: 'elvish',
    badge: 'Tierra Media',
    headline: 'Se ha registrado un elfo de Rivendel',
    body: 'Ahora traducimos la web a Sindarin (élfico gris). Perfecto para encontrar un rincón luminoso sin pagar comisiones de Sauron.',
    ctaLabel: 'Ver en Sindarin',
    accent: 'green',
  },
  {
    id: 'ee-quenya',
    langCode: 'qya',
    flagCode: 'quenya',
    badge: 'Tierra Media',
    headline: 'Un sabio de Valinor está mirando pisos',
    body: 'Hemos traducido también el contenido a Quenya (élfico alto). ¡Compruébalo ahora o vuelve al español en un clic!',
    ctaLabel: 'Ver en Quenya',
    accent: 'blue',
  },
  {
    id: 'ee-khuzdul',
    langCode: 'x-khuzdul',
    flagCode: 'khuzdul',
    badge: 'Minas de Moria',
    headline: 'Se ha registrado un enano constructor',
    body: 'Por si busca techos sólidos y buena piedra, hemos traducido la web a Khuzdul. ¡Baruk Khazâd!',
    ctaLabel: 'Ver en Khuzdul',
    accent: 'navy',
  },
  {
    id: 'ee-dovahzul',
    langCode: 'x-dovahzul',
    flagCode: 'dovahzul',
    badge: 'Skyrim',
    headline: 'Un Sangre de Dragón busca habitación',
    body: 'Traducimos esta web a Dovahzul (la lengua de los dragones). Pruébalo ahora… ¡sin gritar Fus Ro Dah en el rellano!',
    ctaLabel: 'Ver en Dovahzul',
    accent: 'navy',
  },
  {
    id: 'ee-mandoa',
    langCode: 'x-mandoa',
    flagCode: 'mandoa',
    badge: 'Mandalore',
    headline: 'Se ha registrado un mandaloriano',
    body: 'También traducimos la web a Mando’a para quienes no se quitan el casco ni para firmar el contrato. Este es el camino.',
    ctaLabel: "Ver en Mando'a",
    accent: 'blue',
  },
  {
    id: 'ee-yoda',
    langCode: 'x-yoda',
    flagCode: 'yoda',
    badge: 'Consejo Jedi',
    headline: 'El Maestro Yoda está visitando la web',
    body: 'Piso económico encontrar, tú puedes. Traducir la página al modo Yoda, ahora probar puedes o deshacer después.',
    ctaLabel: 'Ver como Yoda',
    accent: 'green',
  },
  {
    id: 'ee-huttese',
    langCode: 'x-huttese',
    flagCode: 'huttese',
    badge: 'Tatooine',
    headline: 'Alguien ha entrado desde Tatooine',
    body: 'También hemos añadido Huttese al traductor de la web. ¡Bo shuda! Comprueba cómo suenan los pisos en el Borde Exterior.',
    ctaLabel: 'Ver en Huttese',
    accent: 'orange',
  },
  {
    id: 'ee-navi',
    langCode: 'x-navi',
    flagCode: 'navi',
    badge: 'Pandora',
    headline: 'Se ha registrado un habitante de Pandora',
    body: 'Ahora nuestra web también habla Na’vi. Ideal si prefieres pisos con mucha luz natural y cero comisiones.',
    ctaLabel: "Ver en Na'vi",
    accent: 'blue',
  },
  {
    id: 'ee-latin',
    langCode: 'la',
    flagCode: 'roman',
    badge: 'Archivo histórico',
    headline: 'Se ha conectado un senador romano',
    body: 'Traducimos también RastreaPisos a latín clásico y eclesiástico. Venimos, buscamos y alquilamos directo con el propietario.',
    ctaLabel: 'Ver en Latín',
    accent: 'orange',
  },
  {
    id: 'ee-greek',
    langCode: 'grc',
    flagCode: 'ancient-greek',
    badge: 'Archivo histórico',
    headline: 'Un filósofo de la antigua Atenas nos visita',
    body: '¿Sabías que puedes leer nuestra web en griego antiguo? ¡Pruébalo por curiosidad y vuelve al español cuando quieras!',
    ctaLabel: 'Ver en Griego antiguo',
    accent: 'blue',
  },
  {
    id: 'ee-oldnorse',
    langCode: 'non',
    flagCode: 'oldnorse',
    badge: 'Sagas del Norte',
    headline: 'Un explorador vikingo está mirando pisos',
    body: 'Ahora también hemos traducido la web a nórdico antiguo. Heill! Descubre cómo se alquila en modo saga épica.',
    ctaLabel: 'Ver en Nórdico antiguo',
    accent: 'navy',
  },
  {
    id: 'ee-egyptian',
    langCode: 'x-egyptian',
    flagCode: 'egyptian',
    badge: 'Papiro antiguo',
    headline: 'Se ha registrado un escriba del Nilo',
    body: 'Hemos convertido el traductor en piedra Rosetta: ahora puedes probar la web con jeroglíficos egipcios.',
    ctaLabel: 'Ver en Jeroglíficos',
    accent: 'orange',
  },
  {
    id: 'ee-esperanto',
    langCode: 'eo',
    flagCode: 'esperanto',
    badge: 'Lengua universal',
    headline: 'Alguien ha entrado hablando Esperanto',
    body: 'También traducimos esta web al idioma auxiliar más famoso del mundo. Saluton! Compruébalo en un toque.',
    ctaLabel: 'Ver en Esperanto',
    accent: 'green',
  },
  {
    id: 'ee-simlish',
    langCode: 'x-simlish',
    flagCode: 'simlish',
    badge: 'Modo humor',
    headline: 'Se ha mudado un Sim al barrio',
    body: '¡Sul sul! Por puro humor, también puedes traducir la página a Simlish y volver al español con el botón Deshacer.',
    ctaLabel: 'Ver en Simlish',
    accent: 'green',
  },
  {
    id: 'ee-morse',
    langCode: 'x-morse',
    flagCode: 'morse',
    badge: 'Easter egg',
    headline: 'Un radiotelegrafista está buscando piso',
    body: 'Hemos activado el traductor en código Morse. Ideal para mandar un SOS cuando el alquiler sube demasiado.',
    ctaLabel: 'Ver en Morse',
    accent: 'navy',
  },
  {
    id: 'ee-binary',
    langCode: 'x-binary',
    flagCode: 'binary',
    badge: 'Modo hacker',
    headline: 'Se ha registrado un programador en 0 y 1',
    body: 'Puedes traducir la web entera a código binario por pura broma… y pulsar Deshacer para volver a entender algo.',
    ctaLabel: 'Ver en Binario',
    accent: 'blue',
  },
  {
    id: 'ee-runic',
    langCode: 'x-runic',
    flagCode: 'runic',
    badge: 'Runas antiguas',
    headline: 'Se ha registrado un amante de las runas',
    body: 'Ahora nuestra web también se puede leer en alfabeto rúnico Futhark. Pruébalo un segundo y dime si no queda épico.',
    ctaLabel: 'Ver en Rúnico',
    accent: 'navy',
  },
  {
    id: 'ee-minionese',
    langCode: 'x-minionese',
    flagCode: 'minionese',
    badge: 'Modo humor',
    headline: '¡Bello! Se ha colado un Minion',
    body: 'Por si le hace falta un piso cerca de bananas, también tenemos Minionés en el traductor. ¡Pruébalo o pulsa Deshacer!',
    ctaLabel: 'Ver en Minionés',
    accent: 'orange',
  },
];

export const LANGUAGE_POPUP_SETTINGS_STORAGE_KEY = 'rastreapisos_lang_popup_settings_v1';
export const LANGUAGE_POPUP_MUTED_STORAGE_KEY = 'rastreapisos_lang_popups_muted_v1';
export const LANGUAGE_POPUP_SEEN_KEY = 'rastreapisos_seen_lang_popups_v1';
export const LANGUAGE_CHANGE_EVENT = 'rp-language-change';

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function sanitizeLanguagePopupSettings(raw: unknown): LanguagePopupSettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_LANGUAGE_POPUP_SETTINGS };
  }
  const obj = raw as Record<string, unknown>;
  const unit: LanguagePopupIntervalUnit =
    obj.intervalUnit === 'minutes' || obj.intervalUnit === 'hours' || obj.intervalUnit === 'seconds'
      ? obj.intervalUnit
      : DEFAULT_LANGUAGE_POPUP_SETTINGS.intervalUnit;

  const maxValue = unit === 'hours' ? 168 : unit === 'minutes' ? 720 : 3600;
  const minValue = unit === 'seconds' ? 5 : 1;

  return {
    enabled: typeof obj.enabled === 'boolean' ? obj.enabled : DEFAULT_LANGUAGE_POPUP_SETTINGS.enabled,
    intervalValue: clampNumber(
      obj.intervalValue,
      minValue,
      maxValue,
      DEFAULT_LANGUAGE_POPUP_SETTINGS.intervalValue
    ),
    intervalUnit: unit,
    initialDelaySeconds: clampNumber(
      obj.initialDelaySeconds,
      1,
      300,
      DEFAULT_LANGUAGE_POPUP_SETTINGS.initialDelaySeconds
    ),
    displaySeconds: clampNumber(
      obj.displaySeconds,
      4,
      60,
      DEFAULT_LANGUAGE_POPUP_SETTINGS.displaySeconds
    ),
    includeInPromoBanner:
      typeof obj.includeInPromoBanner === 'boolean'
        ? obj.includeInPromoBanner
        : DEFAULT_LANGUAGE_POPUP_SETTINGS.includeInPromoBanner,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : null,
    updatedBy: typeof obj.updatedBy === 'string' ? obj.updatedBy : null,
  };
}

export function computeLanguagePopupIntervalMs(
  settings: Pick<LanguagePopupSettings, 'intervalValue' | 'intervalUnit'>
): number {
  const safe = sanitizeLanguagePopupSettings(settings);
  if (safe.intervalUnit === 'hours') {
    return safe.intervalValue * 60 * 60 * 1000;
  }
  if (safe.intervalUnit === 'minutes') {
    return safe.intervalValue * 60 * 1000;
  }
  return safe.intervalValue * 1000;
}

export function formatLanguagePopupIntervalLabel(
  settings: Pick<LanguagePopupSettings, 'intervalValue' | 'intervalUnit'>
): string {
  const safe = sanitizeLanguagePopupSettings(settings);
  const v = safe.intervalValue;
  if (safe.intervalUnit === 'hours') {
    return v === 1 ? 'cada 1 hora' : `cada ${v} horas`;
  }
  if (safe.intervalUnit === 'minutes') {
    return v === 1 ? 'cada 1 minuto' : `cada ${v} minutos`;
  }
  return v === 1 ? 'cada 1 segundo' : `cada ${v} segundos`;
}

export function loadLanguagePopupSettingsLocal(): LanguagePopupSettings {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_LANGUAGE_POPUP_SETTINGS };
  }
  try {
    const raw = window.localStorage.getItem(LANGUAGE_POPUP_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_LANGUAGE_POPUP_SETTINGS };
    return sanitizeLanguagePopupSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_LANGUAGE_POPUP_SETTINGS };
  }
}

export function saveLanguagePopupSettingsLocal(
  settings: LanguagePopupSettings
): LanguagePopupSettings {
  const clean = sanitizeLanguagePopupSettings(settings);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        LANGUAGE_POPUP_SETTINGS_STORAGE_KEY,
        JSON.stringify(clean)
      );
    } catch {
      // ignore storage errors
    }
  }
  return clean;
}

export async function fetchLanguagePopupSettingsFromServer(): Promise<LanguagePopupSettings | null> {
  try {
    const res = await fetch('/api/language-popup-settings', { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as { ok?: boolean; settings?: unknown };
    if (!data?.ok || !data.settings) return null;
    const clean = sanitizeLanguagePopupSettings(data.settings);
    saveLanguagePopupSettingsLocal(clean);
    return clean;
  } catch {
    return null;
  }
}

export async function saveLanguagePopupSettingsToServer(
  settings: LanguagePopupSettings
): Promise<LanguagePopupSettings> {
  const clean = saveLanguagePopupSettingsLocal(settings);
  try {
    const res = await fetch('/api/language-popup-settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: clean }),
    });
    if (!res.ok) return clean;
    const data = (await res.json()) as { ok?: boolean; settings?: unknown };
    if (data?.ok && data.settings) {
      return saveLanguagePopupSettingsLocal(sanitizeLanguagePopupSettings(data.settings));
    }
  } catch {
    // keep local fallback
  }
  return clean;
}

export function loadLanguagePopupsMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(LANGUAGE_POPUP_MUTED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveLanguagePopupsMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (muted) {
      window.localStorage.setItem(LANGUAGE_POPUP_MUTED_STORAGE_KEY, '1');
    } else {
      window.localStorage.removeItem(LANGUAGE_POPUP_MUTED_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function pickNextEasterEggCard(
  preferredCardId?: string | null
): LanguageEasterEggCard {
  if (preferredCardId) {
    const explicit = LANGUAGE_EASTER_EGG_CARDS.find((c) => c.id === preferredCardId);
    if (explicit) return explicit;
  }
  let seen = new Set<string>();
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(LANGUAGE_POPUP_SEEN_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          seen = new Set(parsed.filter((x): x is string => typeof x === 'string'));
        }
      }
    } catch {
      seen = new Set();
    }
  }

  let unseen = LANGUAGE_EASTER_EGG_CARDS.filter((c) => !seen.has(c.id));
  if (unseen.length === 0) {
    seen.clear();
    unseen = [...LANGUAGE_EASTER_EGG_CARDS];
  }
  const chosen = unseen[Math.floor(Math.random() * unseen.length)] || LANGUAGE_EASTER_EGG_CARDS[0];
  seen.add(chosen.id);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        LANGUAGE_POPUP_SEEN_KEY,
        JSON.stringify(Array.from(seen))
      );
    } catch {
      // ignore storage errors
    }
  }
  return chosen;
}

/**
 * Programmatically activates a language (or restores Spanish) from an Easter-egg
 * popup and notifies all mounted LanguageSwitcher buttons so UI flags stay synced.
 */
export function applyLanguageFromEasterEgg(code: string): {
  code: string;
  label: string;
  result: string;
} {
  const normalized = normalizeLanguageCode(code);
  const meta = getLanguageMeta(normalized);
  restoreKlingonDomTranslation();
  restoreConlangDomTranslation();

  const extraCode = resolveExtraConlangCode(normalized);
  const result = applyGoogleTranslateLanguage(normalized);

  if (normalized === 'tlh' && result === 'klingon-local') {
    applyKlingonDomTranslation();
  } else if (extraCode && result !== 'reloading' && result !== 'applied') {
    applyConlangDomTranslation(extraCode);
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(LANGUAGE_CHANGE_EVENT, {
        detail: { code: normalized, result },
      })
    );
  }

  return {
    code: normalized,
    label: meta.label,
    result,
  };
}
