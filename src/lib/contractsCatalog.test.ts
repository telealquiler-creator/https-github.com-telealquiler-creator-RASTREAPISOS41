import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTRACT_TEMPLATES,
  generateContractDocument,
  getSampleValuesForTemplate,
  renderDocumentToHtml,
  renderDocumentToPlainText,
} from './contractsTemplates';
import { GLOSSARY_ENTRIES, searchGlossary } from './contractsGlossary';
import {
  CHECKLIST_GROUPS,
  computeChecklistProgress,
  computeExpedienteMissingCategories,
  suggestDocumentCategory,
} from './contractsChecklists';
import { filterVaultDocuments, formatFileSize } from './contractsStorage';

test('all 12 contract templates generate structured documents with sample values', () => {
  assert.ok(CONTRACT_TEMPLATES.length >= 12);
  for (const tpl of CONTRACT_TEMPLATES) {
    const sample = getSampleValuesForTemplate(tpl.id);
    const doc = generateContractDocument(tpl.id, sample);
    assert.ok(doc.title.length > 5, `Empty title for ${tpl.id}`);
    assert.ok(doc.sections.length >= 2, `Missing sections for ${tpl.id}`);
    assert.equal(doc.signatures.length, 2);

    const text = renderDocumentToPlainText(doc);
    assert.ok(text.includes(doc.referenceCode));

    const html = renderDocumentToHtml(doc);
    assert.ok(html.includes('<!doctype html>'));
    assert.ok(!html.includes('<script'));
  }
});

test('2026/2027 rental contract enforces LAU, IRAV/2%, Ley 12/2023 fees and tensioned zones', () => {
  const sample = getSampleValuesForTemplate('alquiler-vivienda-2026');
  const doc = generateContractDocument('alquiler-vivienda-2026', {
    ...sample,
    arrendadorTipo: 'juridica',
    regimenActualizacion: 'tensionada_0',
    zonaTensionada: 'si',
    rentaAnterior: '950 €/mes',
    granTenedor: 'si',
  });
  const text = renderDocumentToPlainText(doc);
  assert.ok(text.includes('siete (7) años'));
  assert.ok(text.includes('congelación de la actualización anual (0 %)'));
  assert.ok(text.includes('950 €/mes'));
  assert.ok(text.includes('artículo 20.1 de la LAU'));
  assert.ok(text.includes('ANEXO I — INVENTARIO'));
});

test('key return document computes net deposit refund accurately', () => {
  const sample = getSampleValuesForTemplate('devolucion-llaves');
  const doc = generateContractDocument('devolucion-llaves', {
    ...sample,
    fianzaDepositada: '1200',
    retenciones: '250',
  });
  const text = renderDocumentToPlainText(doc);
  assert.ok(text.includes('950,00 €'));
  assert.ok(text.includes('30 días') || text.includes('treinta (30) días'));
});

test('glossary contains comprehensive unique entries and search works', () => {
  assert.ok(GLOSSARY_ENTRIES.length >= 30);
  const ids = new Set(GLOSSARY_ENTRIES.map((e) => e.id));
  assert.equal(ids.size, GLOSSARY_ENTRIES.length);

  const fein = searchGlossary('FEIN');
  assert.ok(fein.some((e) => e.id === 'fein'));

  const byCat = searchGlossary('', { category: 'registro_propiedad' });
  assert.ok(byCat.length >= 4);

  const byReq = searchGlossary('', { requirement: 'obligatorio_ley' });
  assert.ok(byReq.length >= 10);
});

test('document category suggestion classifies common Spanish real estate filenames', () => {
  assert.equal(suggestDocumentCategory('Escritura_Compraventa_Colon14.pdf'), 'escrituras');
  assert.equal(suggestDocumentCategory('Nota_Simple_Actualizada.pdf'), 'nota_simple');
  assert.equal(suggestDocumentCategory('Recibo_IBI_2026_Contribucion.pdf'), 'ibi_catastro');
  assert.equal(suggestDocumentCategory('Nomina_Noviembre_2026.pdf'), 'nominas_solvencia');
  assert.equal(suggestDocumentCategory('Certificado_CEE_LetraC.pdf'), 'cee_tecnicos');
  assert.equal(suggestDocumentCategory('FEIN_Banco_Hipoteca.pdf'), 'hipoteca_banca');
  assert.equal(suggestDocumentCategory('DNI_Carlos_anverso.jpg'), 'identificacion');
  assert.equal(suggestDocumentCategory('Contrato_Alquiler_Firmado.pdf'), 'contratos_arras');
});

test('checklist progress, missing categories, and vault filtering work accurately', () => {
  const venta = CHECKLIST_GROUPS.find((g) => g.id === 'venta')!;
  const progress = computeChecklistProgress(venta, {
    [venta.items[0].id]: true,
    [venta.items[1].id]: true,
  });
  assert.equal(progress.completed, 2);
  assert.equal(progress.total, venta.items.length);
  assert.ok(progress.percent > 0 && progress.percent < 100);

  const missing = computeExpedienteMissingCategories('venta', ['identificacion', 'escrituras']);
  assert.ok(missing.includes('nota_simple'));
  assert.ok(!missing.includes('escrituras'));

  const filtered = filterVaultDocuments(
    [
      {
        id: 'd1',
        expedienteId: 'e1',
        title: 'Recibo IBI 2026',
        fileName: 'ibi.pdf',
        category: 'ibi_catastro',
        mimeType: 'application/pdf',
        sizeBytes: 2048,
        tags: ['impuesto'],
        notes: 'Pagado',
        source: 'upload',
        createdAt: '2026-12-30T10:00:00.000Z',
        updatedAt: '2026-12-30T10:00:00.000Z',
      },
      {
        id: 'd2',
        expedienteId: 'e2',
        title: 'Nómina octubre',
        fileName: 'nomina.pdf',
        category: 'nominas_solvencia',
        mimeType: 'application/pdf',
        sizeBytes: 1024,
        tags: [],
        notes: '',
        source: 'upload',
        createdAt: '2026-12-31T10:00:00.000Z',
        updatedAt: '2026-12-31T10:00:00.000Z',
      },
    ],
    [
      {
        id: 'e1',
        name: 'Venta C/ Colón 14',
        operation: 'venta',
        status: 'en_curso',
        address: 'C/ Colón 14',
        reference: 'RP-1',
        clientName: 'Ana',
        notes: '',
        createdAt: '2026-12-30T09:00:00.000Z',
        updatedAt: '2026-12-30T09:00:00.000Z',
      },
    ],
    { query: 'colón', category: 'ibi_catastro' }
  );
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 'd1');
  assert.equal(formatFileSize(2048), '2,0 KB');
});
