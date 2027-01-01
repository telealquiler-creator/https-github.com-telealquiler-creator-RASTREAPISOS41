import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Home,
  Images,
  Lock,
  MessageCircle,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import type {
  AgencyMicrositeConfig,
  AgencyOperation,
  AgencyProperty,
  AgencyPropertyType,
} from '../lib/agencyMicrosite';
import { compressScreenshotFile } from '../lib/verifications';
import {
  type ExtractApplyMode,
  ScreenshotListingImporter,
} from './ScreenshotListingImporter';
import type {
  CroppedListingPhoto,
  ExtractedScreenshotPayload,
} from '../lib/screenshotPhotoCrop';
import {
  type PropertyQualityRecord,
  fetchQualitiesCatalogFromFirestore,
  loadLocalQualitiesCatalog,
} from '../lib/propertyQualities';
import { UnifiedQualitiesSection } from './UnifiedQualitiesSection';

interface AgencyMicrositeOwnerIntakeSectionProps {
  agency: AgencyMicrositeConfig;
  isAgentMode?: boolean;
  onSubmitProperty: (payload: {
    property: AgencyProperty;
    summaryMessage: string;
    ownerName: string;
    ownerPhone: string;
    ownerEmail: string;
  }) => Promise<void>;
}

const SOURCE_PORTALS = [
  'Directo propietario',
  'Idealista',
  'Fotocasa',
  'Pisos.com',
  'Milanuncios',
  'Yaencontre',
  'Habitaclia',
  'Wallapop',
  'Otro portal',
] as const;

const PROPERTY_TYPES: AgencyPropertyType[] = [
  'Piso',
  'Ático',
  'Chalet',
  'Estudio',
  'Habitación',
  'Local',
];

const ENERGY_RATINGS: Array<NonNullable<AgencyProperty['energyRating']>> = [
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
];

const CONDITIONS: Array<NonNullable<AgencyProperty['condition']>> = [
  'Obra nueva',
  'Reformado',
  'Buen estado',
  'A reformar',
];

const ORIENTATIONS = [
  'Sin especificar',
  'Norte',
  'Sur',
  'Este',
  'Oeste',
  'Noreste',
  'Noroeste',
  'Sureste',
  'Suroeste',
];

interface FeatureOption {
  key: keyof FeatureState;
  label: string;
}

interface FeatureState {
  hasElevator: boolean;
  hasTerrace: boolean;
  hasBalcony: boolean;
  hasGarage: boolean;
  hasStorage: boolean;
  hasAirConditioning: boolean;
  hasWardrobes: boolean;
  isFurnished: boolean;
  isEquippedKitchen: boolean;
  hasPool: boolean;
  hasGarden: boolean;
  isExterior: boolean;
  hasSecurityDoor: boolean;
  hasConcierge: boolean;
  isAccessible: boolean;
  petsAllowed: boolean;
}

const FEATURE_OPTIONS: FeatureOption[] = [
  { key: 'hasElevator', label: 'Ascensor' },
  { key: 'hasTerrace', label: 'Terraza' },
  { key: 'hasBalcony', label: 'Balcón' },
  { key: 'hasGarage', label: 'Garaje / Plaza' },
  { key: 'hasStorage', label: 'Trastero' },
  { key: 'hasAirConditioning', label: 'Aire acondicionado' },
  { key: 'hasWardrobes', label: 'Armarios empotrados' },
  { key: 'isFurnished', label: 'Amueblado' },
  { key: 'isEquippedKitchen', label: 'Cocina equipada' },
  { key: 'hasPool', label: 'Piscina' },
  { key: 'hasGarden', label: 'Jardín' },
  { key: 'isExterior', label: 'Exterior' },
  { key: 'hasSecurityDoor', label: 'Puerta blindada' },
  { key: 'hasConcierge', label: 'Portero / Conserje' },
  { key: 'isAccessible', label: 'Accesible mov. reducida' },
  { key: 'petsAllowed', label: 'Admite mascotas' },
];

const DEFAULT_FEATURES: FeatureState = {
  hasElevator: false,
  hasTerrace: false,
  hasBalcony: false,
  hasGarage: false,
  hasStorage: false,
  hasAirConditioning: false,
  hasWardrobes: false,
  isFurnished: false,
  isEquippedKitchen: false,
  hasPool: false,
  hasGarden: false,
  isExterior: false,
  hasSecurityDoor: false,
  hasConcierge: false,
  isAccessible: false,
  petsAllowed: false,
};

function normalizeWhatsappDigits(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (!digits) return '';
  if (digits.length === 9 && /^[6789]/.test(digits)) return `34${digits}`;
  return digits;
}

export function AgencyMicrositeOwnerIntakeSection({
  agency,
  isAgentMode = false,
  onSubmitProperty,
}: AgencyMicrositeOwnerIntakeSectionProps) {
  const photoFileInputRef = useRef<HTMLInputElement | null>(null);

  // Portal origin
  const [sourcePortal, setSourcePortal] = useState<string>('Directo propietario');
  const [sourceRef, setSourceRef] = useState('');

  // 1. Title & location
  const [operation, setOperation] = useState<AgencyOperation>('Venta');
  const [propertyType, setPropertyType] = useState<AgencyPropertyType>('Piso');
  const [title, setTitle] = useState('');
  const [address, setAddress] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [city, setCity] = useState(agency.city || 'València');
  const [province, setProvince] = useState('Valencia');
  const [floor, setFloor] = useState('');
  const [cadastralRef, setCadastralRef] = useState('');

  // 2. Price & terms
  const [price, setPrice] = useState('');
  const [communityFee, setCommunityFee] = useState('');
  const [deposit, setDeposit] = useState('');
  const [availableFrom, setAvailableFrom] = useState('');

  // 3. Surface & layout
  const [areaSqm, setAreaSqm] = useState('');
  const [usableAreaSqm, setUsableAreaSqm] = useState('');
  const [rooms, setRooms] = useState('3');
  const [bathrooms, setBathrooms] = useState('2');
  const [condition, setCondition] =
    useState<NonNullable<AgencyProperty['condition']>>('Buen estado');
  const [yearBuilt, setYearBuilt] = useState('');
  const [orientation, setOrientation] = useState('Sin especificar');
  const [heating, setHeating] = useState('');

  // 4. Characteristics (Idealista / Fotocasa / Pisos.com / Milanuncios / Yaencontre / Habitaclia)
  const [features, setFeatures] = useState<FeatureState>(DEFAULT_FEATURES);
  const [extraFeaturesText, setExtraFeaturesText] = useState('');
  const [qualitiesCatalog, setQualitiesCatalog] = useState<PropertyQualityRecord[]>(() =>
    loadLocalQualitiesCatalog()
  );
  const [selectedQualityNames, setSelectedQualityNames] = useState<string[]>([]);
  const [lastAddedQualities, setLastAddedQualities] = useState<string[]>([]);

  useEffect(() => {
    void fetchQualitiesCatalogFromFirestore().then((remote) => {
      if (remote && remote.length > 0) setQualitiesCatalog(remote);
    });
  }, []);

  // 5. Energy certificate
  const [energyRating, setEnergyRating] =
    useState<NonNullable<AgencyProperty['energyRating']>>('D');
  const [energyConsumption, setEnergyConsumption] = useState('');
  const [emissionsRating, setEmissionsRating] = useState<'' | NonNullable<AgencyProperty['emissionsRating']>>('');

  // 6. Full description
  const [description, setDescription] = useState('');

  // 7. Photos
  const [imageUrl, setImageUrl] = useState('');
  const [galleryPhotos, setGalleryPhotos] = useState<Array<{ id: string; name: string; dataUrl: string }>>([]);

  // 8. Private owner data (WhatsApp / phone first; email optional)
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerIdDoc, setOwnerIdDoc] = useState('');
  const [ownerNotes, setOwnerNotes] = useState('');

  // Optional co-owner section
  const [showCoOwner, setShowCoOwner] = useState(false);
  const [coOwnerName, setCoOwnerName] = useState('');
  const [coOwnerPhone, setCoOwnerPhone] = useState('');
  const [coOwnerEmail, setCoOwnerEmail] = useState('');
  const [coOwnerSharePct, setCoOwnerSharePct] = useState('');

  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdRef, setCreatedRef] = useState<string | null>(null);

  const numericPrice = Number(price.replace(/[^\d.]/g, '')) || 0;
  const numericArea = Number(areaSqm.replace(/[^\d.]/g, '')) || 0;
  const pricePerSqm = numericPrice > 0 && numericArea > 0 ? Math.round(numericPrice / numericArea) : 0;
  const waDigits = normalizeWhatsappDigits(ownerPhone);

  const toggleFeature = (key: keyof FeatureState) => {
    setFeatures((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleUploadExtraPhotos = async (files: File[]) => {
    const added: Array<{ id: string; name: string; dataUrl: string }> = [];
    for (const file of files.slice(0, 12)) {
      if (!file.type.startsWith('image/')) continue;
      try {
        const compressed = await compressScreenshotFile(file);
        added.push({
          id: `up-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          name: (file.name || 'Foto').slice(0, 80),
          dataUrl: compressed.dataUrl,
        });
      } catch {
        // ignore invalid image
      }
    }
    if (added.length > 0) {
      setGalleryPhotos((prev) => [...prev, ...added].slice(0, 20));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!address.trim() && !neighborhood.trim()) {
      setError('Indica la calle o el barrio del inmueble.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Introduce un precio orientativo válido.');
      return;
    }
    if (ownerName.trim().length < 2) {
      setError('Indica el nombre del propietario.');
      return;
    }
    if (!ownerPhone.trim() && !ownerEmail.trim()) {
      setError('Añade el teléfono/WhatsApp del propietario (o el correo si no tienes teléfono).');
      return;
    }
    if (!acceptedPrivacy) {
      setError('Confirma la autorización de privacidad para enviar la ficha a la agencia.');
      return;
    }

    setSubmitting(true);
    try {
      const refCode = `PROP-${String(agency.properties.length + 1).padStart(3, '0')}`;
      const generatedTitle =
        title.trim() ||
        `${propertyType} en ${neighborhood.trim() || city.trim()}`;

      const selectedFeatureLabels = FEATURE_OPTIONS
        .filter((f) => features[f.key])
        .map((f) => f.label);
      const customExtras = extraFeaturesText
        .split(/[\n,;]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      const mergedFeatures = Array.from(new Set([...selectedFeatureLabels, ...customExtras]));

      const photoUrls = galleryPhotos.map((p) => p.dataUrl);
      const newProperty: AgencyProperty = {
        id: `prop-own-${Date.now().toString(36)}`,
        reference: refCode,
        title: generatedTitle,
        operation,
        propertyType,
        price: numericPrice,
        city: city.trim() || agency.city || 'València',
        neighborhood: neighborhood.trim() || city.trim() || 'Centro',
        address: [address.trim(), postalCode.trim(), province.trim()]
          .filter(Boolean)
          .join(', ') || neighborhood.trim() || city.trim(),
        areaSqm: Math.max(0, Math.round(numericArea)),
        rooms: Math.max(0, Number(rooms) || 0),
        bathrooms: Math.max(0, Number(bathrooms) || 0),
        floor: floor.trim() || 'Consultar',
        description:
          description.trim() ||
          `${propertyType} en ${operation.toLowerCase()} remitido directamente por la propiedad.`,
        imageUrl:
          imageUrl.trim() ||
          photoUrls[0] ||
          '/src/assets/images/sketch_rp14_dining_lounge_1798378916891.jpg',
        gallery:
          photoUrls.length > 0
            ? photoUrls
            : imageUrl.trim()
            ? [imageUrl.trim()]
            : undefined,
        features: mergedFeatures,
        lat: agency.officeLat || 39.4699,
        lng: agency.officeLng || -0.3763,
        status: 'disponible',
        featured: false,
        hasElevator: features.hasElevator,
        isFurnished: features.isFurnished,
        petsAllowed: features.petsAllowed,
        condition,
        energyRating,
        energyConsumption: energyConsumption.trim() || undefined,
        emissionsRating: emissionsRating || undefined,
        orientation: orientation !== 'Sin especificar' ? orientation : undefined,
        heating: heating.trim() || undefined,
        yearBuilt: yearBuilt.trim() ? Number(yearBuilt.replace(/[^\d]/g, '')) || undefined : undefined,
        communityFee: communityFee.trim() ? Number(communityFee.replace(/[^\d]/g, '')) || undefined : undefined,
        deposit: deposit.trim() || undefined,
        availableFrom: availableFrom.trim() || undefined,
        published: false, // Pending agent review before showing publicly
        ownerName: ownerName.trim(),
        ownerPhone: ownerPhone.trim(),
        ownerEmail: ownerEmail.trim(),
        ownerIdDoc: ownerIdDoc.trim() || undefined,
        coOwnerName: showCoOwner ? coOwnerName.trim() || undefined : undefined,
        coOwnerPhone: showCoOwner ? coOwnerPhone.trim() || undefined : undefined,
        coOwnerEmail: showCoOwner ? coOwnerEmail.trim() || undefined : undefined,
        coOwnerSharePct: showCoOwner ? coOwnerSharePct.trim() || undefined : undefined,
        cadastralRef: cadastralRef.trim() || undefined,
        ownerNotes: [
          sourcePortal !== 'Directo propietario' ? `Origen: ${sourcePortal}` : '',
          sourceRef.trim() ? `Ref. portal: ${sourceRef.trim()}` : '',
          usableAreaSqm.trim() ? `Superficie útil: ${usableAreaSqm.trim()} m²` : '',
          ownerNotes.trim(),
        ]
          .filter(Boolean)
          .join(' · ') || undefined,
        createdAt: new Date().toISOString(),
      };

      const summaryMessage = [
        `Alta de inmueble (${refCode}) · ${operation} · ${propertyType}`,
        sourcePortal !== 'Directo propietario' ? `Portal origen: ${sourcePortal}${sourceRef ? ` (${sourceRef})` : ''}` : '',
        `Título: ${newProperty.title}`,
        `Ubicación: ${newProperty.address}, ${newProperty.neighborhood} (${newProperty.city})`,
        `Precio: ${numericPrice.toLocaleString('es-ES')} €${operation === 'Alquiler' ? '/mes' : ''}${pricePerSqm ? ` (${pricePerSqm} €/m²)` : ''}`,
        `Características: ${mergedFeatures.join(', ') || '—'}`,
        `Propietario: ${newProperty.ownerName} · Tel/WhatsApp: ${newProperty.ownerPhone || '—'} · Email: ${newProperty.ownerEmail || 'No indicado'}`,
        showCoOwner && coOwnerName.trim()
          ? `Copropietario: ${coOwnerName.trim()} (${coOwnerSharePct || '—'}%) · Tel: ${coOwnerPhone || '—'} · Email: ${coOwnerEmail || '—'}`
          : '',
        cadastralRef.trim() ? `Ref. catastral: ${cadastralRef.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      await onSubmitProperty({
        property: newProperty,
        summaryMessage,
        ownerName: newProperty.ownerName!,
        ownerPhone: newProperty.ownerPhone || '',
        ownerEmail: newProperty.ownerEmail || '',
      });

      setCreatedRef(refCode);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setSourcePortal('Directo propietario');
      setSourceRef('');
      setTitle('');
      setAddress('');
      setNeighborhood('');
      setPostalCode('');
      setPrice('');
      setCommunityFee('');
      setDeposit('');
      setAvailableFrom('');
      setAreaSqm('');
      setUsableAreaSqm('');
      setFloor('');
      setYearBuilt('');
      setOrientation('Sin especificar');
      setHeating('');
      setFeatures(DEFAULT_FEATURES);
      setExtraFeaturesText('');
      setEnergyConsumption('');
      setEmissionsRating('');
      setCadastralRef('');
      setImageUrl('');
      setGalleryPhotos([]);
      setDescription('');
      setOwnerName('');
      setOwnerPhone('');
      setOwnerEmail('');
      setOwnerIdDoc('');
      setOwnerNotes('');
      setCoOwnerName('');
      setCoOwnerPhone('');
      setCoOwnerEmail('');
      setCoOwnerSharePct('');
      setShowCoOwner(false);
      setAcceptedPrivacy(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleApplyExtracted = ({
    data,
    photos,
    mode = 'both',
    newlyCreatedQualities = [],
    canonicalFeatures = [],
  }: {
    data: ExtractedScreenshotPayload;
    photos: CroppedListingPhoto[];
    mode?: ExtractApplyMode;
    newlyCreatedQualities?: string[];
    canonicalFeatures?: string[];
  }) => {
    if (mode === 'both' || mode === 'data') {
      if (data.sourcePortal) {
        const matched = SOURCE_PORTALS.find(
          (p) => p.toLowerCase() === data.sourcePortal!.toLowerCase()
        );
        setSourcePortal(matched || 'Otro portal');
      }
      if (data.sourceRef) setSourceRef(data.sourceRef);
      if (data.operation === 'Venta' || data.operation === 'Alquiler') {
        setOperation(data.operation);
      }
      if (data.type && (PROPERTY_TYPES as string[]).includes(data.type)) {
        setPropertyType(data.type as AgencyPropertyType);
      }
      if (data.title) setTitle(data.title);
      const fullStreet = [data.street, data.streetNumber].filter(Boolean).join(', ');
      if (fullStreet) setAddress(fullStreet);
      if (data.city) setCity(data.city);
      if (data.province) setProvince(data.province);
      if (data.neighborhood) setNeighborhood(data.neighborhood);
      if (data.postalCode) setPostalCode(data.postalCode);
      if (data.price) setPrice(data.price.replace(/[^\d]/g, ''));
      if (data.communityFee) setCommunityFee(data.communityFee.replace(/[^\d]/g, ''));
      if (data.deposit) setDeposit(data.deposit);
      if (data.availableFrom) setAvailableFrom(data.availableFrom);
      if (data.areaSqm) setAreaSqm(data.areaSqm.replace(/[^\d]/g, ''));
      if (data.usableAreaSqm) setUsableAreaSqm(data.usableAreaSqm.replace(/[^\d]/g, ''));
      if (data.rooms) setRooms(data.rooms.replace(/[^\d]/g, ''));
      if (data.bathrooms) setBathrooms(data.bathrooms.replace(/[^\d]/g, ''));
      if (data.floor) setFloor(data.floor);
      if (data.yearBuilt) setYearBuilt(data.yearBuilt.replace(/[^\d]/g, ''));
      if (data.orientation) {
        const oMatch = ORIENTATIONS.find(
          (o) => o.toLowerCase() === data.orientation!.toLowerCase()
        );
        if (oMatch) setOrientation(oMatch);
      }
      if (data.heating) setHeating(data.heating);
      if (data.condition && (CONDITIONS as string[]).includes(data.condition)) {
        setCondition(data.condition as NonNullable<AgencyProperty['condition']>);
      }
      if (
        data.energyRating &&
        (ENERGY_RATINGS as string[]).includes(data.energyRating.toUpperCase())
      ) {
        setEnergyRating(
          data.energyRating.toUpperCase() as NonNullable<AgencyProperty['energyRating']>
        );
      }
      if (data.energyConsumption) setEnergyConsumption(data.energyConsumption);
      if (
        data.emissionsRating &&
        (ENERGY_RATINGS as string[]).includes(data.emissionsRating.toUpperCase())
      ) {
        setEmissionsRating(
          data.emissionsRating.toUpperCase() as NonNullable<AgencyProperty['emissionsRating']>
        );
      }

      setFeatures((prev) => {
        const next = { ...prev };
        for (const opt of FEATURE_OPTIONS) {
          const val = data[opt.key];
          if (typeof val === 'boolean') next[opt.key] = val;
        }
        return next;
      });
      if (canonicalFeatures.length > 0) {
        setQualitiesCatalog(loadLocalQualitiesCatalog());
        setSelectedQualityNames(canonicalFeatures);
        setLastAddedQualities(newlyCreatedQualities);
        setExtraFeaturesText(canonicalFeatures.join(', '));
      } else if (Array.isArray(data.featuresList) && data.featuresList.length > 0) {
        setExtraFeaturesText(data.featuresList.join(', '));
      }

      if (data.description) setDescription(data.description);
      if (data.advertiserName) setOwnerName(data.advertiserName);
      if (data.phoneFull) setOwnerPhone(data.phoneFull);
      if (data.ownerEmail) setOwnerEmail(data.ownerEmail);
    }

    if (mode === 'both' || mode === 'photos') {
      setGalleryPhotos(
        photos.map((p) => ({ id: p.id, name: p.name, dataUrl: p.dataUrl }))
      );
    }
  };

  return (
    <section
      data-testid="microsite-owner-intake-page"
      className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-16"
    >
      <p
        className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.2em] uppercase"
        style={{ color: '#A68329' }}
      >
        <Home className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Propietarios · Alta directa</span>
      </p>
      <h1
        className="mt-2 font-editorial-serif text-4xl font-semibold tracking-tight sm:text-5xl"
        style={{ color: agency.colors.textDark }}
      >
        Da de alta tu inmueble
      </h1>
      <p
        className="mt-2.5 max-w-2xl text-sm leading-relaxed sm:text-base"
        style={{ color: agency.colors.textMuted }}
      >
        {isAgentMode ? (
          <>
            Modo agente: pega la captura completa hecha con <strong>GoFullPage</strong> para autorrellenar todos los datos, características, nombre y teléfono del propietario y separar sus fotos automáticamente.
          </>
        ) : (
          <>
            Envíanos los datos principales de tu vivienda en un formulario claro y privado. El equipo de <strong>{agency.name}</strong> lo revisará contigo antes de publicarlo.
          </>
        )}
      </p>

      {/* Transparency / privacy guarantee */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#D4AD51]/45 bg-[#FAF7EE] px-5 py-3.5 text-xs leading-relaxed text-[#4B4331]">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#A68329]" aria-hidden="true" />
        <p>
          <strong>Privacidad total:</strong> el teléfono/WhatsApp, correo opcional, DNI y datos del copropietario <strong>nunca se publican</strong> en la web. Solo el equipo autorizado de {agency.name} los verá dentro de su ficha privada, y el anuncio no se publica hasta que lo reviséis juntos.
        </p>
      </div>

      {createdRef && (
        <div
          data-testid="microsite-owner-intake-confirmation"
          className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-emerald-950">
                ¡Ficha enviada correctamente a {agency.name}!
              </p>
              <p className="mt-1 text-xs text-emerald-900/85">
                Tu inmueble quedó guardado de forma privada en el CRM de la agencia con la referencia{' '}
                <strong className="font-mono">{createdRef}</strong>. Un agente revisará los datos y contactará contigo antes de publicarlo.
              </p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {isAgentMode && (
          <ScreenshotListingImporter
            variant="gold"
            showGoFullPageGuide
            title="Alta desde anuncio (solo agentes · requiere GoFullPage)"
            description="Pega la captura completa del anuncio en la celda de abajo y pulsa «Cargar datos y fotografías desde la imagen». Este bloque NO se muestra a los propietarios públicos."
            onApplyExtracted={handleApplyExtracted}
          />
        )}

        {/* 1. Title & location */}
        <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial-serif text-2xl font-semibold text-[#14171D]">
                1. {isAgentMode ? 'Portal, título y ubicación' : 'Título y ubicación'}
              </h2>
              <p className="mt-1 text-xs text-[#6B7280]">
                {isAgentMode
                  ? 'Datos principales del anuncio, origen y dirección exacta.'
                  : 'Indica el tipo de inmueble, si es venta o alquiler y dónde se encuentra.'}
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Portal de origen</span>
              <select
                value={sourcePortal}
                onChange={(e) => setSourcePortal(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              >
                {SOURCE_PORTALS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Referencia o ID del portal (opcional)</span>
              <input
                type="text"
                value={sourceRef}
                onChange={(e) => setSourceRef(e.target.value)}
                placeholder="Ej.: 104829310"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 font-mono text-sm outline-none focus:border-[#A68329]"
              />
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Operación *</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {(['Venta', 'Alquiler'] as const).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setOperation(op)}
                    className={`h-10 rounded-xl border text-xs font-extrabold transition-colors ${
                      operation === op
                        ? 'border-[#14171D] bg-[#14171D] text-white'
                        : 'border-black/15 bg-white text-[#4B5563] hover:bg-slate-50'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </label>

            <label className="block text-xs font-bold text-[#14171D]">
              <span>Tipo de inmueble *</span>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as AgencyPropertyType)}
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="mt-4 block text-xs font-bold text-[#14171D]">
            <span>Título del anuncio</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej.: Piso exterior reformado con balcón y ascensor en Ruzafa"
              className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
            />
          </label>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className="block text-xs font-bold text-[#14171D] sm:col-span-2">
              <span>Calle y número *</span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ej.: Calle Cádiz, 14, pta. 6"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Barrio / zona</span>
              <input
                type="text"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder="Ej.: Ruzafa"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-4">
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Ciudad</span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Provincia</span>
              <input
                type="text"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Código postal</span>
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="46006"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Planta</span>
              <input
                type="text"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                placeholder="Ej.: 3.ª exterior"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
          </div>

          <label className="mt-4 block text-xs font-bold text-[#14171D]">
            <span>Referencia catastral (privada, opcional)</span>
            <input
              type="text"
              value={cadastralRef}
              onChange={(e) => setCadastralRef(e.target.value)}
              placeholder="Ej.: 1234567YJ2713S0001AB"
              className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 font-mono text-sm outline-none focus:border-[#A68329]"
            />
          </label>
        </div>

        {/* 2. Price & terms */}
        <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial-serif text-2xl font-semibold text-[#14171D]">
              2. Precio y condiciones
            </h2>
            {pricePerSqm > 0 && (
              <span className="rounded-lg bg-[#FAF7EE] px-2.5 py-1 text-xs font-extrabold text-[#7A6120] tabular-nums">
                {pricePerSqm.toLocaleString('es-ES')} €/m²{operation === 'Alquiler' ? ' mes' : ''}
              </span>
            )}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-4">
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Precio {operation === 'Alquiler' ? '(€/mes)' : '(€)'} *</span>
              <input
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder={operation === 'Alquiler' ? '1100' : '240000'}
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Comunidad (€/mes)</span>
              <input
                type="number"
                min={0}
                value={communityFee}
                onChange={(e) => setCommunityFee(e.target.value)}
                placeholder="Ej.: 60"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Fianza / garantía</span>
              <input
                type="text"
                value={deposit}
                onChange={(e) => setDeposit(e.target.value)}
                placeholder={operation === 'Alquiler' ? 'Ej.: 1 mes' : 'Opcional'}
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Disponible desde</span>
              <input
                type="text"
                value={availableFrom}
                onChange={(e) => setAvailableFrom(e.target.value)}
                placeholder="Inmediato"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
          </div>
        </div>

        {/* 3. Surface & layout */}
        <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs">
          <h2 className="font-editorial-serif text-2xl font-semibold text-[#14171D]">
            3. Superficie y distribución
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-4">
            <label className="block text-xs font-bold text-[#14171D]">
              <span>m² construidos</span>
              <input
                type="number"
                min={0}
                value={areaSqm}
                onChange={(e) => setAreaSqm(e.target.value)}
                placeholder="90"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>m² útiles</span>
              <input
                type="number"
                min={0}
                value={usableAreaSqm}
                onChange={(e) => setUsableAreaSqm(e.target.value)}
                placeholder="82"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Habitaciones</span>
              <input
                type="number"
                min={0}
                value={rooms}
                onChange={(e) => setRooms(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Baños</span>
              <input
                type="number"
                min={0}
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-4">
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Estado</span>
              <select
                value={condition}
                onChange={(e) =>
                  setCondition(e.target.value as NonNullable<AgencyProperty['condition']>)
                }
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              >
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Año construcción</span>
              <input
                type="number"
                min={1800}
                max={2035}
                value={yearBuilt}
                onChange={(e) => setYearBuilt(e.target.value)}
                placeholder="1995"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Orientación</span>
              <select
                value={orientation}
                onChange={(e) => setOrientation(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              >
                {ORIENTATIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Calefacción</span>
              <input
                type="text"
                value={heating}
                onChange={(e) => setHeating(e.target.value)}
                placeholder="Gas / Bomba calor"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
          </div>
        </div>

        {/* 4. Characteristics & equipment */}
        <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs">
          <h2 className="font-editorial-serif text-2xl font-semibold text-[#14171D]">
            4. Características y equipamiento
          </h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            Marca todo el equipamiento y extras que incluye la vivienda.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {FEATURE_OPTIONS.map((opt) => (
              <label
                key={opt.key}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  features[opt.key]
                    ? 'border-[#14171D] bg-[#FAF7EE] text-[#14171D]'
                    : 'border-black/10 bg-white text-[#4B5563] hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={features[opt.key]}
                  onChange={() => toggleFeature(opt.key)}
                  className="h-4 w-4 rounded accent-[#14171D]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>

          <label className="mt-4 block text-xs font-bold text-[#14171D]">
            <span>Otras características (separadas por comas)</span>
            <input
              type="text"
              value={extraFeaturesText}
              onChange={(e) => setExtraFeaturesText(e.target.value)}
              placeholder="Ej.: Vistas despejadas, ventanas Climalit, suelo de parqué, galería…"
              className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
            />
          </label>

          <UnifiedQualitiesSection
            catalog={qualitiesCatalog}
            onChangeCatalog={setQualitiesCatalog}
            selectedNames={selectedQualityNames}
            onChangeSelectedNames={(next) => {
              setSelectedQualityNames(next);
              setExtraFeaturesText(next.join(', '));
            }}
            lastAddedNames={lastAddedQualities}
            lastSourcePortal={sourcePortal}
          />
        </div>

        {/* 5. Energy certificate */}
        <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs">
          <h2 className="font-editorial-serif text-2xl font-semibold text-[#14171D]">
            5. Certificado energético
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Consumo energético</span>
              <select
                value={energyRating}
                onChange={(e) =>
                  setEnergyRating(
                    e.target.value as NonNullable<AgencyProperty['energyRating']>
                  )
                }
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              >
                {ENERGY_RATINGS.map((r) => (
                  <option key={r} value={r}>
                    Letra {r}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>kWh/m² año (opcional)</span>
              <input
                type="text"
                value={energyConsumption}
                onChange={(e) => setEnergyConsumption(e.target.value)}
                placeholder="Ej.: 118 kWh/m² año"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Emisiones CO₂ (opcional)</span>
              <select
                value={emissionsRating}
                onChange={(e) =>
                  setEmissionsRating(
                    e.target.value as '' | NonNullable<AgencyProperty['emissionsRating']>
                  )
                }
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              >
                <option value="">Sin especificar</option>
                {ENERGY_RATINGS.map((r) => (
                  <option key={r} value={r}>
                    Letra {r}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* 6. Full Description */}
        <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs">
          <h2 className="font-editorial-serif text-2xl font-semibold text-[#14171D]">
            6. Descripción del anuncio
          </h2>
          <textarea
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descripción completa del inmueble: reformas hechas, luz natural, distribución, barrio, gastos de comunidad, IBI o disponibilidad…"
            className="mt-3 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#A68329]"
          />
        </div>

        {/* 7. Photographs */}
        <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial-serif text-2xl font-semibold text-[#14171D]">
                7. Fotografías del inmueble ({galleryPhotos.length})
              </h2>
              <p className="mt-1 text-xs text-[#6B7280]">
                {isAgentMode
                  ? 'Aquí aparecen las fotos recortadas de la captura y también puedes añadir imágenes directamente.'
                  : 'Sube las mejores fotos de tu vivienda para que el equipo pueda valorarla y presentarla.'}
              </p>
            </div>
            <input
              ref={photoFileInputRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                e.target.value = '';
                if (files.length > 0) void handleUploadExtraPhotos(files);
              }}
            />
            <button
              type="button"
              onClick={() => photoFileInputRef.current?.click()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#D4AD51]/60 bg-[#FAF7EE] px-3.5 text-xs font-extrabold text-[#6B5416] hover:bg-[#f4ecd5]"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Subir fotografías</span>
            </button>
          </div>

          {galleryPhotos.length > 0 ? (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {galleryPhotos.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="relative overflow-hidden rounded-xl border border-black/10 bg-slate-50"
                >
                  <img
                    src={photo.dataUrl}
                    alt={photo.name}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute top-1.5 left-1.5 rounded bg-[#111317]/85 px-1.5 py-0.5 text-[10px] font-bold text-[#F5D78E]">
                      Portada
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryPhotos((prev) => prev.filter((p) => p.id !== photo.id))
                    }
                    aria-label={`Quitar ${photo.name}`}
                    className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-white hover:bg-rose-600"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <p className="truncate px-2 py-1 text-[10.5px] font-semibold text-[#334155]">
                    {photo.name}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-black/15 bg-[#FAF9F6] px-4 py-6 text-center text-xs text-[#6B7280]">
              <Images className="mb-1.5 h-5 w-5 text-[#A68329]" aria-hidden="true" />
              <span>
                {isAgentMode
                  ? 'Aún no hay fotos cargadas. Usa el bloque superior para extraerlas de la captura o pulsa «Subir fotografías».'
                  : 'Aún no hay fotos cargadas. Pulsa «Subir fotografías» para añadir imágenes de tu vivienda.'}
              </span>
            </div>
          )}

          <label className="mt-4 block text-xs font-bold text-[#14171D]">
            <span>Enlace a foto principal o carpeta externa (opcional)</span>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
            />
          </label>
        </div>

        {/* 8. Private owner data (WhatsApp / phone first; email optional) */}
        <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial-serif text-2xl font-semibold text-[#14171D]">
                8. Datos del propietario
              </h2>
              <p className="mt-1 text-xs text-[#6B7280]">
                {isAgentMode
                  ? 'Nombre y teléfono/WhatsApp se extraen automáticamente si aparecen en la imagen. El email es opcional.'
                  : 'Solo el equipo de la agencia verá estos datos para contactar contigo. El email es opcional.'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10.5px] font-bold text-amber-900">
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Confidencial · No público</span>
            </span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Nombre completo del propietario *</span>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Nombre y apellidos"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Teléfono / WhatsApp del propietario *</span>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="tel"
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  placeholder="+34 600 000 000"
                  className="h-10 min-w-0 flex-1 rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
                />
                {waDigits.length >= 9 && (
                  <a
                    href={`https://wa.me/${waDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Abrir WhatsApp"
                    className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl bg-[#25D366] px-3 text-xs font-extrabold text-white hover:opacity-90"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">WhatsApp</span>
                  </a>
                )}
              </div>
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Email del propietario (opcional)</span>
              <input
                type="email"
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                placeholder="propietario@correo.com (no obligatorio)"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>DNI / NIE (opcional)</span>
              <input
                type="text"
                value={ownerIdDoc}
                onChange={(e) => setOwnerIdDoc(e.target.value)}
                placeholder="Ej.: 12345678Z"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 font-mono text-sm outline-none focus:border-[#A68329]"
              />
            </label>
          </div>

          <label className="mt-4 block text-xs font-bold text-[#14171D]">
            <span>Horario de contacto o notas privadas (opcional)</span>
            <input
              type="text"
              value={ownerNotes}
              onChange={(e) => setOwnerNotes(e.target.value)}
              placeholder="Ej.: Mejor por WhatsApp a partir de las 17h"
              className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
            />
          </label>

          {/* Optional Co-owner accordion */}
          <div className="mt-5 rounded-xl border border-dashed border-black/15 bg-[#FAF9F6] p-4">
            <button
              type="button"
              onClick={() => setShowCoOwner((v) => !v)}
              aria-expanded={showCoOwner}
              className="flex w-full items-center justify-between gap-2 text-left text-xs font-extrabold text-[#14171D]"
            >
              <span className="inline-flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-[#A68329]" aria-hidden="true" />
                <span>¿Hay un copropietario? (opcional)</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showCoOwner ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {showCoOwner && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-bold text-[#14171D]">
                  <span>Nombre del copropietario</span>
                  <input
                    type="text"
                    value={coOwnerName}
                    onChange={(e) => setCoOwnerName(e.target.value)}
                    placeholder="Nombre y apellidos"
                    className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
                  />
                </label>
                <label className="block text-xs font-bold text-[#14171D]">
                  <span>% participación (opcional)</span>
                  <input
                    type="text"
                    value={coOwnerSharePct}
                    onChange={(e) => setCoOwnerSharePct(e.target.value)}
                    placeholder="Ej.: 50"
                    className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
                  />
                </label>
                <label className="block text-xs font-bold text-[#14171D]">
                  <span>Teléfono / WhatsApp del copropietario</span>
                  <input
                    type="tel"
                    value={coOwnerPhone}
                    onChange={(e) => setCoOwnerPhone(e.target.value)}
                    placeholder="+34 600 000 000"
                    className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
                  />
                </label>
                <label className="block text-xs font-bold text-[#14171D]">
                  <span>Email del copropietario (opcional)</span>
                  <input
                    type="email"
                    value={coOwnerEmail}
                    onChange={(e) => setCoOwnerEmail(e.target.value)}
                    placeholder="copropietario@correo.com"
                    className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Consent & submit */}
        <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs">
          <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#374151]">
            <input
              type="checkbox"
              checked={acceptedPrivacy}
              onChange={(e) => setAcceptedPrivacy(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-[#14171D]"
            />
            <span>
              Autorizo a {agency.name} a registrar estos datos de forma privada en su CRM inmobiliario para contactar conmigo, preparar una valoración y gestionar el posible encargo de {operation.toLowerCase()}.
            </span>
          </label>

          {error && (
            <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5F6570]">
              <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>Sin compromiso ni publicación automática</span>
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 items-center justify-center rounded-xl px-6 text-xs font-extrabold tracking-wide uppercase transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{
                backgroundColor: agency.colors.accent,
                color: agency.colors.accentText,
              }}
            >
              {submitting ? 'Enviando ficha…' : 'Enviar ficha a la agencia'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
