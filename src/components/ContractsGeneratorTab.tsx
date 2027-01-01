import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCheck2,
  FolderPlus,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { PropertyListing } from '../types';
import type {
  ContractTemplateGroup,
  ContractTemplateId,
  ExpedienteRecord,
} from '../lib/contractsTypes';
import {
  CONTRACT_TEMPLATES,
  generateContractDocument,
  getSampleValuesForTemplate,
  getTemplateMeta,
  renderDocumentToHtml,
  renderDocumentToPlainText,
} from '../lib/contractsTemplates';

interface ContractsGeneratorTabProps {
  selectedTemplateId: ContractTemplateId;
  onSelectTemplate: (id: ContractTemplateId) => void;
  listings: PropertyListing[];
  expedientes: ExpedienteRecord[];
  onSaveToExpediente: (params: {
    templateId: ContractTemplateId;
    title: string;
    expedienteId: string | '__new__';
    newExpedienteName?: string;
    htmlContent: string;
  }) => Promise<void>;
}

const GROUP_ORDER: Array<{ id: ContractTemplateGroup; label: string }> = [
  { id: 'arrendamiento', label: 'Alquiler 2026/27' },
  { id: 'agencia', label: 'Inmobiliaria' },
  { id: 'llaves', label: 'Llaves y fianza' },
  { id: 'solicitudes', label: 'Solicitud de docs' },
];

export function ContractsGeneratorTab({
  selectedTemplateId,
  onSelectTemplate,
  listings,
  expedientes,
  onSaveToExpediente,
}: ContractsGeneratorTabProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    getSampleValuesForTemplate(selectedTemplateId)
  );
  const [copied, setCopied] = useState(false);
  const [savingToExp, setSavingToExp] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [targetExpId, setTargetExpId] = useState<string>(expedientes[0]?.id ?? '__new__');
  const [newExpName, setNewExpName] = useState('');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [selectedListingId, setSelectedListingId] = useState('');

  useEffect(() => {
    setValues(getSampleValuesForTemplate(selectedTemplateId));
    setSelectedListingId('');
  }, [selectedTemplateId]);

  useEffect(() => {
    if (expedientes.length > 0 && targetExpId === '__new__' && !newExpName) {
      setTargetExpId(expedientes[0].id);
    }
  }, [expedientes, targetExpId, newExpName]);

  const template = getTemplateMeta(selectedTemplateId);
  const generatedDoc = useMemo(
    () => generateContractDocument(selectedTemplateId, values),
    [selectedTemplateId, values]
  );

  const groupedFields = useMemo(() => {
    const map = new Map<string, typeof template.fields>();
    for (const f of template.fields) {
      const list = map.get(f.section) ?? [];
      list.push(f);
      map.set(f.section, list);
    }
    return Array.from(map.entries());
  }, [template.fields]);

  const sampleListings = useMemo(() => listings.slice(0, 60), [listings]);

  const handleLoadFromListing = (id: string) => {
    setSelectedListingId(id);
    const listing = listings.find((l) => l.id === id);
    if (!listing) return;
    const addr = [
      listing.street,
      listing.streetNumber ? `n.º ${listing.streetNumber}` : '',
      listing.neighborhood,
      listing.city,
      listing.province,
    ]
      .filter(Boolean)
      .join(', ');
    setValues((prev) => ({
      ...prev,
      inmuebleDireccion: addr || prev.inmuebleDireccion,
      ciudadFirma: listing.city || prev.ciudadFirma,
      refInmueble: listing.rastreaReference || String(listing.reference || ''),
      superficie: listing.areaSqm ? `${listing.areaSqm} m²` : prev.superficie,
      rentaMensual:
        listing.operation !== 'Venta' && listing.price
          ? String(listing.price)
          : prev.rentaMensual,
      rentaObjetivo:
        listing.operation !== 'Venta' && listing.price
          ? String(listing.price)
          : prev.rentaObjetivo,
      precioVenta:
        listing.operation === 'Venta' && listing.price
          ? String(listing.price)
          : prev.precioVenta,
      precioPublicado: listing.price ? `${listing.price.toLocaleString('es-ES')} €` : prev.precioPublicado,
      arrendadorNombre: listing.advertiserName || prev.arrendadorNombre,
      propietarioNombre: listing.advertiserName || prev.propietarioNombre,
      propietarioContacto: listing.phoneFull || prev.propietarioContacto,
    }));
  };

  const handleCopyText = async () => {
    const text = renderDocumentToPlainText(generatedDoc);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback
    }
  };

  const handleDownloadTxt = () => {
    const text = renderDocumentToPlainText(generatedDoc);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${template.id}-${generatedDoc.referenceCode}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadWord = () => {
    const html = renderDocumentToHtml(generatedDoc);
    const blob = new Blob(['\ufeff', html], {
      type: 'application/msword;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${template.id}-${generatedDoc.referenceCode}.doc`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handlePrintA4 = () => {
    const html = renderDocumentToHtml(generatedDoc);
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.setAttribute('sandbox', 'allow-same-origin allow-modals');
    document.body.appendChild(iframe);
    iframe.srcdoc = html;
    iframe.onload = () => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      window.setTimeout(() => iframe.remove(), 1200);
    };
  };

  const handleConfirmSaveToExpediente = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingToExp(true);
    try {
      const html = renderDocumentToHtml(generatedDoc);
      await onSaveToExpediente({
        templateId: template.id,
        title: `${template.shortTitle} · ${values.inmuebleDireccion || generatedDoc.referenceCode}`,
        expedienteId: targetExpId,
        newExpedienteName: targetExpId === '__new__' ? newExpName.trim() : undefined,
        htmlContent: html,
      });
      setSaveDialogOpen(false);
      setNewExpName('');
      setSaveFeedback('Documento guardado en el expediente y listo para consultar o imprimir.');
      window.setTimeout(() => setSaveFeedback(null), 3500);
    } finally {
      setSavingToExp(false);
    }
  };

  return (
    <div className="space-y-5" data-testid="contracts-generator-tab">
      {/* Template selector grouped */}
      <div className="rounded-2xl border border-[#dce3ec] bg-white p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          {GROUP_ORDER.map((group) => {
            const items = CONTRACT_TEMPLATES.filter((t) => t.group === group.id);
            return (
              <div key={group.id} className="space-y-1.5">
                <p className="text-[11px] font-extrabold text-[#4f6278]">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {items.map((tpl) => {
                    const active = tpl.id === selectedTemplateId;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        data-testid={`template-btn-${tpl.id}`}
                        onClick={() => onSelectTemplate(tpl.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-bold transition-colors ${
                          active
                            ? 'border-[#0f2342] bg-[#0f2342] text-white'
                            : 'border-[#e2e8f0] bg-[#f8fafc] text-[#0f2342] hover:border-[#0f2342]/40 hover:bg-white'
                        }`}
                      >
                        <span className="truncate">{tpl.shortTitle}</span>
                        <span
                          className={`shrink-0 font-mono text-[10px] ${
                            active ? 'text-white/75' : 'text-[#64748b]'
                          }`}
                        >
                          {tpl.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Active template summary + autofill helpers */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-3.5">
          <div className="min-w-0">
            <h2 className="font-display text-base font-extrabold text-[#06143d]">
              {template.title}
            </h2>
            <p className="mt-0.5 text-xs text-[#4f6278]">
              {template.legalBasis} · {template.description}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {sampleListings.length > 0 && (
              <select
                value={selectedListingId}
                onChange={(e) => handleLoadFromListing(e.target.value)}
                aria-label="Cargar datos de un anuncio del catálogo"
                className="h-8 max-w-[230px] rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-semibold text-[#0f2342] focus:border-[#0f2342] focus:outline-none"
              >
                <option value="">Cargar desde anuncio…</option>
                {sampleListings.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.street || l.neighborhood} · {l.price.toLocaleString('es-ES')} €
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => setValues(getSampleValuesForTemplate(template.id))}
              className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#0f2342] hover:bg-[#f4f6f9]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#ff4d36]" aria-hidden="true" />
              <span>Rellenar ejemplo</span>
            </button>
            <button
              type="button"
              onClick={() => setValues({})}
              className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#64748b] hover:bg-[#f4f6f9]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Vaciar</span>
            </button>
          </div>
        </div>
      </div>

      {saveFeedback && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800"
        >
          <FileCheck2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{saveFeedback}</span>
        </div>
      )}

      {/* Main split: Form + Live A4 Document Preview */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Form column */}
        <div className="space-y-4 xl:col-span-5">
          {groupedFields.map(([sectionName, fields]) => (
            <section
              key={sectionName}
              className="rounded-2xl border border-[#dce3ec] bg-white p-4 space-y-3"
            >
              <h3 className="border-b border-[#eef2f6] pb-2 font-display text-xs font-extrabold tracking-tight text-[#0f2342]">
                {sectionName}
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {fields.map((field) => (
                  <div
                    key={field.key}
                    className={field.half ? 'sm:col-span-1' : 'sm:col-span-2'}
                  >
                    <label
                      htmlFor={`contract-field-${field.key}`}
                      className="mb-1 block text-[11px] font-bold text-[#334155]"
                    >
                      {field.label}
                    </label>
                    {field.type === 'textarea' ? (
                      <textarea
                        id={`contract-field-${field.key}`}
                        rows={field.rows ?? 3}
                        value={values[field.key] ?? ''}
                        placeholder={field.placeholder}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        className="w-full rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-3 py-2 text-xs text-[#0f2342] focus:border-[#0f2342] focus:bg-white focus:outline-none"
                      />
                    ) : field.type === 'select' ? (
                      <select
                        id={`contract-field-${field.key}`}
                        value={values[field.key] ?? field.options?.[0]?.value ?? ''}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-2.5 text-xs font-medium text-[#0f2342] focus:border-[#0f2342] focus:bg-white focus:outline-none"
                      >
                        {(field.options ?? []).map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={`contract-field-${field.key}`}
                        type={field.type}
                        value={values[field.key] ?? ''}
                        placeholder={field.placeholder}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-3 text-xs text-[#0f2342] focus:border-[#0f2342] focus:bg-white focus:outline-none"
                      />
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Live A4 legal preview */}
        <div className="space-y-3 xl:col-span-7">
          {/* Output action toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#dce3ec] bg-white px-4 py-3">
            <span className="font-mono text-[11px] font-bold text-[#4f6278]">
              Vista previa A4 · {generatedDoc.referenceCode}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="contract-save-expediente-btn"
                onClick={() => setSaveDialogOpen(true)}
                className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0b7a4b] px-3 text-xs font-extrabold text-white hover:bg-[#09613c]"
              >
                <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Guardar en expediente</span>
              </button>
              <button
                type="button"
                onClick={handlePrintA4}
                className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0f2342] px-3 text-xs font-extrabold text-white hover:bg-[#ff4d36]"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Imprimir / PDF</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadWord}
                className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-bold text-[#0f2342] hover:bg-[#f4f6f9]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Word (.doc)</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-bold text-[#0f2342] hover:bg-[#f4f6f9]"
              >
                <span>TXT</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopyText()}
                className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-bold text-[#0f2342] hover:bg-[#f4f6f9]"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[#0b7a4b]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
          </div>

          {/* Paper sheet */}
          <article
            id="contract-a4-preview"
            data-testid="contract-a4-preview"
            className="rounded-2xl border border-[#cbd5e1] bg-white p-6 text-[#1e293b] shadow-sm sm:p-10"
            style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
          >
            <header className="border-b-2 border-[#0f2342] pb-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold tracking-tight text-[#0f2342] sm:text-xl">
                    {generatedDoc.title}
                  </h3>
                  <p className="mt-1 font-sans text-xs text-[#475569]">
                    {generatedDoc.subtitle}
                  </p>
                </div>
                <div className="shrink-0 text-right font-mono text-[11px] text-[#334155]">
                  <div className="font-bold text-[#0f2342]">{generatedDoc.referenceCode}</div>
                  <div>{generatedDoc.legalBasis}</div>
                </div>
              </div>
              <p className="mt-3 text-xs font-bold text-[#0f2342]">
                {generatedDoc.datePlaceLine}
              </p>
            </header>

            <div className="mt-5 space-y-5 text-[13px] leading-relaxed">
              {generatedDoc.sections.map((section, sIdx) => (
                <section key={sIdx} className="space-y-2">
                  <h4 className="border-b border-[#cbd5e1] pb-1 font-sans text-xs font-extrabold tracking-wide text-[#0f2342]">
                    {section.heading}
                  </h4>
                  {section.paragraphs.map((p, pIdx) => (
                    <p key={pIdx} className="text-justify">
                      {p}
                    </p>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="list-disc space-y-1 pl-5">
                      {section.bullets.map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  )}
                  {section.table && (
                    <div className="overflow-x-auto pt-1">
                      <table className="w-full border-collapse font-sans text-xs">
                        <thead>
                          <tr>
                            {section.table.headers.map((h, hIdx) => (
                              <th
                                key={hIdx}
                                className="border border-[#cbd5e1] bg-[#f1f5f9] px-3 py-2 text-left font-bold text-[#0f2342]"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {section.table.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className="border border-[#cbd5e1] px-3 py-1.5 align-top text-[#1e293b]"
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              ))}
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2">
              {generatedDoc.signatures.map((sig, i) => (
                <div key={i} className="pt-2">
                  <p className="font-sans text-[11px] font-extrabold text-[#0f2342] uppercase">
                    {sig.role}
                  </p>
                  <div className="mt-12 border-t border-[#334155] pt-1.5 font-sans">
                    <p className="text-xs font-bold text-[#0f172a]">{sig.name}</p>
                    <p className="text-[11px] text-[#475569]">{sig.idLabel}</p>
                  </div>
                </div>
              ))}
            </div>

            <footer className="mt-8 border-t border-[#cbd5e1] pt-3 font-sans text-[11px] leading-relaxed text-[#64748b]">
              {generatedDoc.footerNotice}
            </footer>
          </article>
        </div>
      </div>

      {/* Save to Expediente modal */}
      {saveDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Guardar documento en expediente"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06143d]/60 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSaveDialogOpen(false);
          }}
        >
          <form
            onSubmit={(e) => void handleConfirmSaveToExpediente(e)}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xl"
          >
            <div>
              <h3 className="font-display text-base font-extrabold text-[#06143d]">
                Archivar documento en un expediente
              </h3>
              <p className="mt-1 text-xs text-[#4f6278]">
                Quedará catalogado en tu pestaña «Expedientes y archivo» para verlo, imprimirlo o descargarlo cuando quieras.
              </p>
            </div>
            <div>
              <label htmlFor="save-exp-select" className="mb-1 block text-xs font-bold text-[#334155]">
                Selecciona expediente
              </label>
              <select
                id="save-exp-select"
                value={targetExpId}
                onChange={(e) => setTargetExpId(e.target.value)}
                className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs text-[#0f2342] focus:border-[#0f2342] focus:outline-none"
              >
                {expedientes.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name}
                  </option>
                ))}
                <option value="__new__">+ Crear nuevo expediente…</option>
              </select>
            </div>
            {targetExpId === '__new__' && (
              <div>
                <label htmlFor="save-exp-new-name" className="mb-1 block text-xs font-bold text-[#334155]">
                  Nombre del nuevo expediente
                </label>
                <input
                  id="save-exp-new-name"
                  required
                  value={newExpName}
                  onChange={(e) => setNewExpName(e.target.value)}
                  placeholder="Ej.: Alquiler C/ Sueca 38, 3º6 — Carlos Martín"
                  className="h-9 w-full rounded-lg border border-[#cbd5e1] px-3 text-xs text-[#0f2342] focus:border-[#0f2342] focus:outline-none"
                />
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSaveDialogOpen(false)}
                className="h-9 rounded-lg border border-[#d6dee8] bg-white px-4 text-xs font-bold text-[#4f6278] hover:bg-[#f4f6f9]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingToExp}
                className="h-9 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white hover:bg-[#09613c] disabled:opacity-60"
              >
                {savingToExp ? 'Guardando…' : 'Guardar en expediente'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
