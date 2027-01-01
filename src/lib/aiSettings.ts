export type AiFeatureKey = 'screenshotExtraction' | 'lupaAssistant' | 'legalAi';

export interface AiFeatureDefinition {
  key: AiFeatureKey;
  title: string;
  question: string;
  description: string;
}

export const AI_FEATURE_CATALOG: ReadonlyArray<AiFeatureDefinition> = [
  {
    key: 'screenshotExtraction',
    title: 'Extracción de datos desde capturas del anuncio',
    question:
      '¿Quieres activar la IA para sacar datos automáticamente de la pantalla del anuncio al cargar una imagen?',
    description:
      'Si marcas SÍ, al subir una captura se leen teléfono, precio, anunciante, URL, fecha/hora y notas. Si marcas NO, solo se guarda la imagen sin extraer ningún dato.',
  },
  {
    key: 'lupaAssistant',
    title: 'Lupita (asistente y búsqueda con IA)',
    question:
      '¿Quieres activar a Lupita (búsqueda y respuestas con IA por voz y texto)?',
    description:
      'Si marcas SÍ, aparece la lupa flotante para buscar pisos/habitaciones y resolver dudas con IA. Si marcas NO, permanece oculta para los usuarios.',
  },
  {
    key: 'legalAi',
    title: 'Asesoría jurídica (IA)',
    question:
      '¿Quieres mostrar la sección de Asesoría jurídica con IA (ARAG y Álex AI)?',
    description:
      'Si marcas SÍ, los usuarios ven el acceso en los menús y pueden abrir la sección. Si marcas NO, queda oculta en toda la web.',
  },
];

export interface AiSettings {
  masterEnabled: boolean;
  features: Record<AiFeatureKey, boolean>;
  updatedAt: string | null;
  updatedBy: string | null;
}

export const DEFAULT_AI_SETTINGS: AiSettings = {
  masterEnabled: true,
  features: {
    screenshotExtraction: false,
    lupaAssistant: true,
    legalAi: false,
  },
  updatedAt: null,
  updatedBy: null,
};

const AI_SETTINGS_STORAGE_KEY = 'rastreapisos_ai_settings_v1';

export function sanitizeAiSettings(raw: unknown): AiSettings {
  if (!raw || typeof raw !== 'object') {
    return {
      masterEnabled: DEFAULT_AI_SETTINGS.masterEnabled,
      features: { ...DEFAULT_AI_SETTINGS.features },
      updatedAt: null,
      updatedBy: null,
    };
  }
  const obj = raw as {
    masterEnabled?: unknown;
    features?: Record<string, unknown>;
    updatedAt?: unknown;
    updatedBy?: unknown;
  };
  const f = obj.features && typeof obj.features === 'object' ? obj.features : {};
  return {
    masterEnabled: obj.masterEnabled === true,
    features: {
      screenshotExtraction: f.screenshotExtraction === true,
      lupaAssistant: f.lupaAssistant === true,
      legalAi: f.legalAi === true,
    },
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : null,
    updatedBy: typeof obj.updatedBy === 'string' ? obj.updatedBy : null,
  };
}

export function isAiFeatureActive(
  settings: AiSettings | null | undefined,
  feature: AiFeatureKey
): boolean {
  if (!settings || settings.masterEnabled !== true) return false;
  return settings.features?.[feature] === true;
}

export function countActiveAiFeatures(settings: AiSettings): number {
  if (!settings.masterEnabled) return 0;
  return AI_FEATURE_CATALOG.filter((item) => settings.features[item.key] === true).length;
}

export function createAllAiDisabledSettings(updatedBy?: string | null): AiSettings {
  return {
    masterEnabled: false,
    features: {
      screenshotExtraction: false,
      lupaAssistant: false,
      legalAi: false,
    },
    updatedAt: new Date().toISOString(),
    updatedBy: updatedBy || 'Admin',
  };
}

export function loadAiSettingsLocal(): AiSettings {
  if (typeof window === 'undefined') {
    return sanitizeAiSettings(DEFAULT_AI_SETTINGS);
  }
  try {
    const raw = window.localStorage.getItem(AI_SETTINGS_STORAGE_KEY);
    if (!raw) return sanitizeAiSettings(DEFAULT_AI_SETTINGS);
    return sanitizeAiSettings(JSON.parse(raw));
  } catch {
    return sanitizeAiSettings(DEFAULT_AI_SETTINGS);
  }
}

export function saveAiSettingsLocal(settings: AiSettings): AiSettings {
  const clean = sanitizeAiSettings(settings);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(AI_SETTINGS_STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // ignore storage errors
    }
  }
  return clean;
}

export async function fetchAiSettingsFromServer(): Promise<AiSettings | null> {
  try {
    const res = await fetch('/api/ai-settings', { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as { ok?: boolean; settings?: unknown };
    if (!data?.ok || !data.settings) return null;
    const clean = sanitizeAiSettings(data.settings);
    saveAiSettingsLocal(clean);
    return clean;
  } catch {
    return null;
  }
}

export async function saveAiSettingsToServer(settings: AiSettings): Promise<AiSettings> {
  const clean = saveAiSettingsLocal(settings);
  try {
    const res = await fetch('/api/ai-settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: clean }),
    });
    if (!res.ok) return clean;
    const data = (await res.json()) as { ok?: boolean; settings?: unknown };
    if (data?.ok && data.settings) {
      return saveAiSettingsLocal(sanitizeAiSettings(data.settings));
    }
  } catch {
    // keep local fallback
  }
  return clean;
}

export interface ExtractedListingImageData {
  seenPhone: string;
  seenPrice: string;
  ownerName: string;
  address: string;
  isParticular: boolean | null;
  hasUrlVisible: boolean;
  hasDateTimeVisible: boolean;
  hasContactVisible: boolean;
  summary: string;
}
