import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Hash,
  History,
  MapPin,
  Mic,
  MicOff,
  PenTool,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  loadLastNaturalSearch,
  parseNaturalSearchQuery,
  saveLastNaturalSearch,
  type ParsedNaturalSearch,
  type SavedNaturalSearchEntry,
} from '../lib/naturalSearch';

interface NaturalSearchBarProps {
  initialOperation?: 'Alquiler' | 'Venta';
  variant?: 'hero' | 'compact';
  showSearchModesMenu?: boolean;
  onSubmitSearch: (parsed: ParsedNaturalSearch) => void;
  onSearchNearby?: () => void;
  onSearchByRefOrPhone?: (value: string) => void;
  onOpenMapDraw?: () => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

type SearchBarMode = 'natural' | 'ref_phone';

export function NaturalSearchBar({
  initialOperation = 'Alquiler',
  variant = 'hero',
  showSearchModesMenu = false,
  onSubmitSearch,
  onSearchNearby,
  onSearchByRefOrPhone,
  onOpenMapDraw,
}: NaturalSearchBarProps) {
  const [operation, setOperation] = useState<'Alquiler' | 'Venta'>(initialOperation);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<SearchBarMode>('natural');
  const [modesOpen, setModesOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const [lastSearch, setLastSearch] = useState<SavedNaturalSearchEntry | null>(() =>
    loadLastNaturalSearch()
  );
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const suppressNextFocusOpenRef = useRef(false);

  const focusInputWithoutOpeningMenu = () => {
    suppressNextFocusOpenRef.current = true;
    window.setTimeout(() => {
      inputRef.current?.focus();
      window.setTimeout(() => {
        suppressNextFocusOpenRef.current = false;
      }, 60);
    }, 0);
  };

  useEffect(() => {
    if (!modesOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setModesOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [modesOpen]);

  const previewParsed = useMemo(
    () =>
      mode === 'natural' && query.trim().length >= 3
        ? parseNaturalSearchQuery(query, operation)
        : null,
    [query, operation, mode]
  );

  const triggerSubmit = (raw: string, op: 'Alquiler' | 'Venta') => {
    const trimmed = raw.trim();
    if (mode === 'ref_phone' && onSearchByRefOrPhone && trimmed) {
      setModesOpen(false);
      onSearchByRefOrPhone(trimmed);
      return;
    }
    const parsed = parseNaturalSearchQuery(trimmed, op);
    const entry: SavedNaturalSearchEntry = {
      query: trimmed || (op === 'Venta' ? 'Inmuebles en venta' : 'Inmuebles en alquiler'),
      operation: parsed.operation ?? op,
      summary:
        parsed.summaryChips.length > 0
          ? parsed.summaryChips.join(' · ')
          : op === 'Venta'
          ? 'Inmuebles en venta'
          : 'Inmuebles en alquiler',
      savedAt: new Date().toISOString(),
    };
    saveLastNaturalSearch(entry);
    setLastSearch(entry);
    setModesOpen(false);
    onSubmitSearch(parsed);
  };

  const handleVoiceClick = () => {
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore stop errors
      }
      setListening(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      setVoiceNote(
        'La búsqueda por voz no está disponible en este navegador. Escribe tu consulta en lenguaje natural.'
      );
      return;
    }
    try {
      const recognition = new Rec();
      recognition.lang = 'es-ES';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;
      setMode('natural');
      setModesOpen(false);
      setListening(true);
      setVoiceNote('Escuchando… di algo como «piso de 80 m² en Ruzafa».');
      recognition.onresult = (ev) => {
        const parts: string[] = [];
        for (let i = 0; i < ev.results.length; i++) {
          const chunk = ev.results[i]?.[0]?.transcript?.trim();
          if (chunk) parts.push(chunk);
        }
        const transcript = parts.join(' ').trim();
        if (transcript) {
          setQuery(transcript);
          setVoiceNote(`Reconocido: «${transcript}». Revísalo y pulsa Buscar.`);
        }
      };
      recognition.onerror = () => {
        setListening(false);
        setVoiceNote('No se pudo captar audio. Comprueba el permiso del micrófono.');
      };
      recognition.onend = () => {
        setListening(false);
        recognitionRef.current = null;
        focusInputWithoutOpeningMenu();
      };
      recognition.start();
    } catch {
      setListening(false);
      setVoiceNote('No se pudo iniciar el micrófono.');
    }
  };

  const isHero = variant === 'hero';
  const hasAnyMenuAction =
    showSearchModesMenu &&
    (Boolean(onSearchNearby) || Boolean(onSearchByRefOrPhone) || Boolean(onOpenMapDraw));

  return (
    <div
      ref={containerRef}
      data-testid={isHero ? 'natural-search-hero' : 'natural-search-compact'}
      className={isHero ? 'relative z-30 mx-auto w-full max-w-3xl text-left' : 'relative w-full'}
    >
      <div
        className={
          isHero
            ? 'rounded-2xl bg-white p-2 shadow-xl sm:p-2.5'
            : 'rounded-xl border border-[#dce3ec] bg-white p-2'
        }
      >
        <div className="mb-2 flex items-center gap-1 border-b border-[#e2e8f0] pb-2">
          {(['Venta', 'Alquiler'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setOperation(tab)}
              className={`h-8 rounded-lg px-4 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 ${
                operation === tab
                  ? 'bg-[#0f2342] text-white'
                  : 'text-[#4f6278] hover:bg-[#f4f6f9] hover:text-[#0f2342]'
              }`}
            >
              {tab}
            </button>
          ))}
          {mode === 'ref_phone' && (
            <button
              type="button"
              onClick={() => {
                setMode('natural');
                setQuery('');
              }}
              className="ml-1 inline-flex h-7 items-center gap-1 rounded-md bg-[#eff6ff] px-2 text-[11px] font-bold text-[#0073b7]"
            >
              <Hash className="h-3 w-3" aria-hidden="true" />
              <span>Ref. / Teléfono</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
          {lastSearch && (
            <button
              type="button"
              onClick={() => {
                setMode('natural');
                setOperation(lastSearch.operation);
                setQuery(lastSearch.query);
                triggerSubmit(lastSearch.query, lastSearch.operation);
              }}
              className="ml-auto inline-flex max-w-[55%] items-center gap-1.5 truncate rounded-lg px-2 py-1 text-[11px] font-semibold text-[#0073b7] hover:bg-[#eff6ff]"
              title={`Repetir: ${lastSearch.query}`}
            >
              <History className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Última: {lastSearch.summary}</span>
            </button>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            triggerSubmit(query, operation);
          }}
          className="flex flex-col gap-2 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            {mode === 'ref_phone' ? (
              <Hash
                className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#0073b7]"
                aria-hidden="true"
              />
            ) : (
              <Search
                className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#64748b]"
                aria-hidden="true"
              />
            )}
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => {
                if (suppressNextFocusOpenRef.current) {
                  suppressNextFocusOpenRef.current = false;
                  return;
                }
                if (hasAnyMenuAction) setModesOpen(true);
              }}
              onClick={() => {
                if (hasAnyMenuAction && !modesOpen) {
                  setModesOpen(true);
                }
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                if (modesOpen && e.target.value.trim().length > 0) {
                  setModesOpen(false);
                }
              }}
              placeholder={
                mode === 'ref_phone'
                  ? 'Ej. RP-1042 o teléfono 612345678'
                  : 'Ciudad, zona o frase: «piso de 80 m² en Ruzafa hasta 1.100 €»'
              }
              aria-label={
                mode === 'ref_phone'
                  ? 'Buscar por referencia o teléfono del propietario'
                  : 'Buscar vivienda en lenguaje natural'
              }
              className={`h-10 w-full rounded-xl border bg-[#f8fafc] pl-9 text-sm font-medium text-[#06143d] outline-none placeholder:text-[#7d8da0] focus:bg-white ${
                mode === 'ref_phone'
                  ? 'border-[#0073b7]/50 focus:border-[#0073b7]'
                  : 'border-[#cbd5e1] focus:border-[#ff4d36]'
              } ${hasAnyMenuAction ? 'pr-9' : 'pr-3'}`}
            />
            {hasAnyMenuAction && (
              <button
                type="button"
                data-testid="search-modes-toggle"
                aria-expanded={modesOpen}
                aria-label="Mostrar opciones de búsqueda"
                onClick={() => setModesOpen((prev) => !prev)}
                className="absolute top-1.5 right-1.5 inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#4f6278] transition-colors hover:bg-[#e2e8f0] hover:text-[#06143d]"
              >
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${modesOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleVoiceClick}
              aria-label={listening ? 'Detener búsqueda por voz' : 'Buscar por voz'}
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                listening
                  ? 'border-[#ff4d36] bg-[#ff4d36] text-white'
                  : 'border-[#cbd5e1] bg-white text-[#0f2342] hover:border-[#ff4d36] hover:text-[#ff4d36]'
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <button
              type="submit"
              data-testid={isHero ? 'natural-search-submit' : 'natural-search-compact-submit'}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#ff4d36] px-5 text-xs font-extrabold text-white transition-colors hover:bg-[#e63e28] whitespace-nowrap shrink-0 sm:flex-none"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Buscar</span>
            </button>
          </div>
        </form>

        {/* Search modes dropdown matching user's reference */}
        {hasAnyMenuAction && modesOpen && (
          <div
            role="menu"
            data-testid="search-modes-dropdown"
            className="absolute right-0 left-0 z-50 mt-2 overflow-hidden rounded-2xl border border-[#dce3ec] bg-white p-1.5 shadow-2xl sm:right-auto sm:w-[460px]"
          >
            {onSearchNearby && (
              <button
                type="button"
                role="menuitem"
                data-testid="search-mode-nearby"
                onClick={() => {
                  setModesOpen(false);
                  onSearchNearby();
                }}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#f4f6f9]"
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#0b7a4b]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-extrabold text-[#06143d]">
                    Cerca de ti
                  </span>
                  <span className="block text-[11px] leading-snug text-[#5c6f84]">
                    Descubre los inmuebles disponibles cerca de tu ubicación actual
                  </span>
                </span>
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              data-testid="search-mode-smart"
              onClick={() => {
                setMode('natural');
                setModesOpen(false);
                focusInputWithoutOpeningMenu();
              }}
              className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#f4f6f9]"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fff3f1] text-[#ff4d36]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-xs font-extrabold text-[#06143d]">
                  Búsqueda inteligente
                </span>
                <span className="block text-[11px] leading-snug text-[#5c6f84]">
                  Describe tu inmueble en lenguaje natural o por voz («80 m² en Ruzafa con terraza»)
                </span>
              </span>
            </button>

            {onSearchByRefOrPhone && (
              <button
                type="button"
                role="menuitem"
                data-testid="search-mode-ref-phone"
                onClick={() => {
                  setMode('ref_phone');
                  setQuery('');
                  setModesOpen(false);
                  focusInputWithoutOpeningMenu();
                }}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#f4f6f9]"
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-[#0073b7]">
                  <Hash className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-extrabold text-[#06143d]">
                    Búsqueda por referencia o teléfono
                  </span>
                  <span className="block text-[11px] leading-snug text-[#5c6f84]">
                    Localiza anuncios al instante usando la referencia RP o el teléfono del propietario
                  </span>
                </span>
              </button>
            )}

            {onOpenMapDraw && (
              <button
                type="button"
                role="menuitem"
                data-testid="search-mode-map-draw"
                onClick={() => {
                  setModesOpen(false);
                  onOpenMapDraw();
                }}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#f4f6f9]"
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eef2ff] text-[#0f2342]">
                  <PenTool className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-extrabold text-[#06143d]">
                    Por mapa
                  </span>
                  <span className="block text-[11px] leading-snug text-[#5c6f84]">
                    Dibuja tu zona de búsqueda directamente sobre el mapa interactivo
                  </span>
                </span>
              </button>
            )}
          </div>
        )}

        {previewParsed && previewParsed.summaryChips.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 px-1 text-[11px] font-medium text-[#4f6278]">
            <span className="font-bold text-[#0f2342]">Filtros detectados:</span>
            <span>{previewParsed.summaryChips.join(' · ')}</span>
          </div>
        )}

        {voiceNote && (
          <p className="mt-2 px-1 text-[11px] font-medium text-[#4f6278]">{voiceNote}</p>
        )}
      </div>
    </div>
  );
}
