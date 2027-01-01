import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Check,
  Copy,
  Eye,
  Info,
  MapPin,
  Maximize2,
  MessageSquare,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Send,
  User,
  X,
} from 'lucide-react';
import type { PropertyListing, UserRole } from '../types';
import {
  type ChatHistoryChannelFilter,
  type StoredChatLogItem,
  buildChatHistoryEntries,
} from '../lib/chatHistory';
import {
  ICEBREAKER_TEMPLATES,
  type IcebreakerTemplate,
  buildTelegramDirectUrl,
  buildTelegramShareUrl,
  buildWhatsAppDigits,
  extractFirstName,
  extractOwnerFirstName,
  getCaptacionTemplatesForOperation,
} from '../lib/whatsappTemplates';
import type { ChatChannel } from './WhatsAppModal';
import { WhatsAppIcon } from './WhatsAppIcon';
import { TelegramIcon } from './TelegramIcon';
import { SectionHelpButton } from './SectionHelpButton';

export interface ChatsHistoryViewProps {
  listings: readonly PropertyListing[];
  userDisplayName?: string;
  userRole?: UserRole;
  whatsappMessages?: Record<string, string> | null;
  whatsappSentAt?: Record<string, string> | null;
  chatLog: readonly StoredChatLogItem[];
  onViewListing: (listing: PropertyListing) => void;
  onOpenWhatsApp: (listing: PropertyListing) => void;
  onOpenTelegram: (listing: PropertyListing) => void;
  onSendMessage: (listingId: string, sentMessage: string, channel: ChatChannel) => void;
  onBackToAccount: () => void;
  onBackToSearch: () => void;
  onOpenHelp?: () => void;
}

function formatSentAt(iso: string): string {
  if (!iso) return 'Fecha no registrada';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Fecha no registrada';
  return date.toLocaleString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function buildTemplateOptionsForListing(
  listing: PropertyListing,
  userRole?: UserRole
): ReadonlyArray<IcebreakerTemplate> {
  const canUseCaptacion =
    userRole === 'captador' || userRole === 'verificador' || userRole === 'central';
  const base: IcebreakerTemplate[] = [
    {
      id: 'custom-free',
      label: 'Mensaje libre (escribe lo que quieras)',
      score: null,
      rankReason: '',
      build: () => '',
    },
    ...ICEBREAKER_TEMPLATES,
  ];
  if (canUseCaptacion) {
    return [...base, ...getCaptacionTemplatesForOperation(listing.operation)];
  }
  return base;
}

function buildMessageText(
  template: IcebreakerTemplate,
  listing: PropertyListing,
  userDisplayName: string
): string {
  return template.build({
    firstName: extractFirstName(userDisplayName) || 'tu nombre',
    ownerFirstName: extractOwnerFirstName(listing.advertiserName),
    neighborhood: listing.neighborhood || listing.city,
    street: listing.street || undefined,
    city: listing.city,
    price: listing.price,
    noPhoto: listing.noPhoto,
  });
}

interface InlineChatComposerProps {
  listing: PropertyListing;
  userDisplayName: string;
  userRole?: UserRole;
  initialChannel: ChatChannel;
  initialMessage?: string;
  onSendMessage: (listingId: string, sentMessage: string, channel: ChatChannel) => void;
  onCancel?: () => void;
  testIdPrefix?: string;
}

function InlineChatComposer({
  listing,
  userDisplayName,
  userRole,
  initialChannel,
  initialMessage = '',
  onSendMessage,
  onCancel,
  testIdPrefix = 'chats-composer',
}: InlineChatComposerProps) {
  const templates = useMemo(
    () => buildTemplateOptionsForListing(listing, userRole),
    [listing, userRole]
  );
  const [channel, setChannel] = useState<ChatChannel>(initialChannel);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('custom-free');
  const [text, setText] = useState<string>(initialMessage);
  const [copied, setCopied] = useState(false);

  const trimmed = text.trim();
  const waDigits = buildWhatsAppDigits(listing.phoneFull);
  const whatsappUrl =
    waDigits && trimmed
      ? `https://api.whatsapp.com/send?phone=${waDigits}&text=${encodeURIComponent(trimmed)}`
      : '';
  const telegramUrl = buildTelegramDirectUrl(listing.phoneFull);
  const telegramShareUrl = buildTelegramShareUrl(
    trimmed,
    listing.listingUrl || 'https://t.me/'
  );
  const isTelegram = channel === 'telegram';

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplateId(templateId);
    if (templateId === 'custom-free') {
      return;
    }
    const tpl = templates.find((t) => t.id === templateId);
    if (tpl) {
      setText(buildMessageText(tpl, listing, userDisplayName));
    }
  };

  const handleCopy = async () => {
    if (!trimmed) return;
    try {
      await navigator.clipboard.writeText(trimmed);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleRecordAndReset = () => {
    if (!trimmed) return;
    onSendMessage(listing.id, trimmed, channel);
    setText('');
    setSelectedTemplateId('custom-free');
    onCancel?.();
  };

  return (
    <div
      data-testid={`${testIdPrefix}-box`}
      className="mt-3 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Canal para enviar mensaje"
          className="inline-flex rounded-lg border border-[#cbd5e1] bg-white p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isTelegram}
            data-testid={`${testIdPrefix}-channel-whatsapp`}
            onClick={() => setChannel('whatsapp')}
            className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-extrabold transition-colors ${
              !isTelegram
                ? 'bg-[#25D366] text-white'
                : 'text-[#475569] hover:text-[#0f2342]'
            }`}
          >
            <WhatsAppIcon className="h-3 w-3" />
            <span>WhatsApp</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isTelegram}
            data-testid={`${testIdPrefix}-channel-telegram`}
            onClick={() => setChannel('telegram')}
            className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-extrabold transition-colors ${
              isTelegram
                ? 'bg-[#229ED9] text-white'
                : 'text-[#475569] hover:text-[#0f2342]'
            }`}
          >
            <TelegramIcon className="h-3 w-3" />
            <span>Telegram</span>
          </button>
        </div>

        <select
          aria-label="Elegir plantilla rápida"
          value={selectedTemplateId}
          onChange={(e) => handleTemplateSelect(e.target.value)}
          className="h-8 max-w-full flex-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-[11px] font-semibold text-[#0f2342] focus:border-[#0073b7] focus:outline-none sm:max-w-xs"
        >
          {templates.map((tpl) => (
            <option key={tpl.id} value={tpl.id}>
              {tpl.label}
            </option>
          ))}
        </select>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cerrar redactor"
            className="rounded-lg p-1 text-[#64748b] hover:bg-slate-200 hover:text-[#0f2342]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <textarea
        rows={3}
        data-testid={`${testIdPrefix}-textarea`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={
          isTelegram
            ? 'Escribe tu mensaje para Telegram o elige una plantilla arriba...'
            : 'Escribe tu mensaje para WhatsApp o elige una plantilla arriba...'
        }
        className="mt-2.5 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-xs leading-relaxed text-[#0f2342] placeholder:text-[#94a3b8] focus:border-[#0073b7] focus:outline-none"
      />

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!trimmed}
            onClick={handleCopy}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-[11px] font-bold text-[#334155] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copiar</span>
              </>
            )}
          </button>
          {isTelegram && telegramShareUrl && trimmed && (
            <a
              href={telegramShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleRecordAndReset}
              className="text-[11px] font-semibold text-[#0284c7] underline underline-offset-2 hover:text-[#0369a1]"
            >
              Elegir contacto en Telegram
            </a>
          )}
          {!waDigits && (
            <span className="text-[11px] font-medium text-amber-700">
              Sin teléfono válido para abrir chat directo.
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isTelegram ? (
            telegramUrl && trimmed ? (
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid={`${testIdPrefix}-send-btn`}
                onClick={() => {
                  void handleCopy();
                  handleRecordAndReset();
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#229ED9] px-3.5 text-xs font-extrabold text-white transition-colors hover:bg-[#1b8cc2]"
              >
                <TelegramIcon className="h-3.5 w-3.5" />
                <span>Copiar y abrir Telegram</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                data-testid={`${testIdPrefix}-send-btn`}
                className="inline-flex h-8 cursor-not-allowed items-center gap-1.5 rounded-lg bg-[#229ED9]/45 px-3.5 text-xs font-extrabold text-white"
              >
                <TelegramIcon className="h-3.5 w-3.5" />
                <span>Copiar y abrir Telegram</span>
              </button>
            )
          ) : whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`${testIdPrefix}-send-btn`}
              onClick={handleRecordAndReset}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 text-xs font-extrabold text-white transition-colors hover:bg-[#1fb858]"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" />
              <span>Enviar por WhatsApp</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              data-testid={`${testIdPrefix}-send-btn`}
              className="inline-flex h-8 cursor-not-allowed items-center gap-1.5 rounded-lg bg-[#25D366]/45 px-3.5 text-xs font-extrabold text-white"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" />
              <span>Enviar por WhatsApp</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function ChatsHistoryView({
  listings,
  userDisplayName = '',
  userRole,
  whatsappMessages,
  whatsappSentAt,
  chatLog,
  onViewListing,
  onOpenWhatsApp,
  onOpenTelegram,
  onSendMessage,
  onBackToAccount,
  onBackToSearch,
  onOpenHelp,
}: ChatsHistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState<ChatHistoryChannelFilter>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeComposer, setActiveComposer] = useState<{
    listingId: string;
    channel: ChatChannel;
    message: string;
    nonce: number;
  } | null>(null);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [newChatSearch, setNewChatSearch] = useState('');
  const [selectedNewListingId, setSelectedNewListingId] = useState<string | null>(null);

  const allEntries = useMemo(
    () =>
      buildChatHistoryEntries({
        listings,
        whatsappMessages,
        whatsappSentAt,
        chatLog,
      }),
    [listings, whatsappMessages, whatsappSentAt, chatLog]
  );

  const filteredEntries = useMemo(
    () =>
      buildChatHistoryEntries({
        listings,
        whatsappMessages,
        whatsappSentAt,
        chatLog,
        searchQuery,
        channelFilter,
      }),
    [listings, whatsappMessages, whatsappSentAt, chatLog, searchQuery, channelFilter]
  );

  const newChatMatches = useMemo(() => {
    const q = normalizeSearch(newChatSearch);
    const pool = listings.filter((item) => Boolean(buildWhatsAppDigits(item.phoneFull)));
    if (!q) return pool.slice(0, 8);
    return pool
      .filter((item) => {
        const hay = normalizeSearch(
          [
            item.rastreaReference || `RP-${String(item.reference).padStart(4, '0')}`,
            item.advertiserName,
            item.phoneFull,
            item.city,
            item.neighborhood,
            item.operation,
            item.rawPropertyType || item.type,
          ].join(' ')
        );
        return q.split(/\s+/).every((tok) => hay.includes(tok));
      })
      .slice(0, 8);
  }, [listings, newChatSearch]);

  const selectedNewListing = useMemo(
    () =>
      selectedNewListingId
        ? listings.find((l) => l.id === selectedNewListingId) ?? null
        : null,
    [listings, selectedNewListingId]
  );

  const totalMessages = useMemo(
    () => allEntries.reduce((sum, item) => sum + item.messages.length, 0),
    [allEntries]
  );
  const uniquePhones = useMemo(() => {
    const set = new Set<string>();
    for (const item of allEntries) {
      if (item.phoneDigits) set.add(item.phoneDigits);
    }
    return set.size;
  }, [allEntries]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const openInlineComposer = (
    listingId: string,
    channel: ChatChannel,
    message = ''
  ) => {
    setActiveComposer((prev) => ({
      listingId,
      channel,
      message,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  return (
    <section
      aria-label="Historial de chats y envío de mensajes"
      data-testid="chats-history-view"
      className="mx-auto max-w-6xl space-y-5 pb-10"
    >
      {/* Header banner */}
      <div className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-white shadow-sm">
        <div className="bg-[#06143d] px-5 py-5 text-white sm:px-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onBackToAccount}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white transition-colors hover:bg-white/20"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Volver a Mi cuenta</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToSearch}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white transition-colors hover:bg-white/20"
                >
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ir al buscador</span>
                </button>
                <button
                  type="button"
                  data-testid="chats-new-chat-btn"
                  onClick={() => {
                    setNewChatOpen((prev) => !prev);
                    setSelectedNewListingId(null);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#25D366] px-3 text-xs font-extrabold text-white transition-colors hover:bg-[#1fb858]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Nuevo mensaje</span>
                </button>
                {onOpenHelp && (
                  <SectionHelpButton
                    tourId="chats"
                    onClick={onOpenHelp}
                    label="Ver recorrido de Chats"
                    className="border-white/30 bg-white text-[#06143d] hover:bg-[#eff6ff]"
                  />
                )}
              </div>
              <div className="flex items-center gap-3 pt-1">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white shadow-sm">
                  <MessageSquare className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    Mis chats
                  </h1>
                  <p className="mt-0.5 text-sm text-white/80">
                    Consulta los mensajes enviados y envía nuevos por WhatsApp o Telegram desde aquí.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:flex sm:gap-3">
              <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-center">
                <p className="font-mono text-lg font-extrabold text-white tabular-nums">
                  {allEntries.length}
                </p>
                <p className="text-[10.5px] font-semibold text-white/75">Anuncios</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-center">
                <p className="font-mono text-lg font-extrabold text-white tabular-nums">
                  {totalMessages}
                </p>
                <p className="text-[10.5px] font-semibold text-white/75">Mensajes</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-center">
                <p className="font-mono text-lg font-extrabold text-white tabular-nums">
                  {uniquePhones}
                </p>
                <p className="text-[10.5px] font-semibold text-white/75">Teléfonos</p>
              </div>
            </div>
          </div>
        </div>

        {/* Honest caveat */}
        <div className="flex items-start gap-2.5 border-t border-[#e2e8f0] bg-[#fffbeb] px-5 py-3 text-xs text-[#92400e] sm:px-7">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#d97706]" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong>Aviso honesto:</strong> la app solo abre WhatsApp o Telegram en tu dispositivo con el mensaje preparado. Si abriste el chat y finalmente no pulsaste «Enviar» en la app externa, igualmente aparecerá registrado aquí.
          </p>
        </div>

        {/* Inline "Nuevo mensaje" drawer */}
        {newChatOpen && (
          <div
            data-testid="chats-new-chat-panel"
            className="border-t border-[#e2e8f0] bg-[#eff6ff]/70 px-5 py-4 sm:px-7"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-[#06143d]">
                Enviar un mensaje nuevo a un anuncio
              </p>
              <button
                type="button"
                onClick={() => {
                  setNewChatOpen(false);
                  setSelectedNewListingId(null);
                }}
                aria-label="Cerrar nuevo mensaje"
                className="rounded-lg p-1 text-[#64748b] hover:bg-white hover:text-[#0f2342]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {!selectedNewListing ? (
              <div className="mt-2.5 space-y-2.5">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748b]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    data-testid="chats-new-chat-search"
                    value={newChatSearch}
                    onChange={(e) => setNewChatSearch(e.target.value)}
                    placeholder="Busca por RP, propietario, teléfono, ciudad o barrio..."
                    className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-white pr-3 pl-9 text-xs font-medium text-[#0f2342] placeholder:text-[#94a3b8] focus:border-[#0073b7] focus:outline-none"
                  />
                </div>
                {newChatMatches.length === 0 ? (
                  <p className="text-xs text-[#64748b]">
                    No encontramos anuncios con teléfono para esa búsqueda.
                  </p>
                ) : (
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {newChatMatches.map((item) => {
                      const ref =
                        item.rastreaReference ||
                        `RP-${String(item.reference).padStart(4, '0')}`;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedNewListingId(item.id)}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-left text-xs transition-colors hover:border-[#0073b7] hover:bg-[#f0f9ff]"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-extrabold text-[#06143d]">
                              {ref} · {item.advertiserName || 'Propietario'}
                            </p>
                            <p className="truncate text-[11px] text-[#64748b]">
                              {item.operation} · {item.neighborhood || item.city} ·{' '}
                              {item.price.toLocaleString('es-ES')} €
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-[11px] font-bold text-[#0b7a4b] tabular-nums">
                            {item.phoneFull}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#bfdbfe] bg-white px-3 py-2 text-xs">
                  <div>
                    <strong className="text-[#06143d]">
                      {selectedNewListing.rastreaReference ||
                        `RP-${String(selectedNewListing.reference).padStart(4, '0')}`}
                    </strong>{' '}
                    · {selectedNewListing.advertiserName || 'Propietario'} ·{' '}
                    <span className="font-mono font-bold text-[#0b7a4b]">
                      {selectedNewListing.phoneFull}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedNewListingId(null)}
                    className="text-[11px] font-bold text-[#0073b7] hover:underline"
                  >
                    Cambiar anuncio
                  </button>
                </div>
                <InlineChatComposer
                  key={`new-${selectedNewListing.id}`}
                  listing={selectedNewListing}
                  userDisplayName={userDisplayName}
                  userRole={userRole}
                  initialChannel="whatsapp"
                  testIdPrefix="chats-new-composer"
                  onSendMessage={(listingId, msg, ch) => {
                    onSendMessage(listingId, msg, ch);
                    setSelectedNewListingId(null);
                    setNewChatOpen(false);
                  }}
                  onCancel={() => setSelectedNewListingId(null)}
                />
              </div>
            )}
          </div>
        )}

        {/* Filters bar */}
        <div className="flex flex-col gap-3 border-t border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748b]"
              aria-hidden="true"
            />
            <input
              type="search"
              data-testid="chats-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por RP, propietario, teléfono, barrio o texto..."
              className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-white pr-8 pl-9 text-xs font-medium text-[#0f2342] placeholder:text-[#94a3b8] focus:border-[#0073b7] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Limpiar búsqueda de chats"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-[#64748b] hover:bg-slate-100 hover:text-[#0f2342]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filtrar por canal de chat"
            className="inline-flex rounded-lg border border-[#cbd5e1] bg-white p-0.5"
          >
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'whatsapp', label: 'WhatsApp' },
                { id: 'telegram', label: 'Telegram' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={channelFilter === opt.id}
                onClick={() => setChannelFilter(opt.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                  channelFilter === opt.id
                    ? opt.id === 'whatsapp'
                      ? 'bg-[#25D366] text-white'
                      : opt.id === 'telegram'
                      ? 'bg-[#229ED9] text-white'
                      : 'bg-[#06143d] text-white'
                    : 'text-[#475569] hover:text-[#0f2342]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Empty state */}
      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-[#dce3ec] bg-white p-10 text-center shadow-sm">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eff6ff] text-[#0073b7]">
            <MessageSquare className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-3 font-display text-lg font-extrabold text-[#06143d]">
            {allEntries.length === 0
              ? 'Todavía no has iniciado ningún chat'
              : 'No hay chats que coincidan con tu filtro'}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-[#5c6f84] sm:text-sm">
            {allEntries.length === 0
              ? 'Pulsa «Nuevo mensaje» arriba o usa «CHATEAR» (WhatsApp) / «TELEGRAM» en cualquier anuncio para ver aquí el historial y seguir enviando mensajes.'
              : 'Prueba a cambiar el canal o limpiar el texto de búsqueda.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {allEntries.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setChannelFilter('all');
                }}
                className="inline-flex h-9 items-center rounded-lg border border-[#cbd5e1] bg-white px-4 text-xs font-bold text-[#0f2342] hover:bg-slate-50"
              >
                Ver todos los chats
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setNewChatOpen(true);
                setSelectedNewListingId(null);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#25D366] px-4 text-xs font-extrabold text-white hover:bg-[#1fb858]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nuevo mensaje</span>
            </button>
            <button
              type="button"
              onClick={onBackToSearch}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#ff4d36] px-4 text-xs font-bold text-white hover:bg-[#e63e28]"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Buscar anuncios</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEntries.map((entry) => {
            const isComposerOpen = activeComposer?.listingId === entry.listingId;
            return (
              <article
                key={entry.listingId}
                data-testid={`chat-entry-${entry.rastreaReference}`}
                className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-white shadow-sm"
              >
                <div className="flex flex-col gap-3 border-b border-[#eef2f6] bg-[#f8fafc] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#06143d] px-2.5 py-1 font-mono text-xs font-extrabold text-white">
                      {entry.rastreaReference}
                    </span>
                    <span className="rounded-md bg-[#eff6ff] px-2 py-0.5 text-[11px] font-bold text-[#0073b7]">
                      {entry.operation}
                    </span>
                    <span className="rounded-md bg-[#eef2f6] px-2 py-0.5 text-[11px] font-bold text-[#334155]">
                      {entry.propertyType}
                    </span>
                    {entry.channelSummary === 'ambos' ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-extrabold text-emerald-700">
                        WhatsApp + Telegram
                      </span>
                    ) : entry.channelSummary === 'telegram' ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#e0f2fe] px-2 py-0.5 text-[11px] font-extrabold text-[#0369a1]">
                        <TelegramIcon className="h-3 w-3" />
                        Telegram
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#dcfce7] px-2 py-0.5 text-[11px] font-extrabold text-[#15803d]">
                        <WhatsAppIcon className="h-3 w-3" />
                        WhatsApp
                      </span>
                    )}
                    <span className="text-[11px] font-medium text-[#64748b]">
                      Último intento: {formatSentAt(entry.lastSentAt)}
                    </span>
                  </div>

                  {entry.listing && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onViewListing(entry.listing!)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#0f2342] hover:border-[#0073b7] hover:text-[#0073b7]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ver anuncio</span>
                      </button>
                      <button
                        type="button"
                        data-testid={`chat-inline-reply-toggle-${entry.rastreaReference}`}
                        onClick={() =>
                          isComposerOpen
                            ? setActiveComposer(null)
                            : openInlineComposer(
                                entry.listingId,
                                entry.channelSummary === 'telegram'
                                  ? 'telegram'
                                  : 'whatsapp'
                              )
                        }
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#06143d] px-3 text-xs font-bold text-white hover:bg-[#163461]"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isComposerOpen ? 'Ocultar' : 'Enviar mensaje'}</span>
                      </button>
                      <button
                        type="button"
                        title="Abrir asistente completo de plantillas de WhatsApp"
                        onClick={() => onOpenWhatsApp(entry.listing!)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#25D366] px-2.5 text-xs font-bold text-white hover:bg-[#1fb858]"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">WhatsApp</span>
                      </button>
                      <button
                        type="button"
                        title="Abrir asistente completo de plantillas de Telegram"
                        onClick={() => onOpenTelegram(entry.listing!)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#229ED9] px-2.5 text-xs font-bold text-white hover:bg-[#1b8cc2]"
                      >
                        <TelegramIcon className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Telegram</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[290px_1fr]">
                  {/* Left details column */}
                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 shrink-0 text-[#0073b7]" aria-hidden="true" />
                      <span className="text-[#64748b]">Propietario:</span>
                      <strong className="truncate text-[#0f2342]">{entry.ownerName}</strong>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Phone className="h-4 w-4 shrink-0 text-[#0b7a4b]" aria-hidden="true" />
                      <strong className="font-mono text-[13px] text-[#06143d] tabular-nums">
                        {entry.phone || 'Sin teléfono'}
                      </strong>
                      {entry.phone && (
                        <button
                          type="button"
                          onClick={() => handleCopy(`phone-${entry.listingId}`, entry.phone)}
                          className="inline-flex items-center gap-1 rounded border border-[#e2e8f0] px-1.5 py-0.5 text-[10px] font-bold text-[#475569] hover:bg-slate-50"
                        >
                          {copiedKey === `phone-${entry.listingId}` ? (
                            <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3 w-3" aria-hidden="true" />
                          )}
                          <span>Copiar</span>
                        </button>
                      )}
                      {entry.samePhoneCount > 1 && (
                        <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                          {entry.samePhoneCount} anuncios con este tel.
                        </span>
                      )}
                    </div>

                    {(entry.neighborhood || entry.city) && (
                      <div className="flex items-center gap-2 text-[#475569]">
                        <MapPin className="h-4 w-4 shrink-0 text-[#ff4d36]" aria-hidden="true" />
                        <span className="truncate">
                          {[entry.neighborhood, entry.city].filter(Boolean).join(' · ')}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {entry.price !== null && (
                        <span className="rounded-lg bg-[#ecfdf5] px-2.5 py-1 font-mono text-sm font-extrabold text-[#0b7a4b] tabular-nums">
                          {entry.price.toLocaleString('es-ES')} €
                          {entry.operation === 'Alquiler' ? '/mes' : ''}
                        </span>
                      )}
                      {entry.rooms !== null && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#e2e8f0] bg-white px-2 py-1 font-semibold text-[#334155]">
                          <BedDouble className="h-3.5 w-3.5 text-[#64748b]" aria-hidden="true" />
                          {entry.rooms} hab.
                        </span>
                      )}
                      {entry.bathrooms !== null && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#e2e8f0] bg-white px-2 py-1 font-semibold text-[#334155]">
                          <Bath className="h-3.5 w-3.5 text-[#64748b]" aria-hidden="true" />
                          {entry.bathrooms} b.
                        </span>
                      )}
                      {entry.areaSqm !== null && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#e2e8f0] bg-white px-2 py-1 font-semibold text-[#334155]">
                          <Maximize2 className="h-3.5 w-3.5 text-[#64748b]" aria-hidden="true" />
                          {entry.areaSqm} m²
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right messages + inline composer column */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-extrabold tracking-wide text-[#64748b] uppercase">
                      Mensajes / plantillas enviadas ({entry.messages.length})
                      {entry.samePhoneOtherMessagesCount > 0 && (
                        <span className="ml-2 font-semibold text-[#0073b7] normal-case">
                          · +{entry.samePhoneOtherMessagesCount} en otro anuncio del mismo teléfono
                        </span>
                      )}
                    </p>
                    <div className="space-y-2">
                      {entry.messages.map((msg, idx) => (
                        <div
                          key={msg.id}
                          className={`rounded-xl border p-3 text-xs leading-relaxed ${
                            msg.channel === 'telegram'
                              ? 'border-[#bae6fd] bg-[#f0f9ff]/60'
                              : 'border-[#bbf7d0] bg-[#f0fdf4]/60'
                          }`}
                        >
                          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-extrabold text-[#0f2342]">
                              {msg.channel === 'telegram' ? (
                                <TelegramIcon className="h-3.5 w-3.5 text-[#229ED9]" />
                              ) : (
                                <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
                              )}
                              <span>
                                #{entry.messages.length - idx} ·{' '}
                                {msg.channel === 'telegram' ? 'Telegram' : 'WhatsApp'}
                              </span>
                              <span className="font-normal text-[#64748b]">
                                · {formatSentAt(msg.sentAt)}
                              </span>
                            </span>
                            <div className="flex items-center gap-1.5">
                              {entry.listing && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    openInlineComposer(
                                      entry.listingId,
                                      msg.channel,
                                      msg.message
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded border border-[#cbd5e1] bg-white px-2 py-0.5 text-[10.5px] font-bold text-[#0073b7] hover:bg-[#eff6ff]"
                                >
                                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                                  <span>Reenviar</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleCopy(msg.id, msg.message)}
                                className="inline-flex items-center gap-1 rounded border border-[#cbd5e1] bg-white px-2 py-0.5 text-[10.5px] font-bold text-[#334155] hover:bg-slate-50"
                              >
                                {copiedKey === msg.id ? (
                                  <>
                                    <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                                    <span>Copiado</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" aria-hidden="true" />
                                    <span>Copiar</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                          <p className="whitespace-pre-line text-[#1e293b]">{msg.message}</p>
                        </div>
                      ))}
                    </div>

                    {entry.listing && isComposerOpen && activeComposer && (
                      <InlineChatComposer
                        key={`${entry.listingId}-${activeComposer.nonce}`}
                        listing={entry.listing}
                        userDisplayName={userDisplayName}
                        userRole={userRole}
                        initialChannel={activeComposer.channel}
                        initialMessage={activeComposer.message}
                        onSendMessage={onSendMessage}
                        onCancel={() => setActiveComposer(null)}
                        testIdPrefix={`chats-reply-${entry.rastreaReference}`}
                      />
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
