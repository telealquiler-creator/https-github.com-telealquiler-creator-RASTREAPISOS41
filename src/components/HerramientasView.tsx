import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Calculator,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Folder,
  Globe,
  HelpCircle,
  Home,
  ImagePlus,
  Landmark,
  Link2,
  Mail,
  Megaphone,
  Pencil,
  Plus,
  Puzzle,
  RotateCcw,
  ScrollText,
  Search,
  Shield,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  TOOL_GROUP_ICON_OPTIONS,
  type ToolGroup,
  type ToolGroupIconKey,
  type ToolSearchHit,
  type ToolShortcut,
  addToolGroup,
  countAllShortcuts,
  createDefaultToolsBoard,
  deleteToolGroup,
  deleteToolShortcut,
  ensureSafeHttpUrl,
  getFaviconUrl,
  getShortcutInitials,
  isSafeIconUrl,
  loadToolsBoard,
  moveGroup,
  moveShortcutToPosition,
  moveShortcutWithinGroup,
  saveToolsBoard,
  searchToolsBoard,
  updateToolGroup,
  upsertToolShortcut,
} from '../lib/toolsBoard';

export interface HerramientasViewProps {
  userId?: string | null;
  onBackToAccount: () => void;
  onBackToSearch?: () => void;
  onCountChange?: (count: number) => void;
}

const FALLBACK_COLORS = [
  '#2563eb',
  '#0f766e',
  '#d97706',
  '#7c3aed',
  '#e11d48',
  '#059669',
  '#475569',
  '#ea580c',
];

function getFallbackColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % FALLBACK_COLORS.length;
  }
  return FALLBACK_COLORS[Math.abs(hash) % FALLBACK_COLORS.length];
}

function ToolGroupIcon({
  icon,
  color,
  className = 'h-4 w-4',
}: {
  icon: ToolGroupIconKey;
  color: string;
  className?: string;
}) {
  const style = { color };
  switch (icon) {
    case 'megaphone':
      return <Megaphone className={className} style={style} aria-hidden="true" />;
    case 'landmark':
      return <Landmark className={className} style={style} aria-hidden="true" />;
    case 'scroll':
      return <ScrollText className={className} style={style} aria-hidden="true" />;
    case 'bank':
      return <Landmark className={className} style={style} aria-hidden="true" />;
    case 'puzzle':
      return <Puzzle className={className} style={style} aria-hidden="true" />;
    case 'home':
      return <Home className={className} style={style} aria-hidden="true" />;
    case 'link':
      return <Link2 className={className} style={style} aria-hidden="true" />;
    case 'folder':
      return <Folder className={className} style={style} aria-hidden="true" />;
    case 'star':
      return <Star className={className} style={style} aria-hidden="true" />;
    case 'briefcase':
      return <Briefcase className={className} style={style} aria-hidden="true" />;
    case 'globe':
      return <Globe className={className} style={style} aria-hidden="true" />;
    case 'shield':
      return <Shield className={className} style={style} aria-hidden="true" />;
    case 'calculator':
      return <Calculator className={className} style={style} aria-hidden="true" />;
    case 'mail':
      return <Mail className={className} style={style} aria-hidden="true" />;
    default:
      return <Folder className={className} style={style} aria-hidden="true" />;
  }
}

function ShortcutFavicon({
  name,
  url,
  iconUrl,
  sizeClass = 'h-10 w-10',
}: {
  name: string;
  url: string;
  iconUrl?: string;
  sizeClass?: string;
}) {
  const [failed, setFailed] = useState(false);
  const customValid = iconUrl && isSafeIconUrl(iconUrl) ? iconUrl.trim() : '';
  const src = customValid || getFaviconUrl(url);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <span
        className={`flex ${sizeClass} items-center justify-center rounded-lg text-xs font-extrabold text-white shadow-xs`}
        style={{ backgroundColor: getFallbackColor(name) }}
        aria-hidden="true"
      >
        {getShortcutInitials(name)}
      </span>
    );
  }

  return (
    <span
      className={`flex ${sizeClass} items-center justify-center overflow-hidden rounded-lg border border-black/5 bg-white p-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]`}
    >
      <img
        src={src}
        alt=""
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </span>
  );
}

interface ShortcutModalState {
  mode: 'create' | 'edit';
  groupId: string;
  originalGroupId: string;
  itemId?: string;
  name: string;
  url: string;
  iconUrl: string;
  note: string;
  error: string | null;
}

interface GroupModalState {
  mode: 'create' | 'edit';
  groupId?: string;
  title: string;
  icon: ToolGroupIconKey;
  color: string;
  error: string | null;
}

export function HerramientasView({
  userId,
  onBackToAccount,
  onBackToSearch,
  onCountChange,
}: HerramientasViewProps) {
  const [groups, setGroups] = useState<ToolGroup[]>(() => loadToolsBoard(userId));
  const [isEditing, setIsEditing] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [highlightedItemId, setHighlightedItemId] = useState<string | null>(null);
  const [highlightedGroupId, setHighlightedGroupId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDeleteGroupId, setConfirmDeleteGroupId] = useState<string | null>(null);

  const [shortcutModal, setShortcutModal] = useState<ShortcutModalState | null>(null);
  const [groupModal, setGroupModal] = useState<GroupModalState | null>(null);

  const [dragState, setDragState] = useState<{
    sourceGroupId: string;
    itemId: string;
  } | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<{
    groupId: string;
    itemId?: string | null;
  } | null>(null);

  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setGroups(loadToolsBoard(userId));
  }, [userId]);

  useEffect(() => {
    onCountChange?.(countAllShortcuts(groups));
  }, [groups, onCountChange]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2600);
  };

  const persist = (next: ToolGroup[]) => {
    setGroups(next);
    saveToolsBoard(next, userId);
  };

  const searchHits = useMemo(
    () => searchToolsBoard(groups, searchQuery),
    [groups, searchQuery]
  );

  const matchedItemIds = useMemo(
    () => new Set(searchHits.filter((h) => h.itemId).map((h) => h.itemId)),
    [searchHits]
  );
  const matchedGroupIds = useMemo(
    () => new Set(searchHits.map((h) => h.groupId)),
    [searchHits]
  );

  const jumpToAnchor = (hit: ToolSearchHit) => {
    setSearchOpen(false);
    const targetId = hit.itemId
      ? `tool-item-${hit.itemId}`
      : `tool-group-${hit.groupId}`;
    const el = document.getElementById(targetId) || document.getElementById(`tool-group-${hit.groupId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setHighlightedItemId(hit.itemId || null);
    setHighlightedGroupId(hit.groupId);
    if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedItemId(null);
      setHighlightedGroupId(null);
    }, 3200);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchHits.length > 0) {
      e.preventDefault();
      jumpToAnchor(searchHits[0]);
    } else if (e.key === 'Escape') {
      setSearchOpen(false);
    }
  };

  const handleFinishEditing = () => {
    saveToolsBoard(groups, userId);
    setIsEditing(false);
    setConfirmReset(false);
    setConfirmDeleteGroupId(null);
    showToast('Herramientas guardadas correctamente');
  };

  const openCreateGroup = () => {
    setGroupModal({
      mode: 'create',
      title: '',
      icon: 'folder',
      color: '#ca8a04',
      error: null,
    });
  };

  const openEditGroup = (group: ToolGroup) => {
    setGroupModal({
      mode: 'edit',
      groupId: group.id,
      title: group.title,
      icon: group.icon,
      color: group.color,
      error: null,
    });
  };

  const handleSaveGroupModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupModal) return;
    if (!groupModal.title.trim()) {
      setGroupModal({ ...groupModal, error: 'Escribe un nombre para el grupo.' });
      return;
    }
    if (groupModal.mode === 'create') {
      const next = addToolGroup(groups, {
        title: groupModal.title,
        icon: groupModal.icon,
        color: groupModal.color,
      });
      persist(next);
      showToast('Grupo añadido');
      const created = next[next.length - 1];
      if (created) {
        window.setTimeout(() => {
          document
            .getElementById(`tool-group-${created.id}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 80);
      }
    } else if (groupModal.groupId) {
      persist(
        updateToolGroup(groups, groupModal.groupId, {
          title: groupModal.title,
          icon: groupModal.icon,
          color: groupModal.color,
        })
      );
      showToast('Grupo actualizado');
    }
    setGroupModal(null);
  };

  const openCreateShortcut = (groupId: string) => {
    setShortcutModal({
      mode: 'create',
      groupId,
      originalGroupId: groupId,
      name: '',
      url: '',
      iconUrl: '',
      note: '',
      error: null,
    });
  };

  const openEditShortcut = (groupId: string, item: ToolShortcut) => {
    setShortcutModal({
      mode: 'edit',
      groupId,
      originalGroupId: groupId,
      itemId: item.id,
      name: item.name,
      url: item.url,
      iconUrl: item.iconUrl || '',
      note: item.note || '',
      error: null,
    });
  };

  const handleSaveShortcutModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shortcutModal) return;
    if (!shortcutModal.name.trim()) {
      setShortcutModal({ ...shortcutModal, error: 'Escribe el nombre del botón.' });
      return;
    }
    if (!ensureSafeHttpUrl(shortcutModal.url)) {
      setShortcutModal({
        ...shortcutModal,
        error: 'Introduce un enlace válido (ejemplo: https://www.idealista.com).',
      });
      return;
    }
    if (shortcutModal.iconUrl.trim() && !isSafeIconUrl(shortcutModal.iconUrl)) {
      setShortcutModal({
        ...shortcutModal,
        error: 'La imagen o icono debe ser una URL http(s) válida o un archivo subido.',
      });
      return;
    }

    const next = upsertToolShortcut(
      groups,
      shortcutModal.groupId,
      {
        id: shortcutModal.itemId,
        name: shortcutModal.name,
        url: shortcutModal.url,
        iconUrl: shortcutModal.iconUrl.trim() || undefined,
        note: shortcutModal.note.trim() || undefined,
      },
      shortcutModal.originalGroupId
    );
    persist(next);
    setShortcutModal(null);
    showToast(shortcutModal.mode === 'create' ? 'Botón añadido' : 'Botón actualizado');
  };

  const handleIconFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !shortcutModal) return;
    if (!file.type.startsWith('image/')) {
      setShortcutModal({
        ...shortcutModal,
        error: 'Selecciona un archivo de imagen (PNG, JPG, SVG o WebP).',
      });
      return;
    }
    if (file.size > 350 * 1024) {
      setShortcutModal({
        ...shortcutModal,
        error: 'La imagen supera los 350 KB. Elige un icono más ligero.',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (isSafeIconUrl(result)) {
        setShortcutModal((prev) => (prev ? { ...prev, iconUrl: result, error: null } : null));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDropOnItem = (targetGroupId: string, targetItemId: string) => {
    if (!dragState) return;
    persist(
      moveShortcutToPosition(
        groups,
        dragState.sourceGroupId,
        dragState.itemId,
        targetGroupId,
        targetItemId
      )
    );
    setDragState(null);
    setDragOverTarget(null);
  };

  const handleDropOnGroupEnd = (targetGroupId: string) => {
    if (!dragState) return;
    persist(
      moveShortcutToPosition(
        groups,
        dragState.sourceGroupId,
        dragState.itemId,
        targetGroupId,
        null
      )
    );
    setDragState(null);
    setDragOverTarget(null);
  };

  const totalShortcuts = countAllShortcuts(groups);

  return (
    <section
      data-testid="herramientas-view"
      aria-label="Herramientas y atajos rápidos"
      className="mx-auto max-w-[1380px] space-y-4 pb-12"
    >
      {/* Top breadcrumb / return links */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-tour="tools-back-btn"
            onClick={onBackToAccount}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#d6cfc0] bg-white px-3 text-xs font-bold text-[#0f2342] transition-colors hover:bg-[#faf7ef]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver a Mi cuenta</span>
          </button>
          {onBackToSearch && (
            <button
              type="button"
              onClick={onBackToSearch}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-transparent px-2.5 text-xs font-semibold text-[#64748b] transition-colors hover:bg-white hover:text-[#0f2342]"
            >
              <span>Buscar anuncios</span>
            </button>
          )}
        </div>
        <span
          data-tour="tools-counter"
          className="font-mono text-[11px] font-semibold text-[#64748b] tabular-nums"
        >
          {groups.length} grupos · {totalShortcuts} atajos
        </span>
      </div>

      {/* Main Toolbar matching screenshot 2 */}
      <div className="relative z-20 rounded-2xl border border-[#e5dfd0] bg-[#fffdf8] px-4 py-3 shadow-sm sm:px-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* Title */}
          <div data-tour="tools-title" className="flex shrink-0 items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#fff1f2] text-[#e11d48]">
              <Briefcase className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <h1 className="text-lg font-extrabold tracking-tight text-[#111827] uppercase sm:text-[19px]">
              HERRAMIENTAS
            </h1>
          </div>

          {/* Search input with anchor jump dropdown */}
          <div ref={searchContainerRef} className="relative min-w-0 flex-1 lg:max-w-xl">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9ca3af]"
              aria-hidden="true"
            />
            <input
              type="text"
              role="searchbox"
              data-testid="tools-search-input"
              data-tour="tools-search-input"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => {
                if (searchQuery.trim()) setSearchOpen(true);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder="Buscar (hacienda, banco, catastro...)"
              aria-label="Buscar herramienta o grupo"
              className="h-10 w-full rounded-xl border border-[#c9a43d]/80 bg-white pr-9 pl-10 text-sm text-[#111827] placeholder-[#9ca3af] outline-none transition-shadow focus:border-[#b8922d] focus:ring-2 focus:ring-[#d4ad51]/30"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchOpen(false);
                  setHighlightedItemId(null);
                  setHighlightedGroupId(null);
                }}
                aria-label="Limpiar búsqueda"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#9ca3af] hover:bg-black/5 hover:text-[#111827]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}

            {/* Instant jump results */}
            {searchOpen && searchQuery.trim().length > 0 && (
              <div
                role="listbox"
                data-testid="tools-search-results"
                className="absolute right-0 left-0 top-full z-30 mt-1.5 max-h-72 overflow-y-auto rounded-xl border border-[#d4ad51]/60 bg-white p-1.5 shadow-xl"
              >
                {searchHits.length === 0 ? (
                  <p className="px-3 py-2.5 text-xs font-medium text-[#64748b]">
                    Sin resultados para «{searchQuery.trim()}».
                  </p>
                ) : (
                  searchHits.map((hit) => (
                    <button
                      key={`${hit.groupId}-${hit.itemId || 'group'}`}
                      type="button"
                      role="option"
                      aria-selected={highlightedItemId === hit.itemId}
                      onClick={() => jumpToAnchor(hit)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[#fcf8ec]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {hit.itemId ? (
                          <ShortcutFavicon
                            name={hit.itemName}
                            url={hit.itemUrl}
                            sizeClass="h-6 w-6"
                          />
                        ) : (
                          <Folder className="h-4 w-4 shrink-0 text-[#b45309]" aria-hidden="true" />
                        )}
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-extrabold text-[#111827]">
                            {hit.itemName}
                          </span>
                          <span className="block truncate text-[10px] font-semibold tracking-wide text-[#a17d1c] uppercase">
                            {hit.groupTitle}
                          </span>
                        </span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-bold text-[#64748b]">
                        Ir
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Right Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="tools-help-toggle"
              data-tour="tools-help-toggle"
              aria-expanded={showHelp}
              onClick={() => setShowHelp((v) => !v)}
              className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                showHelp
                  ? 'border-[#0f2342] bg-[#0f2342] text-white'
                  : 'border-[#d6cfc0] bg-white text-[#374151] hover:bg-[#faf7ef]'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>¿Qué hace?</span>
            </button>

            {isEditing ? (
              <>
                <button
                  type="button"
                  data-testid="tools-new-group-btn"
                  onClick={openCreateGroup}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#c9a43d] bg-white px-3.5 text-xs font-extrabold tracking-wide text-[#111827] uppercase transition-colors hover:bg-[#fcf8ec]"
                >
                  <Plus className="h-4 w-4 text-[#7c3aed]" aria-hidden="true" />
                  <span>NUEVO GRUPO</span>
                </button>
                <button
                  type="button"
                  data-testid="tools-finish-btn"
                  onClick={handleFinishEditing}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#d4ad51] px-4 text-xs font-extrabold tracking-wide text-[#111827] uppercase shadow-xs transition-colors hover:bg-[#c59d3f]"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>TERMINAR</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                data-testid="tools-edit-btn"
                data-tour="tools-edit-btn"
                onClick={() => {
                  setIsEditing(true);
                  setShowHelp(false);
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#d4ad51] px-4 text-xs font-extrabold tracking-wide text-[#111827] uppercase shadow-xs transition-colors hover:bg-[#c59d3f]"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Editar</span>
              </button>
            )}
          </div>
        </div>

        {/* Toast feedback */}
        {toastMsg && (
          <div
            role="status"
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#ecfdf5] px-3 py-1.5 text-xs font-bold text-[#065f46]"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Inline help card: ¿Qué hace? */}
        {showHelp && (
          <div
            data-testid="tools-help-panel"
            className="mt-3 rounded-xl border border-[#e5d49f] bg-[#fffbeb] p-4 text-sm text-[#3f3723]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5">
                <p className="text-sm font-extrabold text-[#111827]">
                  Tu «chuleta» personal de enlaces y accesos rápidos
                </p>
                <p className="text-xs leading-relaxed text-[#4b5563]">
                  Aquí tienes agrupadas tus webs del día a día (redes sociales, Hacienda, Catastro,
                  bancos, portales y programas) con su icono y nombre para abrirlas en un clic.
                </p>
                <ul className="grid gap-1 pt-1 text-xs text-[#374151] sm:grid-cols-2">
                  <li>
                    <strong>Buscar:</strong> escribe cualquier palabra y pulsa Enter o haz clic en
                    un resultado para saltar directamente al ancla de ese botón.
                  </li>
                  <li>
                    <strong>Editar:</strong> pulsa «Editar» para crear grupos, añadir botones con
                    su icono automático o subido, moverlos con flechas o arrastrándolos.
                  </li>
                  <li>
                    <strong>Iconos:</strong> al pegar la URL de una web se carga su icono
                    automáticamente, o puedes subir una imagen o pegar una URL personalizada.
                  </li>
                  <li>
                    <strong>Terminar:</strong> al pulsar «TERMINAR» se guarda tu orden y cambios
                    en tu cuenta.
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                aria-label="Cerrar explicación"
                className="rounded-lg p-1 text-[#64748b] hover:bg-black/5 hover:text-[#111827]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Edit-mode helper strip */}
        {isEditing && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#eee8d9] pt-2.5 text-[11px] text-[#64748b]">
            <span>
              Modo edición activo: usa las flechas o arrastra los botones (incluso entre grupos).
              Los cambios se guardan al instante y al pulsar <strong>TERMINAR</strong>.
            </span>
            {confirmReset ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="font-bold text-rose-700">¿Restaurar plantilla inicial?</span>
                <button
                  type="button"
                  onClick={() => {
                    persist(createDefaultToolsBoard());
                    setConfirmReset(false);
                    showToast('Plantilla inicial restaurada');
                  }}
                  className="rounded-md bg-rose-600 px-2.5 py-1 font-bold text-white hover:bg-rose-700"
                >
                  Sí, restaurar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-md border border-[#d6cfc0] bg-white px-2.5 py-1 font-bold text-[#374151]"
                >
                  Cancelar
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1 font-bold text-[#64748b] hover:text-[#111827]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Restaurar plantilla</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Empty board state */}
      {groups.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-[#dfd8c4] bg-white px-6 py-14 text-center">
          <Folder className="mx-auto h-9 w-9 text-[#c9a43d]" aria-hidden="true" />
          <p className="mt-3 text-base font-extrabold text-[#111827]">
            Aún no tienes grupos de herramientas
          </p>
          <p className="mt-1 text-xs text-[#64748b]">
            Crea un grupo nuevo o restaura la plantilla inicial con Hacienda, Catastro, bancos y
            portales.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={openCreateGroup}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#d4ad51] px-4 text-xs font-extrabold text-[#111827] uppercase"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Nuevo grupo</span>
            </button>
            <button
              type="button"
              onClick={() => persist(createDefaultToolsBoard())}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#c9a43d] bg-white px-4 text-xs font-bold text-[#111827]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restaurar plantilla</span>
            </button>
          </div>
        </div>
      )}

      {/* Groups Stack (matching screenshots 1 & 2) */}
      <div data-tour="tools-groups-stack" className="space-y-4">
        {groups.map((group, groupIdx) => {
          const isGroupHighlighted = highlightedGroupId === group.id;
          const isGroupMatched = searchQuery.trim().length > 0 && matchedGroupIds.has(group.id);
          const isDeletingThis = confirmDeleteGroupId === group.id;

          return (
            <section
              key={group.id}
              id={`tool-group-${group.id}`}
              data-testid={`tools-group-${group.id}`}
              data-tour={groupIdx === 0 ? 'tools-first-group' : undefined}
              onDragOver={(e) => {
                if (!isEditing || !dragState) return;
                e.preventDefault();
                setDragOverTarget({ groupId: group.id, itemId: null });
              }}
              onDrop={(e) => {
                if (!isEditing || !dragState) return;
                e.preventDefault();
                handleDropOnGroupEnd(group.id);
              }}
              className={`scroll-mt-36 rounded-2xl border bg-white p-4 transition-all sm:p-5 ${
                isGroupHighlighted
                  ? 'border-[#b8860b] ring-2 ring-[#d4ad51]/50 shadow-md'
                  : isGroupMatched
                  ? 'border-[#c9a43d] shadow-sm'
                  : dragOverTarget?.groupId === group.id && !dragOverTarget.itemId
                  ? 'border-[#7c3aed] ring-2 ring-[#7c3aed]/25'
                  : 'border-[#c9a43d]/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]'
              }`}
            >
              {/* Group header */}
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <ToolGroupIcon icon={group.icon} color={group.color} className="h-4 w-4 shrink-0" />
                  <h2 className="truncate text-[13px] font-extrabold tracking-[0.07em] text-[#a17d1c] uppercase">
                    {group.title}
                  </h2>
                </div>

                {isEditing && (
                  <div className="flex flex-wrap items-center gap-1">
                    {isDeletingThis ? (
                      <div className="flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px]">
                        <span className="font-bold text-rose-700">¿Eliminar grupo?</span>
                        <button
                          type="button"
                          onClick={() => {
                            persist(deleteToolGroup(groups, group.id));
                            setConfirmDeleteGroupId(null);
                            showToast('Grupo eliminado');
                          }}
                          className="rounded bg-rose-600 px-2 py-0.5 font-bold text-white hover:bg-rose-700"
                        >
                          Sí
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteGroupId(null)}
                          className="rounded border border-black/15 bg-white px-2 py-0.5 font-bold text-[#374151]"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={groupIdx === 0}
                          onClick={() => persist(moveGroup(groups, group.id, 'up'))}
                          title="Subir grupo"
                          aria-label={`Subir grupo ${group.title}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#d6cfc0] bg-white text-[#111827] hover:bg-[#fcf8ec] disabled:opacity-35"
                        >
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={groupIdx === groups.length - 1}
                          onClick={() => persist(moveGroup(groups, group.id, 'down'))}
                          title="Bajar grupo"
                          aria-label={`Bajar grupo ${group.title}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#d6cfc0] bg-white text-[#111827] hover:bg-[#fcf8ec] disabled:opacity-35"
                        >
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditGroup(group)}
                          title="Editar grupo"
                          aria-label={`Editar grupo ${group.title}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#d6cfc0] bg-white text-[#111827] hover:bg-[#fcf8ec]"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteGroupId(group.id)}
                          title="Eliminar grupo"
                          aria-label={`Eliminar grupo ${group.title}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#d6cfc0] bg-white text-[#111827] hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Shortcut cards grid */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7">
                {group.items.map((item, itemIdx) => {
                  const isItemHighlighted = highlightedItemId === item.id;
                  const isItemMatched =
                    searchQuery.trim().length > 0 && matchedItemIds.has(item.id);
                  const isDragging = dragState?.itemId === item.id;
                  const isDragOver =
                    dragOverTarget?.groupId === group.id &&
                    dragOverTarget?.itemId === item.id;

                  if (isEditing) {
                    return (
                      <div
                        key={item.id}
                        id={`tool-item-${item.id}`}
                        data-testid={`tools-item-${item.id}`}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', item.id);
                          setDragState({ sourceGroupId: group.id, itemId: item.id });
                        }}
                        onDragEnd={() => {
                          setDragState(null);
                          setDragOverTarget(null);
                        }}
                        onDragOver={(e) => {
                          if (!dragState) return;
                          e.preventDefault();
                          e.stopPropagation();
                          setDragOverTarget({ groupId: group.id, itemId: item.id });
                        }}
                        onDrop={(e) => {
                          if (!dragState) return;
                          e.preventDefault();
                          e.stopPropagation();
                          handleDropOnItem(group.id, item.id);
                        }}
                        className={`group flex min-h-[112px] cursor-grab flex-col items-center rounded-xl border bg-white px-2 py-2 text-center transition-all active:cursor-grabbing ${
                          isDragging
                            ? 'scale-[0.97] border-[#7c3aed] opacity-50'
                            : isDragOver
                            ? 'border-[#7c3aed] ring-2 ring-[#7c3aed]/35'
                            : isItemHighlighted
                            ? 'border-[#b8860b] ring-2 ring-[#d4ad51]'
                            : 'border-[#dfd9cb] hover:border-[#c9a43d]'
                        }`}
                      >
                        {/* 4 tiny control buttons matching screenshot 2 */}
                        <div className="mb-2 flex w-full items-center justify-center gap-1">
                          <button
                            type="button"
                            disabled={itemIdx === 0}
                            onClick={() =>
                              persist(moveShortcutWithinGroup(groups, group.id, item.id, 'left'))
                            }
                            title="Mover a la izquierda"
                            aria-label={`Mover ${item.name} a la izquierda`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded border border-[#d6cfc0] bg-white text-[#111827] hover:bg-[#fcf8ec] disabled:opacity-30"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={itemIdx === group.items.length - 1}
                            onClick={() =>
                              persist(moveShortcutWithinGroup(groups, group.id, item.id, 'right'))
                            }
                            title="Mover a la derecha"
                            aria-label={`Mover ${item.name} a la derecha`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded border border-[#d6cfc0] bg-white text-[#111827] hover:bg-[#fcf8ec] disabled:opacity-30"
                          >
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditShortcut(group.id, item)}
                            title="Editar botón, enlace o icono"
                            aria-label={`Editar ${item.name}`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded border border-[#d6cfc0] bg-white text-[#111827] hover:bg-[#fcf8ec]"
                          >
                            <Pencil className="h-2.5 w-2.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              persist(deleteToolShortcut(groups, group.id, item.id));
                              showToast(`«${item.name}» eliminado`);
                            }}
                            title="Eliminar botón"
                            aria-label={`Eliminar ${item.name}`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded border border-[#d6cfc0] bg-white text-[#111827] hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-2.5 w-2.5" aria-hidden="true" />
                          </button>
                        </div>

                        <ShortcutFavicon
                          name={item.name}
                          url={item.url}
                          iconUrl={item.iconUrl}
                        />
                        <span className="mt-2 line-clamp-2 text-[12px] font-extrabold leading-tight text-[#111827]">
                          {item.name}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <a
                      key={item.id}
                      id={`tool-item-${item.id}`}
                      data-testid={`tools-item-${item.id}`}
                      data-tour={groupIdx === 0 && itemIdx === 0 ? 'tools-first-shortcut' : undefined}
                      href={ensureSafeHttpUrl(item.url) || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`${item.name} — ${item.url}`}
                      className={`scroll-mt-40 flex min-h-[96px] flex-col items-center justify-center rounded-xl border bg-white px-2.5 py-3 text-center transition-all hover:-translate-y-0.5 hover:border-[#c9a43d] hover:shadow-md ${
                        isItemHighlighted
                          ? 'scale-[1.03] border-[#b8860b] bg-[#fffbeb] ring-2 ring-[#d4ad51] shadow-lg'
                          : isItemMatched
                          ? 'border-[#c9a43d] bg-[#fffdf5] ring-1 ring-[#d4ad51]/50'
                          : 'border-[#e5dfd0] shadow-[0_1px_2px_rgba(15,23,42,0.03)]'
                      }`}
                    >
                      <ShortcutFavicon
                        name={item.name}
                        url={item.url}
                        iconUrl={item.iconUrl}
                      />
                      <span className="mt-2 line-clamp-2 text-[12.5px] font-extrabold leading-tight text-[#111827]">
                        {item.name}
                      </span>
                    </a>
                  );
                })}

                {/* Dashed + AÑADIR tile in Edit Mode (exact match to screenshot 2) */}
                {isEditing && (
                  <button
                    type="button"
                    data-testid={`tools-add-in-${group.id}`}
                    onClick={() => openCreateShortcut(group.id)}
                    className="flex min-h-[112px] flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[#dcd5c3] bg-[#fdfcfa] px-2 py-3 text-center transition-colors hover:border-[#c9a43d] hover:bg-[#fcf8ec]"
                  >
                    <Plus className="h-7 w-7 text-[#8b5cf6]" aria-hidden="true" />
                    <span className="text-[11px] font-extrabold tracking-wider text-[#a17d1c] uppercase">
                      AÑADIR
                    </span>
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Add / Edit Shortcut Modal */}
      {shortcutModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={shortcutModal.mode === 'create' ? 'Añadir botón' : 'Editar botón'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <form
            onSubmit={handleSaveShortcutModal}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[#e5dfd0] bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[#111827]">
                {shortcutModal.mode === 'create'
                  ? 'Añadir atajo / botón'
                  : 'Editar atajo / botón'}
              </h2>
              <button
                type="button"
                onClick={() => setShortcutModal(null)}
                aria-label="Cerrar ventana"
                className="rounded-lg p-1 text-[#64748b] hover:bg-black/5 hover:text-[#111827]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Live card preview */}
            <div className="flex items-center gap-3 rounded-xl border border-[#ebe5d5] bg-[#fdfbf5] p-3">
              <div className="flex h-20 w-24 shrink-0 flex-col items-center justify-center rounded-xl border border-[#e5dfd0] bg-white px-2 text-center shadow-xs">
                <ShortcutFavicon
                  name={shortcutModal.name || 'Web'}
                  url={shortcutModal.url || 'https://example.com'}
                  iconUrl={shortcutModal.iconUrl}
                  sizeClass="h-9 w-9"
                />
                <span className="mt-1.5 line-clamp-1 text-[11px] font-extrabold text-[#111827]">
                  {shortcutModal.name || 'Nombre'}
                </span>
              </div>
              <div className="min-w-0 text-xs text-[#64748b]">
                <p className="font-bold text-[#111827]">Vista previa del botón</p>
                <p className="mt-0.5 leading-relaxed">
                  Al escribir el enlace se obtiene el icono de la web automáticamente, o puedes
                  subir tu propia imagen.
                </p>
              </div>
            </div>

            {shortcutModal.error && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {shortcutModal.error}
              </p>
            )}

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#374151]">
                  Nombre *
                </label>
                <input
                  type="text"
                  autoFocus
                  value={shortcutModal.name}
                  onChange={(e) =>
                    setShortcutModal({ ...shortcutModal, name: e.target.value, error: null })
                  }
                  placeholder="Ej. Sede Catastro"
                  className="h-10 w-full rounded-xl border border-[#d6cfc0] px-3 text-sm outline-none focus:border-[#c9a43d] focus:ring-2 focus:ring-[#d4ad51]/30"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#374151]">
                  Enlace (URL) *
                </label>
                <input
                  type="text"
                  value={shortcutModal.url}
                  onChange={(e) =>
                    setShortcutModal({ ...shortcutModal, url: e.target.value, error: null })
                  }
                  placeholder="https://www.sedecatastro.gob.es"
                  className="h-10 w-full rounded-xl border border-[#d6cfc0] px-3 text-sm outline-none focus:border-[#c9a43d] focus:ring-2 focus:ring-[#d4ad51]/30"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#374151]">
                  Grupo
                </label>
                <select
                  value={shortcutModal.groupId}
                  onChange={(e) =>
                    setShortcutModal({ ...shortcutModal, groupId: e.target.value })
                  }
                  className="h-10 w-full rounded-xl border border-[#d6cfc0] bg-white px-3 text-sm font-semibold text-[#111827] outline-none focus:border-[#c9a43d]"
                >
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#374151]">
                  Icono o imagen (opcional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={shortcutModal.iconUrl}
                    onChange={(e) =>
                      setShortcutModal({ ...shortcutModal, iconUrl: e.target.value, error: null })
                    }
                    placeholder="Auto (favicon de la web) o pega URL de imagen"
                    className="h-10 min-w-0 flex-1 rounded-xl border border-[#d6cfc0] px-3 text-xs outline-none focus:border-[#c9a43d]"
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleIconFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#c9a43d] bg-[#fcf8ec] px-3 text-xs font-bold text-[#111827] hover:bg-[#f6eed7]"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Subir</span>
                  </button>
                </div>
                {shortcutModal.iconUrl && (
                  <button
                    type="button"
                    onClick={() => setShortcutModal({ ...shortcutModal, iconUrl: '' })}
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#64748b] hover:text-[#111827]"
                  >
                    <ImagePlus className="h-3 w-3" aria-hidden="true" />
                    <span>Usar favicon automático de la web</span>
                  </button>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#374151]">
                  Palabras clave para búsqueda (opcional)
                </label>
                <input
                  type="text"
                  value={shortcutModal.note}
                  onChange={(e) => setShortcutModal({ ...shortcutModal, note: e.target.value })}
                  placeholder="Ej. ibi, parcela, referencia catastral"
                  className="h-9 w-full rounded-xl border border-[#d6cfc0] px-3 text-xs outline-none focus:border-[#c9a43d]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShortcutModal(null)}
                className="h-10 rounded-xl border border-[#d6cfc0] bg-white px-4 text-xs font-bold text-[#374151] hover:bg-[#faf7ef]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#d4ad51] px-4 text-xs font-extrabold text-[#111827] uppercase hover:bg-[#c59d3f]"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Guardar botón</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Group Modal */}
      {groupModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={groupModal.mode === 'create' ? 'Nuevo grupo' : 'Editar grupo'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <form
            onSubmit={handleSaveGroupModal}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[#e5dfd0] bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[#111827]">
                {groupModal.mode === 'create' ? 'Nuevo grupo' : 'Editar grupo'}
              </h2>
              <button
                type="button"
                onClick={() => setGroupModal(null)}
                aria-label="Cerrar ventana"
                className="rounded-lg p-1 text-[#64748b] hover:bg-black/5 hover:text-[#111827]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {groupModal.error && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {groupModal.error}
              </p>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-[#374151]">
                Nombre del grupo *
              </label>
              <input
                type="text"
                autoFocus
                value={groupModal.title}
                onChange={(e) =>
                  setGroupModal({ ...groupModal, title: e.target.value, error: null })
                }
                placeholder="Ej. PROVEEDORES Y REFORMAS"
                className="h-10 w-full rounded-xl border border-[#d6cfc0] px-3 text-sm font-semibold uppercase outline-none focus:border-[#c9a43d] focus:ring-2 focus:ring-[#d4ad51]/30"
              />
            </div>

            <div>
              <p className="mb-1.5 text-xs font-bold text-[#374151]">Icono del grupo</p>
              <div className="grid grid-cols-7 gap-1.5">
                {TOOL_GROUP_ICON_OPTIONS.map((opt) => {
                  const selected = groupModal.icon === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      title={opt.label}
                      aria-label={opt.label}
                      aria-pressed={selected}
                      onClick={() =>
                        setGroupModal({ ...groupModal, icon: opt.key, color: opt.color })
                      }
                      className={`flex h-10 items-center justify-center rounded-xl border transition-all ${
                        selected
                          ? 'border-[#b8860b] bg-[#fcf8ec] ring-2 ring-[#d4ad51]/40'
                          : 'border-[#e5dfd0] bg-white hover:border-[#c9a43d]'
                      }`}
                    >
                      <ToolGroupIcon icon={opt.key} color={opt.color} className="h-4.5 w-4.5" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setGroupModal(null)}
                className="h-10 rounded-xl border border-[#d6cfc0] bg-white px-4 text-xs font-bold text-[#374151] hover:bg-[#faf7ef]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#d4ad51] px-4 text-xs font-extrabold text-[#111827] uppercase hover:bg-[#c59d3f]"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{groupModal.mode === 'create' ? 'Crear grupo' : 'Guardar grupo'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
