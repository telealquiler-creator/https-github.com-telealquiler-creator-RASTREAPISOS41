export type ToolGroupIconKey =
  | 'megaphone'
  | 'landmark'
  | 'scroll'
  | 'bank'
  | 'puzzle'
  | 'home'
  | 'link'
  | 'folder'
  | 'star'
  | 'briefcase'
  | 'globe'
  | 'shield'
  | 'calculator'
  | 'mail';

export interface ToolShortcut {
  id: string;
  name: string;
  url: string;
  /** Optional custom image URL or base64 data URL (data:image/...). */
  iconUrl?: string;
  /** Short optional note or keywords to make searching easier. */
  note?: string;
}

export interface ToolGroup {
  id: string;
  title: string;
  icon: ToolGroupIconKey;
  color: string;
  items: ToolShortcut[];
}

export interface ToolSearchHit {
  groupId: string;
  groupTitle: string;
  itemId: string;
  itemName: string;
  itemUrl: string;
  matchType: 'item' | 'group';
}

export const TOOLS_STORAGE_PREFIX = 'rastreapisos_tools_board_v1:';

export const TOOL_GROUP_ICON_OPTIONS: Array<{
  key: ToolGroupIconKey;
  label: string;
  color: string;
}> = [
  { key: 'megaphone', label: 'Megáfono / Redes', color: '#f59e0b' },
  { key: 'landmark', label: 'Administración', color: '#b45309' },
  { key: 'scroll', label: 'Documento / Registro', color: '#d97706' },
  { key: 'bank', label: 'Banco / Finanzas', color: '#475569' },
  { key: 'puzzle', label: 'API / Programas', color: '#65a30d' },
  { key: 'home', label: 'Portales / Vivienda', color: '#ea580c' },
  { key: 'link', label: 'Enlace / Formación', color: '#64748b' },
  { key: 'folder', label: 'Carpeta', color: '#ca8a04' },
  { key: 'star', label: 'Favoritos', color: '#eab308' },
  { key: 'briefcase', label: 'Negocio / CRM', color: '#0f766e' },
  { key: 'globe', label: 'Web / Cloud', color: '#2563eb' },
  { key: 'shield', label: 'Seguridad / Legal', color: '#7c3aed' },
  { key: 'calculator', label: 'Cálculo / Fiscal', color: '#059669' },
  { key: 'mail', label: 'Correo / Avisos', color: '#e11d48' },
];

export function normalizeSearchText(value: string): string {
  return (value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function ensureSafeHttpUrl(rawUrl: string): string | null {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return null;
  if (/^\s*(javascript|data|vbscript|file):/i.test(trimmed)) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isSafeIconUrl(rawUrl: string | undefined): boolean {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return false;
  if (/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml|x-icon|vnd\.microsoft\.icon);base64,/i.test(trimmed)) {
    return true;
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  return ensureSafeHttpUrl(trimmed) !== null;
}

export function extractHostname(rawUrl: string): string {
  const safe = ensureSafeHttpUrl(rawUrl);
  if (!safe) return '';
  try {
    return new URL(safe).hostname.replace(/^www\./i, '');
  } catch {
    return '';
  }
}

export function getFaviconUrl(rawUrl: string): string {
  const host = extractHostname(rawUrl);
  if (!host) return '';
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
}

export function getShortcutInitials(name: string): string {
  const words = (name || '')
    .replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'W';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function createDefaultToolsBoard(): ToolGroup[] {
  return [
    {
      id: 'grp-redes-sociales',
      title: 'REDES SOCIALES',
      icon: 'megaphone',
      color: '#f59e0b',
      items: [
        { id: 'sc-facebook', name: 'Facebook', url: 'https://www.facebook.com' },
        { id: 'sc-instagram', name: 'Instagram', url: 'https://www.instagram.com' },
        { id: 'sc-tiktok', name: 'TikTok', url: 'https://www.tiktok.com' },
        { id: 'sc-youtube-studio', name: 'YouTube Studio', url: 'https://studio.youtube.com' },
        { id: 'sc-meta-business', name: 'Meta Business Suite', url: 'https://business.facebook.com' },
        { id: 'sc-linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com' },
        { id: 'sc-x', name: 'X (Twitter)', url: 'https://x.com' },
        { id: 'sc-google-business', name: 'Google Business', url: 'https://business.google.com' },
        { id: 'sc-metricool', name: 'Metricool', url: 'https://app.metricool.com' },
      ],
    },
    {
      id: 'grp-hacienda-admin',
      title: 'HACIENDA Y ADMINISTRACIÓN',
      icon: 'landmark',
      color: '#b45309',
      items: [
        { id: 'sc-aeat', name: 'Agencia Tributaria', url: 'https://sede.agenciatributaria.gob.es' },
        { id: 'sc-seg-social', name: 'Seguridad Social', url: 'https://sede.seg-social.gob.es' },
        { id: 'sc-tributos-gva', name: 'Tributos Generalitat Valenciana', url: 'https://atv.gva.es' },
        { id: 'sc-dehu', name: 'Notificaciones DEHú', url: 'https://dehu.redsara.es' },
        { id: 'sc-clave', name: 'Cl@ve', url: 'https://clave.gob.es' },
        { id: 'sc-ayto-vlc', name: 'Ayuntamiento de Valencia', url: 'https://sede.valencia.es' },
        { id: 'sc-fnmt', name: 'FNMT certificado', url: 'https://www.sede.fnmt.gob.es' },
      ],
    },
    {
      id: 'grp-catastro-registro',
      title: 'CATASTRO Y REGISTRO',
      icon: 'scroll',
      color: '#d97706',
      items: [
        { id: 'sc-catastro', name: 'Sede Catastro', url: 'https://www.sedecatastro.gob.es' },
        { id: 'sc-registradores', name: 'Registradores (nota simple)', url: 'https://www.registradores.org' },
        { id: 'sc-notariado', name: 'Notariado', url: 'https://www.notariado.org' },
      ],
    },
    {
      id: 'grp-bancos',
      title: 'BANCOS',
      icon: 'bank',
      color: '#475569',
      items: [
        { id: 'sc-caixabank', name: 'CaixaBank', url: 'https://www.caixabank.es' },
        { id: 'sc-santander', name: 'Santander', url: 'https://www.bancosantander.es' },
        { id: 'sc-bbva', name: 'BBVA', url: 'https://www.bbva.es' },
        { id: 'sc-unicaja', name: 'Unicaja', url: 'https://www.unicajabanco.es' },
        { id: 'sc-sabadell', name: 'Sabadell', url: 'https://www.bancsabadell.com' },
        { id: 'sc-ing', name: 'ING', url: 'https://www.ing.es' },
      ],
    },
    {
      id: 'grp-api-programas',
      title: 'API Y PROGRAMAS',
      icon: 'puzzle',
      color: '#65a30d',
      items: [
        { id: 'sc-claude', name: 'Claude', url: 'https://claude.ai' },
        { id: 'sc-anthropic-console', name: 'Consola Anthropic (API)', url: 'https://console.anthropic.com' },
        { id: 'sc-meta-dev', name: 'Meta para desarrolladores', url: 'https://developers.facebook.com' },
        { id: 'sc-cloudflare', name: 'Cloudflare', url: 'https://dash.cloudflare.com' },
        { id: 'sc-dondominio', name: 'DonDominio', url: 'https://www.dondominio.com' },
        { id: 'sc-google-cloud', name: 'Google Cloud', url: 'https://console.cloud.google.com' },
      ],
    },
    {
      id: 'grp-portales',
      title: 'PORTALES',
      icon: 'home',
      color: '#ea580c',
      items: [
        { id: 'sc-idealista', name: 'Idealista', url: 'https://www.idealista.com' },
        { id: 'sc-fotocasa', name: 'Fotocasa', url: 'https://www.fotocasa.es' },
        { id: 'sc-todopisos', name: 'Todopisos', url: 'https://www.todopisos.com' },
        { id: 'sc-habitaclia', name: 'Habitaclia', url: 'https://www.habitaclia.com' },
        { id: 'sc-statefox', name: 'Statefox', url: 'https://www.statefox.com' },
      ],
    },
    {
      id: 'grp-formacion',
      title: 'FORMACION',
      icon: 'link',
      color: '#64748b',
      items: [
        {
          id: 'sc-asociacion-inmo',
          name: 'Asociación Inmobiliaria',
          url: 'https://www.apivalencia.com',
        },
      ],
    },
  ];
}

export function getToolsStorageKey(userId?: string | null): string {
  const safeId = (userId || 'guest').trim().toLowerCase().replace(/[^a-z0-9_@.-]+/g, '_');
  return `${TOOLS_STORAGE_PREFIX}${safeId}`;
}

export function loadToolsBoard(userId?: string | null): ToolGroup[] {
  if (typeof window === 'undefined') return createDefaultToolsBoard();
  try {
    const raw = window.localStorage.getItem(getToolsStorageKey(userId));
    if (!raw) return createDefaultToolsBoard();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return createDefaultToolsBoard();
    const valid = parsed.filter(
      (g): g is ToolGroup =>
        Boolean(
          g &&
            typeof g === 'object' &&
            typeof g.id === 'string' &&
            typeof g.title === 'string' &&
            Array.isArray(g.items)
        )
    );
    return valid.length > 0 || parsed.length === 0 ? valid : createDefaultToolsBoard();
  } catch {
    return createDefaultToolsBoard();
  }
}

export function saveToolsBoard(groups: ToolGroup[], userId?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getToolsStorageKey(userId), JSON.stringify(groups));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function searchToolsBoard(groups: ToolGroup[], query: string): ToolSearchHit[] {
  const needle = normalizeSearchText(query);
  if (!needle) return [];
  const hits: ToolSearchHit[] = [];

  for (const group of groups) {
    const groupNorm = normalizeSearchText(group.title);
    const groupMatches = groupNorm.includes(needle);
    let matchedItemInGroup = false;

    for (const item of group.items) {
      const hay = normalizeSearchText(`${item.name} ${item.url} ${item.note || ''}`);
      if (hay.includes(needle) || groupMatches) {
        matchedItemInGroup = true;
        hits.push({
          groupId: group.id,
          groupTitle: group.title,
          itemId: item.id,
          itemName: item.name,
          itemUrl: item.url,
          matchType: hay.includes(needle) ? 'item' : 'group',
        });
      }
    }

    if (groupMatches && !matchedItemInGroup) {
      hits.push({
        groupId: group.id,
        groupTitle: group.title,
        itemId: '',
        itemName: group.title,
        itemUrl: '',
        matchType: 'group',
      });
    }
  }

  return hits.sort((a, b) => {
    if (a.matchType === b.matchType) return 0;
    return a.matchType === 'item' ? -1 : 1;
  });
}

export function moveGroup(
  groups: ToolGroup[],
  groupId: string,
  direction: 'up' | 'down'
): ToolGroup[] {
  const idx = groups.findIndex((g) => g.id === groupId);
  if (idx < 0) return groups;
  const target = direction === 'up' ? idx - 1 : idx + 1;
  if (target < 0 || target >= groups.length) return groups;
  const next = [...groups];
  const [moved] = next.splice(idx, 1);
  next.splice(target, 0, moved);
  return next;
}

export function moveShortcutWithinGroup(
  groups: ToolGroup[],
  groupId: string,
  itemId: string,
  direction: 'left' | 'right'
): ToolGroup[] {
  return groups.map((group) => {
    if (group.id !== groupId) return group;
    const idx = group.items.findIndex((item) => item.id === itemId);
    if (idx < 0) return group;
    const target = direction === 'left' ? idx - 1 : idx + 1;
    if (target < 0 || target >= group.items.length) return group;
    const items = [...group.items];
    const [moved] = items.splice(idx, 1);
    items.splice(target, 0, moved);
    return { ...group, items };
  });
}

export function moveShortcutToPosition(
  groups: ToolGroup[],
  sourceGroupId: string,
  itemId: string,
  targetGroupId: string,
  targetItemId?: string | null
): ToolGroup[] {
  const sourceGroup = groups.find((g) => g.id === sourceGroupId);
  const movedItem = sourceGroup?.items.find((i) => i.id === itemId);
  if (!sourceGroup || !movedItem) return groups;
  if (sourceGroupId === targetGroupId && targetItemId === itemId) return groups;

  const withoutMoved = groups.map((g) =>
    g.id === sourceGroupId ? { ...g, items: g.items.filter((i) => i.id !== itemId) } : g
  );

  return withoutMoved.map((g) => {
    if (g.id !== targetGroupId) return g;
    const items = [...g.items];
    if (!targetItemId) {
      items.push(movedItem);
    } else {
      const insertIdx = items.findIndex((i) => i.id === targetItemId);
      if (insertIdx < 0) {
        items.push(movedItem);
      } else {
        items.splice(insertIdx, 0, movedItem);
      }
    }
    return { ...g, items };
  });
}

export function addToolGroup(
  groups: ToolGroup[],
  input: { title: string; icon: ToolGroupIconKey; color?: string }
): ToolGroup[] {
  const title = input.title.trim().toUpperCase();
  if (!title) return groups;
  const preset = TOOL_GROUP_ICON_OPTIONS.find((opt) => opt.key === input.icon);
  const newGroup: ToolGroup = {
    id: `grp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    icon: input.icon,
    color: input.color || preset?.color || '#d97706',
    items: [],
  };
  return [...groups, newGroup];
}

export function updateToolGroup(
  groups: ToolGroup[],
  groupId: string,
  patch: Partial<Pick<ToolGroup, 'title' | 'icon' | 'color'>>
): ToolGroup[] {
  return groups.map((group) => {
    if (group.id !== groupId) return group;
    return {
      ...group,
      title: typeof patch.title === 'string' && patch.title.trim() ? patch.title.trim().toUpperCase() : group.title,
      icon: patch.icon ?? group.icon,
      color: patch.color ?? group.color,
    };
  });
}

export function deleteToolGroup(groups: ToolGroup[], groupId: string): ToolGroup[] {
  return groups.filter((group) => group.id !== groupId);
}

export function upsertToolShortcut(
  groups: ToolGroup[],
  targetGroupId: string,
  shortcut: Omit<ToolShortcut, 'id'> & { id?: string },
  originalGroupId?: string
): ToolGroup[] {
  const safeUrl = ensureSafeHttpUrl(shortcut.url);
  const cleanName = shortcut.name.trim();
  if (!cleanName || !safeUrl) return groups;
  const cleanIcon =
    shortcut.iconUrl && isSafeIconUrl(shortcut.iconUrl) ? shortcut.iconUrl.trim() : undefined;
  const cleanNote = shortcut.note?.trim() || undefined;

  const finalShortcut: ToolShortcut = {
    id: shortcut.id || `sc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    url: safeUrl,
    ...(cleanIcon ? { iconUrl: cleanIcon } : {}),
    ...(cleanNote ? { note: cleanNote } : {}),
  };

  // Editing existing shortcut and possibly moving across groups
  if (shortcut.id) {
    const sourceId = originalGroupId || groups.find((g) => g.items.some((i) => i.id === shortcut.id))?.id;
    if (sourceId && sourceId !== targetGroupId) {
      return groups.map((group) => {
        if (group.id === sourceId) {
          return { ...group, items: group.items.filter((i) => i.id !== shortcut.id) };
        }
        if (group.id === targetGroupId) {
          return { ...group, items: [...group.items, finalShortcut] };
        }
        return group;
      });
    }
    return groups.map((group) => {
      if (group.id !== targetGroupId) return group;
      const exists = group.items.some((i) => i.id === shortcut.id);
      return {
        ...group,
        items: exists
          ? group.items.map((i) => (i.id === shortcut.id ? finalShortcut : i))
          : [...group.items, finalShortcut],
      };
    });
  }

  return groups.map((group) =>
    group.id === targetGroupId ? { ...group, items: [...group.items, finalShortcut] } : group
  );
}

export function deleteToolShortcut(
  groups: ToolGroup[],
  groupId: string,
  itemId: string
): ToolGroup[] {
  return groups.map((group) =>
    group.id === groupId
      ? { ...group, items: group.items.filter((item) => item.id !== itemId) }
      : group
  );
}

export function countAllShortcuts(groups: ToolGroup[]): number {
  return groups.reduce((acc, g) => acc + g.items.length, 0);
}
