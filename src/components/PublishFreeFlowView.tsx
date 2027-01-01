import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Home,
  ImagePlus,
  MapPin,
  Phone,
  SlidersHorizontal,
  Trash2,
  Upload,
} from 'lucide-react';
import type { PropertyType } from '../types';
import type { UnifiedPropertyRecord } from '../lib/unifiedProperties';
import type { ValuationPrefillPayload } from './PropertyValuationView';

interface PublishFreeFlowViewProps {
  prefill?: ValuationPrefillPayload | null;
  onBackHome: () => void;
  onCompletePublish: (record: UnifiedPropertyRecord) => void;
  onOpenMyAds: () => void;
}

export function PublishFreeFlowView({
  prefill,
  onBackHome,
  onCompletePublish,
  onOpenMyAds,
}: PublishFreeFlowViewProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [photos, setPhotos] = useState<string[]>([]);
  const [operation, setOperation] = useState<'Alquiler' | 'Venta'>('Alquiler');
  const [propertyType, setPropertyType] = useState<PropertyType>(
    prefill?.propertyType || 'Piso'
  );
  const [city, setCity] = useState(prefill?.city || 'València');
  const [neighborhood, setNeighborhood] = useState(prefill?.neighborhood || '');
  const [street, setStreet] = useState('');
  const [price, setPrice] = useState<number>(prefill?.rentPrice || 950);
  const [areaSqm, setAreaSqm] = useState<number>(prefill?.areaSqm || 80);
  const [rooms, setRooms] = useState<number>(prefill?.rooms || 2);
  const [bathrooms, setBathrooms] = useState<number>(prefill?.bathrooms || 1);
  const [hasElevator, setHasElevator] = useState<boolean>(
    prefill?.extras.hasElevator ?? true
  );
  const [hasTerrace, setHasTerrace] = useState<boolean>(
    prefill?.extras.hasTerrace ?? false
  );
  const [isFurnished, setIsFurnished] = useState<boolean>(
    prefill?.extras.isFurnished ?? true
  );
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [createdRef, setCreatedRef] = useState<string>('');
  const [activeAnchor, setActiveAnchor] = useState<string>('free-fotos');

  const jumpToAnchor = (targetStep: 1 | 2 | 3, anchorId: string) => {
    setActiveAnchor(anchorId);
    setStep(targetStep);
    window.setTimeout(() => {
      const el = document.getElementById(anchorId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const remaining = Math.max(0, 10 - photos.length);
    const chosen = Array.from(files).slice(0, remaining);
    for (const file of chosen) {
      if (!file.type.startsWith('image/')) continue;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => (prev.length < 10 ? [...prev, reader.result as string] : prev));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOperationChange = (next: 'Alquiler' | 'Venta') => {
    setOperation(next);
    if (prefill) {
      setPrice(next === 'Venta' ? prefill.salePrice : prefill.rentPrice);
    } else if (next === 'Venta' && price < 15000) {
      setPrice(195000);
    } else if (next === 'Alquiler' && price >= 15000) {
      setPrice(950);
    }
  };

  const handleNextFromDetails = () => {
    if (!city.trim()) {
      setError('Indica la ciudad donde se encuentra el inmueble.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError('Indica un precio válido mayor que 0.');
      return;
    }
    if (!ownerName.trim() || !ownerPhone.trim()) {
      setError('Incluye tu nombre y teléfono/WhatsApp para que los interesados puedan contactarte.');
      return;
    }
    setError(null);
    setStep(3);
  };

  const handleConfirmPublish = () => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const refCode = `PRO-${String(Date.now()).slice(-5)}`;

    const record: UnifiedPropertyRecord = {
      id: `owner-free-${Date.now()}`,
      reference: refCode,
      source: 'propietario',
      operation,
      propertyType,
      province: 'Valencia',
      city: city.trim(),
      neighborhood: neighborhood.trim() || city.trim(),
      street: street.trim(),
      price: Math.round(price),
      areaSqm: Math.max(10, Math.round(areaSqm)),
      rooms: Math.max(0, Math.round(rooms)),
      bathrooms: Math.max(1, Math.round(bathrooms)),
      hasElevator,
      hasTerrace,
      isFurnished,
      hasBalcony: prefill?.extras.hasBalcony ?? false,
      hasParking: prefill?.extras.hasParking ?? false,
      hasAirConditioning: prefill?.extras.hasAirConditioning ?? false,
      description:
        description.trim() ||
        `${propertyType} en ${operation.toLowerCase()} en ${neighborhood.trim() || city.trim()}. Trato directo con el propietario.`,
      ownerName: ownerName.trim(),
      ownerPhone: ownerPhone.trim(),
      portal: 'RastreaPisos Directo',
      publishedDate: `${dd}/${mm}/${now.getFullYear()}`,
      status: 'activa',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      photosCount: photos.length,
    } as unknown as UnifiedPropertyRecord;

    onCompletePublish(record);
    setCreatedRef(refCode);
    setStep(4);
  };

  const leftAnchors = [
    { id: 'free-fotos', label: `Fotos (${photos.length})`, step: 1 as const, icon: ImagePlus, done: photos.length > 0 },
    { id: 'free-datos-basicos', label: 'Datos básicos', step: 2 as const, icon: Home, done: price > 0 },
    { id: 'free-ubicacion', label: 'Ubicación', step: 2 as const, icon: MapPin, done: Boolean(city.trim() && neighborhood.trim()) },
    { id: 'free-caracteristicas', label: 'Características', step: 2 as const, icon: SlidersHorizontal, done: areaSqm > 0 && rooms >= 0 },
    { id: 'free-contacto', label: 'Contacto', step: 2 as const, icon: Phone, done: Boolean(ownerName.trim() && ownerPhone.trim()) },
    { id: 'free-descripcion', label: 'Descripción', step: 2 as const, icon: FileText, done: description.trim().length >= 10 },
    { id: 'free-revision', label: 'Revisar y publicar', step: 3 as const, icon: CheckCircle2, done: step === 4 },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12" data-testid="publicar-gratis-view">
      <div className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-[#06143d] px-5 py-6 text-white sm:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Volver a inicio</span>
        </button>
        <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          Publica tu anuncio gratis en 3 pasos
        </h1>
        <p className="mt-1 text-sm text-white/80">
          Sin comisiones de agencia ni tarjeta obligatoria. Puedes completar tu anuncio incluso antes de crear cuenta.
        </p>

        {step < 4 && (
          <div className="mt-5 grid grid-cols-3 gap-2">
            {[
              { n: 1, label: '1. Subir fotos' },
              { n: 2, label: '2. Completar datos' },
              { n: 3, label: '3. Revisar y publicar' },
            ].map((s) => (
              <div
                key={s.n}
                className={`rounded-lg px-3 py-2 text-center text-xs font-bold ${
                  step === s.n
                    ? 'bg-[#ff4d36] text-white'
                    : step > s.n
                    ? 'bg-[#0b7a4b] text-white'
                    : 'bg-white/10 text-white/75'
                }`}
              >
                {s.label}
              </div>
            ))}
          </div>
        )}
      </div>

      <div
        className={
          step < 4
            ? 'grid grid-cols-1 gap-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start'
            : ''
        }
      >
        {step < 4 && (
          <nav
            aria-label="Secciones de la ficha de alta"
            data-testid="publish-free-anchors"
            className="rounded-2xl border border-[#dce3ec] bg-white p-3 shadow-xs lg:sticky lg:top-28"
          >
            <p className="mb-2 px-2 text-[11px] font-extrabold tracking-wide text-[#64748b] uppercase">
              Secciones de la ficha
            </p>
            <ul className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
              {leftAnchors.map((item) => {
                const Icon = item.icon;
                const isActive =
                  step === item.step &&
                  (item.step !== 2 || activeAnchor === item.id);
                return (
                  <li key={item.id} className="shrink-0 lg:shrink">
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        jumpToAnchor(item.step, item.id);
                      }}
                      aria-current={isActive ? 'location' : undefined}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                        isActive
                          ? 'border-[#06143d] bg-[#06143d] text-white'
                          : 'border-transparent text-[#334155] hover:border-[#dce3ec] hover:bg-[#f8fafc] hover:text-[#06143d]'
                      }`}
                    >
                      <span className="inline-flex min-w-0 items-center gap-2">
                        <Icon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActive
                              ? 'text-[#ff8f80]'
                              : item.done
                              ? 'text-[#0b7a4b]'
                              : 'text-[#64748b]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.done && (
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActive ? 'text-emerald-300' : 'text-[#0b7a4b]'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        <div className="min-w-0">

      {step === 1 && (
        <div
          id="free-fotos"
          className="scroll-mt-28 space-y-5 rounded-2xl border border-[#dce3ec] bg-white p-6"
        >
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#06143d]">
              Paso 1: Añade las fotos del inmueble
            </h2>
            <p className="mt-1 text-xs text-[#5c6f84]">
              Puedes subir hasta 10 fotografías ahora o continuar sin fotos y añadirlas después desde «Mis anuncios».
            </p>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#cbd5e1] bg-[#f8fafc] p-8 text-center transition-colors hover:border-[#ff4d36]">
            <Upload className="h-8 w-8 text-[#0f2342]" aria-hidden="true" />
            <span className="mt-2 text-sm font-extrabold text-[#06143d]">
              Seleccionar fotos desde tu dispositivo
            </span>
            <span className="mt-1 text-xs text-[#5c6f84]">JPG, PNG o WEBP · hasta 10 imágenes</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleFiles(e.target.files)}
              className="sr-only"
            />
          </label>

          {photos.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {photos.map((src, idx) => (
                <div
                  key={`${idx}-${src.slice(0, 16)}`}
                  className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-[#e2e8f0]"
                >
                  <img
                    src={src}
                    alt={`Foto ${idx + 1} del anuncio`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label={`Eliminar foto ${idx + 1}`}
                    className="absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-md bg-[#06143d]/80 text-white hover:bg-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[#e2e8f0] pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c6f84] tabular-nums">
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              {photos.length} / 10 fotos seleccionadas
            </span>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#ff4d36] px-5 text-xs font-extrabold text-white hover:bg-[#e63e28]"
            >
              <span>Continuar a detalles</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5 rounded-2xl border border-[#dce3ec] bg-white p-6">
          <h2 className="font-display text-lg font-extrabold text-[#06143d]">
            Paso 2: Describe tu propiedad
          </h2>
          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
              {error}
            </p>
          )}

          <section id="free-datos-basicos" className="scroll-mt-28 space-y-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc]/60 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#06143d] uppercase">
              <Home className="h-4 w-4 text-[#ff4d36]" aria-hidden="true" />
              <span>Datos básicos</span>
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:w-72">
              {(['Alquiler', 'Venta'] as const).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => handleOperationChange(op)}
                  className={`h-10 rounded-lg border text-xs font-extrabold ${
                    operation === op
                      ? 'border-[#0f2342] bg-[#0f2342] text-white'
                      : 'border-[#cbd5e1] bg-white text-[#475569]'
                  }`}
                >
                  {op}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="font-bold text-[#0f2342]">Tipo</span>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
                >
                  <option value="Piso">Piso</option>
                  <option value="Ático">Ático</option>
                  <option value="Estudio">Estudio</option>
                  <option value="Habitación">Habitación</option>
                </select>
              </label>
              <label className="block text-xs">
                <span className="font-bold text-[#0f2342]">
                  Precio ({operation === 'Venta' ? '€' : '€/mes'})
                </span>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value) || 0)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 font-mono text-sm font-bold tabular-nums"
                />
              </label>
            </div>
          </section>

          <section id="free-ubicacion" className="scroll-mt-28 space-y-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc]/60 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#06143d] uppercase">
              <MapPin className="h-4 w-4 text-[#ff4d36]" aria-hidden="true" />
              <span>Ubicación</span>
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block text-xs">
                <span className="font-bold text-[#0f2342]">Ciudad</span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
                />
              </label>
              <label className="block text-xs">
                <span className="font-bold text-[#0f2342]">Barrio</span>
                <input
                  type="text"
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  placeholder="Ej. Russafa"
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
                />
              </label>
              <label className="block text-xs">
                <span className="font-bold text-[#0f2342]">Calle (opcional)</span>
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="Ej. Calle Sueca"
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
                />
              </label>
            </div>
          </section>

          <section id="free-caracteristicas" className="scroll-mt-28 space-y-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc]/60 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#06143d] uppercase">
              <SlidersHorizontal className="h-4 w-4 text-[#ff4d36]" aria-hidden="true" />
              <span>Características y extras</span>
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <label className="block text-xs">
                <span className="font-bold text-[#0f2342]">m²</span>
                <input
                  type="number"
                  value={areaSqm}
                  onChange={(e) => setAreaSqm(Number(e.target.value) || 0)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 font-mono text-sm font-bold tabular-nums"
                />
              </label>
              <label className="block text-xs">
                <span className="font-bold text-[#0f2342]">Habs.</span>
                <input
                  type="number"
                  value={rooms}
                  onChange={(e) => setRooms(Number(e.target.value) || 0)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 font-mono text-sm font-bold tabular-nums"
                />
              </label>
              <label className="block text-xs">
                <span className="font-bold text-[#0f2342]">Baños</span>
                <input
                  type="number"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(Number(e.target.value) || 1)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 font-mono text-sm font-bold tabular-nums"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-semibold text-[#0f2342]">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={hasElevator}
                  onChange={(e) => setHasElevator(e.target.checked)}
                  className="h-4 w-4 accent-[#ff4d36]"
                />
                Ascensor
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={hasTerrace}
                  onChange={(e) => setHasTerrace(e.target.checked)}
                  className="h-4 w-4 accent-[#ff4d36]"
                />
                Terraza
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isFurnished}
                  onChange={(e) => setIsFurnished(e.target.checked)}
                  className="h-4 w-4 accent-[#ff4d36]"
                />
                Amueblado
              </label>
            </div>
          </section>

          <section id="free-contacto" className="scroll-mt-28 space-y-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc]/60 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#06143d] uppercase">
              <Phone className="h-4 w-4 text-[#ff4d36]" aria-hidden="true" />
              <span>Contacto</span>
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="font-bold text-[#0f2342]">Nombre del propietario</span>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Tu nombre"
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
                />
              </label>
              <label className="block text-xs">
                <span className="font-bold text-[#0f2342]">Teléfono / WhatsApp</span>
                <input
                  type="tel"
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  placeholder="600 000 000"
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
                />
              </label>
            </div>
          </section>

          <section id="free-descripcion" className="scroll-mt-28 space-y-2 rounded-xl border border-[#e2e8f0] bg-[#f8fafc]/60 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#06143d] uppercase">
              <FileText className="h-4 w-4 text-[#ff4d36]" aria-hidden="true" />
              <span>Descripción</span>
            </h3>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Luz natural, gastos de comunidad, disponibilidad, requisitos..."
              className="w-full rounded-lg border border-[#cbd5e1] bg-white p-3 text-sm"
            />
          </section>

          <div className="flex items-center justify-between border-t border-[#e2e8f0] pt-4">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="h-10 rounded-lg border border-[#cbd5e1] px-4 text-xs font-bold text-[#475569]"
            >
              Volver a fotos
            </button>
            <button
              type="button"
              onClick={handleNextFromDetails}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#ff4d36] px-5 text-xs font-extrabold text-white hover:bg-[#e63e28]"
            >
              <span>Revisar anuncio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div
          id="free-revision"
          className="scroll-mt-28 space-y-5 rounded-2xl border border-[#dce3ec] bg-white p-6"
        >
          <h2 className="font-display text-lg font-extrabold text-[#06143d]">
            Paso 3: Revisa antes de publicar
          </h2>
          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 space-y-2 text-sm">
            <p className="font-extrabold text-[#06143d]">
              {propertyType} en {operation} · {neighborhood || city} ({city})
            </p>
            <p className="font-mono text-2xl font-extrabold text-[#0b7a4b] tabular-nums">
              {price.toLocaleString('es-ES')} €{operation === 'Venta' ? '' : '/mes'}
            </p>
            <p className="text-xs text-[#4f6278] tabular-nums">
              {areaSqm} m² · {rooms} hab. · {bathrooms} baño(s) · {photos.length} foto(s)
            </p>
            <p className="text-xs text-[#334155]">
              Contacto: <strong>{ownerName}</strong> ({ownerPhone})
            </p>
            {description && <p className="pt-1 text-xs text-[#4f6278]">{description}</p>}
          </div>
          <div className="flex items-center justify-between border-t border-[#e2e8f0] pt-4">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="h-10 rounded-lg border border-[#cbd5e1] px-4 text-xs font-bold text-[#475569]"
            >
              Editar datos
            </button>
            <button
              type="button"
              data-testid="confirm-publish-free-btn"
              onClick={handleConfirmPublish}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#0b7a4b] px-6 text-sm font-extrabold text-white hover:bg-[#09623d]"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Publicar gratis ahora</span>
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4 rounded-2xl border border-[#bbf7d0] bg-[#ecfdf5] p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[#0b7a4b]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-extrabold text-[#06143d]">
            ¡Anuncio guardado con éxito!
          </h2>
          <p className="mx-auto max-w-md text-sm text-[#065f46]">
            Tu propiedad ha quedado registrada con la referencia{' '}
            <strong className="font-mono">{createdRef}</strong> en tu panel de «Mis anuncios».
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenMyAds}
              className="h-10 rounded-xl bg-[#0f2342] px-5 text-xs font-extrabold text-white hover:bg-[#1a3668]"
            >
              Ir a Mis anuncios
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="h-10 rounded-xl border border-[#0b7a4b] bg-white px-5 text-xs font-extrabold text-[#0b7a4b]"
            >
              Volver a inicio
            </button>
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  );
}
