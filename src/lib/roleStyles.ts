export interface RoleStyleTokens {
  badgeClass: string;
  dotClass: string;
  textClass: string;
}

const ROLE_STYLES = {
  central: {
    badgeClass: 'border-[#c7d2fe] bg-[#eef2ff] text-[#3730a3]',
    dotClass: 'bg-[#4338ca]',
    textClass: 'text-[#3730a3]',
  },
  distribuidor: {
    badgeClass: 'border-[#a7f3d0] bg-[#ecfdf5] text-[#047857]',
    dotClass: 'bg-[#059669]',
    textClass: 'text-[#047857]',
  },
  afiliado: {
    badgeClass: 'border-[#ddd6fe] bg-[#f5f3ff] text-[#6d28d9]',
    dotClass: 'bg-[#7c3aed]',
    textClass: 'text-[#6d28d9]',
  },
  verificador: {
    badgeClass: 'border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]',
    dotClass: 'bg-[#2563eb]',
    textClass: 'text-[#1d4ed8]',
  },
  captador: {
    badgeClass: 'border-[#99f6e4] bg-[#f0fdfa] text-[#0f766e]',
    dotClass: 'bg-[#0d9488]',
    textClass: 'text-[#0f766e]',
  },
  propietario: {
    badgeClass: 'border-[#fde68a] bg-[#fffbeb] text-[#92400e]',
    dotClass: 'bg-[#d97706]',
    textClass: 'text-[#92400e]',
  },
  inmobiliaria: {
    badgeClass: 'border-[#bae6fd] bg-[#f0f9ff] text-[#0369a1]',
    dotClass: 'bg-[#0284c7]',
    textClass: 'text-[#0369a1]',
  },
  clientePremium: {
    badgeClass: 'border-[#fbcfe8] bg-[#fdf2f8] text-[#be185d]',
    dotClass: 'bg-[#db2777]',
    textClass: 'text-[#be185d]',
  },
  clienteFreemium: {
    badgeClass: 'border-[#cbd5e1] bg-[#f1f5f9] text-[#334155]',
    dotClass: 'bg-[#64748b]',
    textClass: 'text-[#334155]',
  },
} as const satisfies Record<string, RoleStyleTokens>;

export function getRoleStyleTokens(
  roleLabel: string,
  isPremium: boolean
): RoleStyleTokens {
  const normalized = roleLabel.trim().toLowerCase();
  if (normalized === 'central' || normalized.startsWith('central ') || normalized.includes('admin')) {
    return ROLE_STYLES.central;
  }
  switch (normalized) {
    case 'distribuidor':
      return ROLE_STYLES.distribuidor;
    case 'afiliado':
      return ROLE_STYLES.afiliado;
    case 'verificador':
      return ROLE_STYLES.verificador;
    case 'captador':
      return ROLE_STYLES.captador;
    case 'propietario':
      return ROLE_STYLES.propietario;
    case 'inmobiliaria':
      return ROLE_STYLES.inmobiliaria;
    default:
      return isPremium ? ROLE_STYLES.clientePremium : ROLE_STYLES.clienteFreemium;
  }
}

export function getRoleBadgeClasses(roleLabel: string, isPremium: boolean): string {
  return getRoleStyleTokens(roleLabel, isPremium).badgeClass;
}

export function getRoleDotClass(roleLabel: string, isPremium: boolean): string {
  return getRoleStyleTokens(roleLabel, isPremium).dotClass;
}

export function getRoleTextClass(roleLabel: string, isPremium: boolean): string {
  return getRoleStyleTokens(roleLabel, isPremium).textClass;
}
