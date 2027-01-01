import type { FilterState, SavedFilterNearby, SavedFilterPreset } from '../types';

export function buildSavedFilterSummary(preset: {
  filters: FilterState;
  selectedOperations?: string[];
  selectedPropertyTypes?: string[];
  hideNoAnswer?: boolean;
  hideRejected?: boolean;
  nearby?: SavedFilterNearby | null;
}): string[] {
  const parts: string[] = [];
  const f = preset.filters;

  if (preset.selectedOperations && preset.selectedOperations.length > 0) {
    parts.push(`Operación: ${preset.selectedOperations.join(', ')}`);
  }
  if (preset.selectedPropertyTypes && preset.selectedPropertyTypes.length > 0) {
    parts.push(`Tipo: ${preset.selectedPropertyTypes.join(', ')}`);
  } else if (f.type) {
    parts.push(`Tipo: ${f.type}`);
  }
  if (f.provinces.length > 0) {
    parts.push(`Provincia: ${f.provinces.join(', ')}`);
  }
  if (f.cities.length > 0) {
    parts.push(`Localidad: ${f.cities.join(', ')}`);
  }
  if (f.neighborhoods.length > 0) {
    parts.push(`Barrio: ${f.neighborhoods.join(', ')}`);
  }
  if (preset.nearby) {
    parts.push(`Cerca de ${preset.nearby.label} (${preset.nearby.radiusKm} km)`);
  }
  if (f.minPrice && f.maxPrice) {
    parts.push(`${f.minPrice} € – ${f.maxPrice} €`);
  } else if (f.minPrice) {
    parts.push(`Desde ${f.minPrice} €`);
  } else if (f.maxPrice) {
    parts.push(`Hasta ${f.maxPrice} €`);
  }
  if (f.rooms && f.rooms.length > 0) {
    parts.push(`Hab.: ${f.rooms.join(', ')}`);
  }
  if (f.bathrooms && f.bathrooms.length > 0) {
    parts.push(`Baños: ${f.bathrooms.join(', ')}`);
  }
  if (f.elevator && f.elevator.length > 0) {
    parts.push(`Ascensor: ${f.elevator.join(', ')}`);
  }
  if (f.areaRanges && f.areaRanges.length > 0) {
    parts.push(`Superficie: ${f.areaRanges.join(', ')}`);
  }
  if (f.features && f.features.length > 0) {
    parts.push(`Extras: ${f.features.join(', ')}`);
  }
  if (f.publicationDateFrom || f.publicationDateTo) {
    parts.push(
      `Fecha: ${f.publicationDateFrom || '…'} – ${f.publicationDateTo || '…'}`
    );
  }
  if (f.onlyFavorites) parts.push('Solo favoritos');
  if (f.onlyVerified) parts.push('Solo verificados');
  if (f.onlyWhatsAppContactable) parts.push('Con WhatsApp');
  if (f.onlyOwnerReplies) parts.push('Propietarios que responden');
  if (f.hideContacted) parts.push('Ocultar contactados');
  if (preset.hideNoAnswer || f.hideNoAnswer) parts.push('Ocultar no contesta');
  if (f.hideDiscarded) parts.push('Ocultar descartados');
  if (f.hideUnavailable) parts.push('Ocultar no disponibles');
  if (preset.hideRejected || f.hideRejected) parts.push('Ocultar me rechaza');
  if (f.ownerRepeatFilter === 'unique') parts.push('1 anuncio por teléfono');
  if (f.ownerRepeatFilter === 'repeated') parts.push('Solo repetidos');
  if (f.photoFilter === 'with') parts.push('Anuncios con foto: SÍ');
  if (f.photoFilter === 'without') parts.push('Anuncios con foto: NO');
  if (f.referenceQuery.trim()) parts.push(`Ref: ${f.referenceQuery.trim()}`);
  if (f.phoneQuery.trim()) parts.push(`Tel: ${f.phoneQuery.trim()}`);

  return parts.length > 0 ? parts : ['Todos los anuncios (sin restricciones)'];
}

export function createSavedFilterPreset(input: {
  name: string;
  filters: FilterState;
  selectedOperations: string[];
  selectedPropertyTypes: string[];
  hideNoAnswer?: boolean;
  hideRejected?: boolean;
  nearby?: SavedFilterNearby | null;
  now?: Date;
}): SavedFilterPreset {
  const cleanName = input.name.trim().slice(0, 80);
  const nowIso = (input.now ?? new Date()).toISOString();
  return {
    id: `flt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName || 'Filtro preferido',
    filters: JSON.parse(JSON.stringify(input.filters)) as FilterState,
    selectedOperations: [...input.selectedOperations],
    selectedPropertyTypes: [...input.selectedPropertyTypes],
    hideNoAnswer: Boolean(input.hideNoAnswer),
    hideRejected: Boolean(input.hideRejected),
    nearby: input.nearby ? { ...input.nearby } : null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function sanitizeSavedFilters(raw: unknown): SavedFilterPreset[] {
  if (!Array.isArray(raw)) return [];
  const out: SavedFilterPreset[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<SavedFilterPreset>;
    if (typeof obj.id !== 'string' || !obj.id.trim()) continue;
    if (typeof obj.name !== 'string' || !obj.name.trim()) continue;
    if (!obj.filters || typeof obj.filters !== 'object') continue;
    out.push({
      id: obj.id,
      name: obj.name.trim().slice(0, 80),
      filters: obj.filters as FilterState,
      selectedOperations: Array.isArray(obj.selectedOperations)
        ? obj.selectedOperations.filter((x): x is string => typeof x === 'string')
        : [],
      selectedPropertyTypes: Array.isArray(obj.selectedPropertyTypes)
        ? obj.selectedPropertyTypes.filter((x): x is string => typeof x === 'string')
        : [],
      hideNoAnswer: Boolean(obj.hideNoAnswer),
      hideRejected: Boolean(obj.hideRejected),
      nearby:
        obj.nearby &&
        typeof obj.nearby === 'object' &&
        Number.isFinite(Number(obj.nearby.lat)) &&
        Number.isFinite(Number(obj.nearby.lng)) &&
        Number.isFinite(Number(obj.nearby.radiusKm))
          ? {
              lat: Number(obj.nearby.lat),
              lng: Number(obj.nearby.lng),
              radiusKm: Number(obj.nearby.radiusKm),
              label:
                typeof obj.nearby.label === 'string' && obj.nearby.label.trim()
                  ? obj.nearby.label.trim()
                  : 'Mi ubicación',
            }
          : null,
      createdAt:
        typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
      updatedAt:
        typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
    });
  }
  return out;
}
