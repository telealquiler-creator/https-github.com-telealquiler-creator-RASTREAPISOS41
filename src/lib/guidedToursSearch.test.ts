import assert from 'node:assert/strict';
import test from 'node:test';
import type { GuidedTourStep } from './guidedTour';
import {
  countTourStepsById,
  filterTourSteps,
  normalizeTourSearchText,
} from './guidedToursSearch';

const SAMPLE_STEPS: GuidedTourStep[] = [
  {
    id: 'filtros-precio',
    tourId: 'filtros',
    badge: 'Filtros · 1/2',
    title: 'Rango de precio mensual',
    summary: 'Limita el alquiler mínimo y máximo para encontrar piso rápido.',
    howTo: 'Escribe un importe y pulsa Aplicar.',
    bullets: ['Actualiza el contador de resultados.'],
  },
  {
    id: 'anuncio-descripcion',
    tourId: 'anuncio',
    badge: 'Anuncios · 1/2',
    title: 'Descripción y voz',
    summary: 'Escucha la descripción generada por la aplicación.',
    howTo: 'Pulsa Ver Descripción y luego Escuchar.',
    bullets: ['Puedes parar la locución cuando quieras.'],
  },
  {
    id: 'agenda-visitas',
    tourId: 'agenda',
    badge: 'Agenda · 1/1',
    title: 'Calendario de visitas',
    summary: 'Programa citas y recíbelas en tu móvil.',
    howTo: 'Elige fecha y hora en la ficha.',
    bullets: ['Sincroniza con tu calendario.'],
  },
];

test('normalizeTourSearchText strips accents and collapses whitespace', () => {
  assert.equal(
    normalizeTourSearchText('  Descripción   y  LOCUCIÓN  '),
    'descripcion y locucion'
  );
});

test('filterTourSteps matches across title, summary, howTo, and bullets without accents', () => {
  assert.deepEqual(
    filterTourSteps(SAMPLE_STEPS, '').map((s) => s.id),
    ['filtros-precio', 'anuncio-descripcion', 'agenda-visitas']
  );

  assert.deepEqual(
    filterTourSteps(SAMPLE_STEPS, 'descripcion locucion').map((s) => s.id),
    ['anuncio-descripcion']
  );

  assert.deepEqual(
    filterTourSteps(SAMPLE_STEPS, 'movil citas').map((s) => s.id),
    ['agenda-visitas']
  );

  assert.deepEqual(
    filterTourSteps(SAMPLE_STEPS, 'inexistente'),
    []
  );
});

test('countTourStepsById aggregates step counts per tourId', () => {
  assert.deepEqual(countTourStepsById(SAMPLE_STEPS), {
    filtros: 1,
    anuncio: 1,
    agenda: 1,
  });
});
