import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Globe,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  LanguageItem,
  RARE_LANGUAGE_CODES,
  applyGoogleTranslateLanguage,
  filterLanguages,
  getDefaultLanguageList,
  getLanguageMeta,
  getSavedPreferredLanguage,
  loadGoogleTranslateElement,
  mergeWithGoogleOptions,
  normalizeLanguageCode,
} from '../lib/googleTranslate';
import {
  applyKlingonDomTranslation,
  restoreKlingonDomTranslation,
} from '../lib/klingonTranslate';
import {
  applyConlangDomTranslation,
  resolveExtraConlangCode,
  restoreConlangDomTranslation,
} from '../lib/conlangTranslate';
import { LANGUAGE_CHANGE_EVENT } from '../lib/languageEasterEggs';

const RARE_CODE_SET = new Set(RARE_LANGUAGE_CODES.map((c) => normalizeLanguageCode(c)));

const LOCAL_FEEDBACK_MESSAGES: Record<string, string> = {
  'klingon-local': 'tlhIngan Hol activado (diccionario integrado). Qapla’!',
  'elvish-local': 'Edhellen (Élfico / Sindarin) activado (diccionario integrado).',
  'vulcan-local': 'Vuhlkansu (Vulcano) activado. Larga vida y prosperidad.',
  'navi-local': "Na'vi (Pandora) activado. Oel ngati kameie.",
  'belter-local': 'Belter Creole (Lang Belta) activado. Beltalowda!',
  'mandoa-local': "Mando'a (Mandaloriano) activado. Este es el camino.",
  'valyrian-local': 'Alto Valyrio (Valyrio Māzis) activado. Valar morghulis.',
  'dothraki-local': 'Dothraki activado (diccionario integrado).',
  'yoda-local': 'Maestro Yoda (Yodish) activado. Fuerte la búsqueda en ti es.',
  'gungan-local': 'Jar Jar Binks (Gungan) activado. Okieday, bombad!',
  'ancient-greek-local': 'Griego antiguo (Ἀρχαία Ἑλληνική) activado. Χαῖρε!',
  'oldnorse-local': 'Nórdico antiguo (Dǫnsk tunga) activado. Heill!',
  'lojban-local': 'Lojban (la .lojban.) activado. coi!',
  'egyptian-local': 'Jeroglíficos egipcios activados (escritura sagrada integrada).',
  'maya-local': 'Jeroglíficos mayas (Maya Ts’íib) activados. Ba’ax ka wa’alik!',
  'huttese-local': 'Huttese (Star Wars) activado. Bo shuda!',
  'blackspeech-local': 'Lengua Negra (Mordor) activada. Ash nazg!',
  'khuzdul-local': 'Khuzdul (Enano) activado. Baruk Khazâd!',
  'dovahzul-local': 'Dovahzul (Lengua dragón) activado. Drem yol lok!',
  'draconic-local': 'Dracónico (D&D) activado. Svent wux!',
  'gallifreyan-local': 'Galifreyano (Doctor Who) activado. Allons-y!',
  'nadsat-local': 'Nadsat activado. Real joroshó, droog!',
  'simlish-local': 'Simlish (Los Sims) activado. Sul sul!',
  'ido-local': 'Ido activado (diccionario integrado). Saluto!',
  'interlingua-local': 'Interlingua activado (diccionario integrado). Salve!',
  'tokipona-local': 'Toki Pona activado (diccionario minimalista). toki!',
  'volapuk-local': 'Volapük activado (diccionario integrado). Glidis!',
  'novial-local': 'Novial activado (diccionario integrado). Salve!',
  'elefen-local': 'Lingua Franca Nova (Elefen) activado. Alo!',
  'quenya-local': 'Quenya (Élfico alto) activado. Aiya!',
  'brithenig-local': 'Brithenig activado (diccionario integrado). Salf!',
  'akkadian-local': 'Acadio / Babilonio activado. Šulmu!',
  'sumerian-local': 'Sumérico activado. Silim-ma!',
  'gothic-local': 'Gótico activado. Hails!',
  'oldenglish-local': 'Inglés antiguo (Old English) activado. Wes hāl!',
  'oldfrench-local': 'Francés antiguo activado. Salut, sire!',
  'oldspanish-local': 'Castellano medieval activado. Dios vos salve!',
  'aramaic-local': 'Arameo / Hebreo bíblico activado. Šlāmā!',
  'gaulish-local': 'Galo (Celta continental) activado. Aue, caros!',
  'aurebesh-local': 'Aurebesh (Star Wars) activado.',
  'ithkuil-local': 'Ithkuil activado. Çal-řa!',
  'solresol-local': 'Solresol (Musical) activado. Do-mi!',
  'trigedasleng-local': 'Trigedasleng (Los 100) activado. Mochof!',
  'lapine-local': 'Lapine (Watership Down) activado. Silflay!',
  'enochian-local': 'Enochiano activado. Ol micma!',
  'silbo-local': 'Silbo Gomero / Aves activado. ¡Fiiiuuu-i!',
  'minionese-local': 'Minionés activado. Bello!',
  'runic-local': 'Rúnico (Futhark antiguo) activado. ᚠᚢᚦᚨᚱᚲ!',
  'tengwar-local': 'Tengwar (Escritura élfica) activado.',
  'cirth-local': 'Cirth (Runas enanas) activado.',
  'sga-local': 'Alfabeto galáctico (Minecraft / SGA) activado.',
  'leet-local': 'Leetspeak (1337) activado. 4ct1v4d0!',
  'rot13-local': 'ROT13 activado.',
  'morse-local': 'Código Morse activado. ·−· −−−',
  'binary-local': 'Binario (01) activado.',
};

export function FlagBadge({
  flagCode,
  label,
  size = 'sm',
}: {
  flagCode: string | null;
  label: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}) {
  const sizeClass =
    size === 'lg'
      ? 'h-8 w-11 text-base'
      : size === 'md'
      ? 'h-4 w-[22px] text-[11px]'
      : size === 'xs'
      ? 'h-[11px] w-[15px] text-[9px]'
      : 'h-3.5 w-[18px] text-[10px]';

  if (flagCode === 'klingon') {
    return (
      <span
        role="img"
        aria-label="Emblema de Klingon"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#140507] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#140507" />
          <circle cx="12" cy="9.5" r="7.2" fill="#991b1b" />
          <circle cx="12" cy="9.5" r="6.4" fill="none" stroke="#f59e0b" strokeWidth="0.9" />
          <path
            d="M12 1.8 L13.7 8.4 L19.6 11.4 L13.2 10.6 L12 15.8 L10.8 10.6 L4.4 11.4 L10.3 8.4 Z"
            fill="#0b0b0f"
            stroke="#f8fafc"
            strokeWidth="0.55"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }

  if (flagCode === 'elvish') {
    return (
      <span
        role="img"
        aria-label="Emblema de Élfico"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#0b2b1e] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#0b2b1e" />
          <circle cx="12" cy="9" r="7" fill="none" stroke="#d4af37" strokeWidth="0.9" />
          <path
            d="M12 1.8 L13.1 6.7 L17.3 4.2 L14.5 8 L19.2 9 L14.5 10 L17.3 13.8 L13.1 11.3 L12 16.2 L10.9 11.3 L6.7 13.8 L9.5 10 L4.8 9 L9.5 8 L6.7 4.2 L10.9 6.7 Z"
            fill="#f8fafc"
            opacity="0.92"
          />
          <path
            d="M12 5.4 C14 7.4 14 10.6 12 12.6 C10 10.6 10 7.4 12 5.4 Z"
            fill="#10b981"
            stroke="#064e3b"
            strokeWidth="0.45"
          />
          <circle cx="12" cy="9" r="1" fill="#fef3c7" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'vulcan') {
    return (
      <span
        role="img"
        aria-label="Emblema de Vulcano"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#121d2f] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#121d2f" />
          <circle cx="12" cy="9.5" r="6.8" fill="none" stroke="#f59e0b" strokeWidth="1.25" />
          <path
            d="M12 2.4 L18.4 14.3 L5.6 14.3 Z"
            fill="#1e293b"
            fillOpacity="0.85"
            stroke="#fbbf24"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="10.2" r="2.2" fill="#38bdf8" stroke="#fef3c7" strokeWidth="0.6" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'navi') {
    return (
      <span
        role="img"
        aria-label="Emblema de Na'vi"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#041b36] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#041b36" />
          <circle cx="12" cy="9" r="7.5" fill="#0ea5e9" fillOpacity="0.22" />
          <path
            d="M3.5 9 Q12 2.2 20.5 9 Q12 15.8 3.5 9 Z"
            fill="#facc15"
            stroke="#22d3ee"
            strokeWidth="1"
          />
          <ellipse cx="12" cy="9" rx="1.7" ry="4.1" fill="#020617" />
          <circle cx="11.2" cy="7.3" r="0.9" fill="#fefce8" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'belter') {
    return (
      <span
        role="img"
        aria-label="Emblema de Belter Creole"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#111827] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#111827" />
          <circle cx="12" cy="9" r="6.8" fill="none" stroke="#f97316" strokeWidth="1.5" strokeDasharray="17 5" />
          <path
            d="M12 3.2 L17.6 13.8 L6.4 13.8 Z"
            fill="none"
            stroke="#f8fafc"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line x1="12" y1="3.2" x2="12" y2="11" stroke="#f97316" strokeWidth="1.2" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'mandoa') {
    return (
      <span
        role="img"
        aria-label="Emblema de Mando'a"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#1f2937] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#1f2937" />
          <path
            d="M6.2 7.5 C6.2 3.4 9 1.6 12 1.6 C15 1.6 17.8 3.4 17.8 7.5 L17.8 14.8 L13.8 16.4 L10.2 16.4 L6.2 14.8 Z"
            fill="#94a3b8"
            stroke="#0f172a"
            strokeWidth="0.7"
          />
          <path d="M6.6 5.6 L17.4 5.6" stroke="#dc2626" strokeWidth="1.1" />
          <path d="M7.2 7.4 H16.8 V9.3 H13.2 V15.4 H10.8 V9.3 H7.2 Z" fill="#020617" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'valyrian') {
    return (
      <span
        role="img"
        aria-label="Emblema de Alto Valyrio"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#180608] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#180608" />
          <circle cx="12" cy="9" r="7" fill="none" stroke="#b91c1c" strokeWidth="1.3" />
          <circle cx="12" cy="9" r="5.6" fill="none" stroke="#f59e0b" strokeWidth="0.5" />
          <path
            d="M12 2.4 C13.8 6 15.8 7.2 15.2 11.2 C14.5 14 13.1 15 12 15.6 C10.9 15 9.5 14 8.8 11.2 C8.2 7.2 10.2 6 12 2.4 Z"
            fill="#ef4444"
          />
          <path
            d="M12 5.6 C13 8.2 13.8 9.2 13.2 12 C12.8 13.5 12.4 14 12 14.3 C11.6 14 11.2 13.5 10.8 12 C10.2 9.2 11 8.2 12 5.6 Z"
            fill="#fbbf24"
          />
        </svg>
      </span>
    );
  }

  if (flagCode === 'dothraki') {
    return (
      <span
        role="img"
        aria-label="Emblema de Dothraki"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#2c1608] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#2c1608" />
          <circle cx="12" cy="9.5" r="6.4" fill="#d97706" fillOpacity="0.85" />
          <path
            d="M6 14.6 Q8.5 7 18.2 3.2 Q12.8 7.6 11.2 13.8 Z"
            fill="#fef3c7"
            stroke="#451a03"
            strokeWidth="0.6"
          />
        </svg>
      </span>
    );
  }

  if (flagCode === 'esperanto') {
    return (
      <span
        role="img"
        aria-label="Bandera de Esperanto"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#009900] shadow-[0_0_0_1px_rgba(6,20,61,0.22)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#009900" />
          <rect width="10" height="9" fill="#ffffff" />
          <polygon
            points="5,1.2 5.9,3.7 8.5,3.7 6.4,5.2 7.2,7.7 5,6.2 2.8,7.7 3.6,5.2 1.5,3.7 4.1,3.7"
            fill="#009900"
          />
        </svg>
      </span>
    );
  }

  if (flagCode === 'yoda') {
    return (
      <span
        role="img"
        aria-label="Emblema de Maestro Yoda"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#0b2619] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#0b2619" />
          {/* Classic wide pointed ears + round sage head */}
          <path d="M1.4 6.2 L8.2 7.2 L7.5 11.4 Z" fill="#4ade80" stroke="#166534" strokeWidth="0.4" />
          <path d="M22.6 6.2 L15.8 7.2 L16.5 11.4 Z" fill="#4ade80" stroke="#166534" strokeWidth="0.4" />
          <ellipse cx="12" cy="9.4" rx="5.2" ry="4.9" fill="#4ade80" stroke="#166534" strokeWidth="0.5" />
          <circle cx="10" cy="8.7" r="1.05" fill="#022c22" />
          <circle cx="14" cy="8.7" r="1.05" fill="#022c22" />
          <path d="M9.6 11.8 Q12 13 14.4 11.8" fill="none" stroke="#14532d" strokeWidth="0.9" strokeLinecap="round" />
          <rect x="2" y="15.8" width="20" height="1.2" rx="0.6" fill="#86efac" opacity="0.85" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'gungan') {
    return (
      <span
        role="img"
        aria-label="Emblema de Jar Jar Binks"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#1e1b4b] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#1e1b4b" />
          {/* Droopy Gungan ears */}
          <path d="M8 6.8 C4 8 3 13 4.8 16.2 C6.4 15.6 7.5 12 8.8 9.2 Z" fill="#c2410c" />
          <path d="M16 6.8 C20 8 21 13 19.2 16.2 C17.6 15.6 16.5 12 15.2 9.2 Z" fill="#c2410c" />
          {/* Face + raised eye stalks */}
          <ellipse cx="12" cy="10.4" rx="4.4" ry="5" fill="#ea580c" stroke="#7c2d12" strokeWidth="0.5" />
          <circle cx="9.6" cy="4.4" r="2" fill="#facc15" stroke="#7c2d12" strokeWidth="0.5" />
          <circle cx="14.4" cy="4.4" r="2" fill="#facc15" stroke="#7c2d12" strokeWidth="0.5" />
          <circle cx="9.6" cy="4.4" r="0.85" fill="#0f172a" />
          <circle cx="14.4" cy="4.4" r="0.85" fill="#0f172a" />
          <path d="M9.6 12 Q12 14 14.4 12" fill="none" stroke="#fef3c7" strokeWidth="1" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'roman') {
    return (
      <span
        role="img"
        aria-label="Emblema de Latín"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#7f1d1d] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#7f1d1d" />
          {/* Golden laurel wreath */}
          <path
            d="M8.5 13.8 C5 11.4 5 5.4 9 3.2"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M15.5 13.8 C19 11.4 19 5.4 15 3.2"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <text
            x="12"
            y="10.9"
            textAnchor="middle"
            fill="#fef3c7"
            fontSize="5.2"
            fontWeight="900"
            fontFamily="serif"
          >
            SPQR
          </text>
        </svg>
      </span>
    );
  }

  if (flagCode === 'ancient-greek') {
    return (
      <span
        role="img"
        aria-label="Emblema de Griego antiguo"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#0c4a6e] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#0c4a6e" />
          {/* Classical Parthenon temple */}
          <polygon points="4,6.4 12,2.2 20,6.4" fill="#fef3c7" />
          <rect x="4" y="6.8" width="16" height="1.1" fill="#f59e0b" />
          <rect x="5.5" y="8.2" width="1.9" height="5.6" fill="#f8fafc" />
          <rect x="9.3" y="8.2" width="1.9" height="5.6" fill="#f8fafc" />
          <rect x="13" y="8.2" width="1.9" height="5.6" fill="#f8fafc" />
          <rect x="16.7" y="8.2" width="1.9" height="5.6" fill="#f8fafc" />
          <rect x="3.5" y="14" width="17" height="1.7" fill="#fde68a" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'egyptian') {
    return (
      <span
        role="img"
        aria-label="Emblema de Jeroglíficos egipcios"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#1e1b18] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#1e1b18" />
          {/* Golden desert horizon & Eye of Horus / pyramid */}
          <polygon points="12,2.4 20.4,15 3.6,15" fill="#d97706" stroke="#fde68a" strokeWidth="0.7" />
          <path d="M7.5 10.6 Q12 7.4 16.5 10.6 Q12 13 7.5 10.6 Z" fill="#fef3c7" stroke="#0c4a6e" strokeWidth="0.6" />
          <circle cx="12" cy="10.4" r="1.35" fill="#0ea5e9" />
          <circle cx="12" cy="10.4" r="0.6" fill="#0f172a" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'maya') {
    return (
      <span
        role="img"
        aria-label="Emblema de Jeroglíficos mayas"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#064e3b] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#064e3b" />
          {/* Jade stepped Mayan pyramid */}
          <rect x="3" y="13.2" width="18" height="2.6" fill="#10b981" />
          <rect x="5.2" y="10.3" width="13.6" height="2.6" fill="#34d399" />
          <rect x="7.6" y="7.4" width="8.8" height="2.6" fill="#10b981" />
          <rect x="9.8" y="3.8" width="4.4" height="3.3" fill="#fde047" />
          <rect x="11.1" y="5.1" width="1.8" height="2" fill="#064e3b" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'sanskrit') {
    return (
      <span
        role="img"
        aria-label="Bandera de Sánscrito"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#ea580c] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#c2410c" />
          <rect x="0" y="0" width="24" height="18" fill="url(#saGrad)" />
          <defs>
            <linearGradient id="saGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#9a3412" />
            </linearGradient>
          </defs>
          {/* Golden lotus + Om symbol */}
          <circle cx="12" cy="9" r="6.8" fill="none" stroke="#fef3c7" strokeWidth="0.7" opacity="0.75" />
          <text
            x="12"
            y="12.3"
            textAnchor="middle"
            fill="#fef3c7"
            fontSize="10.2"
            fontWeight="700"
            fontFamily="serif"
          >
            ॐ
          </text>
        </svg>
      </span>
    );
  }

  if (flagCode === 'oldnorse') {
    return (
      <span
        role="img"
        aria-label="Bandera de Nórdico antiguo"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#1e293b] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#1e293b" />
          {/* Nordic cross stripe + Valknut / rune emblem */}
          <rect x="0" y="7.4" width="24" height="3.2" fill="#991b1b" />
          <rect x="7" y="0" width="3.2" height="18" fill="#991b1b" />
          {/* White runic Algiz-inspired protective rune */}
          <circle cx="12" cy="9" r="5.5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="0.9" />
          <line x1="12" y1="4.8" x2="12" y2="13.2" stroke="#f8fafc" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M8.8 7.6 L12 9.4 L15.2 7.6" fill="none" stroke="#f8fafc" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'lojban') {
    return (
      <span
        role="img"
        aria-label="Bandera de Lojban"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#f8fafc] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#f8fafc" />
          {/* Official-inspired Lojban overlapping Venn rings + cross arrows */}
          <line x1="2" y1="9" x2="22" y2="9" stroke="#dc2626" strokeWidth="1.2" />
          <line x1="12" y1="1.5" x2="12" y2="16.5" stroke="#dc2626" strokeWidth="1.2" />
          <circle cx="9.2" cy="9" r="4.6" fill="none" stroke="#1d4ed8" strokeWidth="1.35" />
          <circle cx="14.8" cy="9" r="4.6" fill="none" stroke="#1d4ed8" strokeWidth="1.35" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'huttese') {
    return (
      <span
        role="img"
        aria-label="Bandera de Huttese"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#3f2e1d] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#7c2d12" />
          {/* Tatooine twin suns over desert dunes */}
          <circle cx="8" cy="6.2" r="2.6" fill="#fef08a" />
          <circle cx="15.4" cy="5" r="1.9" fill="#fb923c" />
          <path d="M0 12.2 Q7 9.6 14 12.6 Q19 10.6 24 12.2 V18 H0 Z" fill="#d97706" />
          {/* Iconic Huttese syndicate emblem bar */}
          <circle cx="12" cy="14.2" r="2.2" fill="#451a03" stroke="#fde68a" strokeWidth="0.6" />
          <circle cx="12" cy="14.2" r="0.8" fill="#fde047" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'blackspeech') {
    return (
      <span
        role="img"
        aria-label="Bandera de Lengua Negra"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#09090b] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#09090b" />
          {/* Eye of Sauron & One Ring glow */}
          <circle cx="12" cy="9" r="7" fill="#7f1d1d" fillOpacity="0.45" />
          <path d="M3 9 Q12 2.4 21 9 Q12 15.6 3 9 Z" fill="#ef4444" stroke="#f59e0b" strokeWidth="0.85" />
          <path d="M5.5 9 Q12 4.6 18.5 9 Q12 13.4 5.5 9 Z" fill="#facc15" />
          <ellipse cx="12" cy="9" rx="1.15" ry="3.8" fill="#09090b" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'khuzdul') {
    return (
      <span
        role="img"
        aria-label="Bandera de Khuzdul"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#1e293b] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#1e293b" />
          {/* Dwarvish anvil + crown of Durin & mountain peak */}
          <polygon points="12,2 16,6 8,6" fill="#f59e0b" />
          <path d="M6.5 8 H17.5 V10 H14.5 L15.8 14.5 H8.2 L9.5 10 H6.5 Z" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.5" />
          <circle cx="12" cy="4.4" r="0.8" fill="#fef3c7" />
          <line x1="4" y1="15.8" x2="20" y2="15.8" stroke="#f59e0b" strokeWidth="1.2" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'dovahzul') {
    return (
      <span
        role="img"
        aria-label="Bandera de Dovahzul"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#0f172a] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#0f172a" />
          {/* Skyrim Imperial/Dragon diamond silhouette */}
          <path
            d="M12 1.8 L17.6 9 L12 16.2 L6.4 9 Z"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M12 4.4 L14.5 9 L12 13.6 L9.5 9 Z" fill="#38bdf8" />
          <path d="M5.5 5.2 L8.2 7.8 M18.5 5.2 L15.8 7.8" stroke="#cbd5e1" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'draconic') {
    return (
      <span
        role="img"
        aria-label="Bandera de Dracónico"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#3b0764] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#3b0764" />
          {/* Iconic D20 die polygon with arcane gold trim */}
          <polygon
            points="12,1.5 19,5.5 19,12.5 12,16.5 5,12.5 5,5.5"
            fill="#b91c1c"
            stroke="#fbbf24"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <polygon points="12,4.5 16.2,11.6 7.8,11.6" fill="none" stroke="#fef3c7" strokeWidth="0.7" />
          <text
            x="12"
            y="10.7"
            textAnchor="middle"
            fill="#fef3c7"
            fontSize="4.6"
            fontWeight="900"
            fontFamily="sans-serif"
          >
            20
          </text>
        </svg>
      </span>
    );
  }

  if (flagCode === 'gallifreyan') {
    return (
      <span
        role="img"
        aria-label="Bandera de Galifreyano"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#003b6f] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#003b6f" />
          {/* Circular Gallifreyan concentric rings & orbital nodes */}
          <circle cx="12" cy="9" r="7" fill="none" stroke="#f8fafc" strokeWidth="1.1" />
          <circle cx="12" cy="9" r="4.4" fill="none" stroke="#7dd3fc" strokeWidth="0.9" />
          <circle cx="12" cy="4.6" r="1.4" fill="#003b6f" stroke="#f8fafc" strokeWidth="0.9" />
          <circle cx="16" cy="11.2" r="1.2" fill="#facc15" />
          <circle cx="8" cy="11" r="0.9" fill="#f8fafc" />
          <circle cx="12" cy="9" r="1.6" fill="none" stroke="#fef08a" strokeWidth="0.8" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'nadsat') {
    return (
      <span
        role="img"
        aria-label="Bandera de Nadsat"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#f97316] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#ea580c" />
          {/* Iconic bowler hat + single lashed eye */}
          <path d="M5 10 C5 4.2 19 4.2 19 10 Z" fill="#0f172a" />
          <rect x="2.8" y="9.6" width="18.4" height="2" rx="1" fill="#0f172a" />
          <circle cx="12" cy="14" r="2.6" fill="#fef3c7" stroke="#0f172a" strokeWidth="0.7" />
          <circle cx="12" cy="14" r="1.1" fill="#0f172a" />
          <line x1="12" y1="11.4" x2="12" y2="12.5" stroke="#0f172a" strokeWidth="0.7" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'simlish') {
    return (
      <span
        role="img"
        aria-label="Bandera de Simlish"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#0f172a] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#0c4a6e" />
          {/* Iconic bright green Sims Plumbob crystal */}
          <polygon points="12,1.4 17,9 12,16.6 7,9" fill="#22c55e" stroke="#f0fdf4" strokeWidth="0.6" />
          <polygon points="12,1.4 17,9 12,9" fill="#4ade80" />
          <polygon points="12,1.4 7,9 12,9" fill="#86efac" />
          <polygon points="12,16.6 7,9 12,9" fill="#16a34a" />
          <polygon points="12,16.6 17,9 12,9" fill="#15803d" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'ido') {
    return (
      <span
        role="img"
        aria-label="Bandera de Ido"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#2563eb] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#2563eb" />
          {/* Official Ido white six-pointed star on light blue */}
          <polygon points="12,2 14,7.2 19,9 14,10.8 12,16 10,10.8 5,9 10,7.2" fill="#f8fafc" opacity="0.25" />
          <polygon points="12,2.2 16.8,12.2 7.2,12.2" fill="#f8fafc" />
          <polygon points="12,15.8 16.8,5.8 7.2,5.8" fill="#f8fafc" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'interlingua') {
    return (
      <span
        role="img"
        aria-label="Bandera de Interlingua"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#1d4ed8] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          {/* Official Interlingua red/blue horizontal bicolor + white 4-pointed compass star */}
          <rect x="0" y="0" width="24" height="9" fill="#1d4ed8" />
          <rect x="0" y="9" width="24" height="9" fill="#dc2626" />
          <polygon points="12,1.8 13.7,7.3 19.2,9 13.7,10.7 12,16.2 10.3,10.7 4.8,9 10.3,7.3" fill="#ffffff" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'tokipona') {
    return (
      <span
        role="img"
        aria-label="Bandera de Toki Pona"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#1e3a8a] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#1e3a8a" />
          {/* Official-inspired Toki Pona yellow sun rays + smiling arc */}
          <circle cx="12" cy="9" r="5.2" fill="#facc15" />
          <line x1="12" y1="1.2" x2="12" y2="3.2" stroke="#facc15" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="5.2" y1="3.8" x2="6.8" y2="5.4" stroke="#facc15" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="18.8" y1="3.8" x2="17.2" y2="5.4" stroke="#facc15" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M9 9.4 Q12 12.2 15 9.4" fill="none" stroke="#1e3a8a" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'volapuk') {
    return (
      <span
        role="img"
        aria-label="Bandera de Volapük"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#0f172a] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#0f172a" />
          {/* Classic Volapük blue globe with golden meridian & star */}
          <circle cx="12" cy="9" r="6.4" fill="#1d4ed8" stroke="#f59e0b" strokeWidth="1.1" />
          <ellipse cx="12" cy="9" rx="3" ry="6.2" fill="none" stroke="#fef3c7" strokeWidth="0.7" />
          <line x1="5.8" y1="9" x2="18.2" y2="9" stroke="#fef3c7" strokeWidth="0.7" />
          <circle cx="12" cy="9" r="1.2" fill="#facc15" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'novial') {
    return (
      <span
        role="img"
        aria-label="Bandera de Novial"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#0f766e] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#0f766e" />
          <rect x="0" y="7" width="24" height="4" fill="#f8fafc" />
          <rect x="10" y="0" width="4" height="18" fill="#f8fafc" />
          <circle cx="12" cy="9" r="3.6" fill="#0284c7" stroke="#fef08a" strokeWidth="0.9" />
          <circle cx="12" cy="9" r="1.3" fill="#fef08a" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'elefen') {
    return (
      <span
        role="img"
        aria-label="Bandera de Lingua Franca Nova"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#1e3a8a] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          {/* Official Elefen rainbow sunrise arch over blue sea */}
          <rect width="24" height="18" fill="#1d4ed8" />
          <path d="M2 16 A10 10 0 0 1 22 16" fill="none" stroke="#ef4444" strokeWidth="2.1" />
          <path d="M4.2 16 A7.8 7.8 0 0 1 19.8 16" fill="none" stroke="#f97316" strokeWidth="1.9" />
          <path d="M6.3 16 A5.7 5.7 0 0 1 17.7 16" fill="none" stroke="#facc15" strokeWidth="1.8" />
          <path d="M8.3 16 A3.7 3.7 0 0 1 15.7 16" fill="none" stroke="#22c55e" strokeWidth="1.8" />
          <circle cx="12" cy="15.8" r="2.2" fill="#f8fafc" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'quenya') {
    return (
      <span
        role="img"
        aria-label="Bandera de Quenya"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#1e1b4b] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#1e1b4b" />
          {/* Silver-white star of Eärendil & royal crown of Valinor */}
          <circle cx="12" cy="9" r="6.8" fill="none" stroke="#cbd5e1" strokeWidth="0.7" opacity="0.75" />
          <polygon
            points="12,1.8 13.5,7 18.8,7 14.5,10 16,15.4 12,12.2 8,15.4 9.5,10 5.2,7 10.5,7"
            fill="#f8fafc"
          />
          <circle cx="12" cy="9" r="1.4" fill="#38bdf8" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'brithenig') {
    return (
      <span
        role="img"
        aria-label="Bandera de Brithenig"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#166534] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}
      >
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          {/* Welsh white/green field with Roman crimson-gold crest */}
          <rect x="0" y="0" width="24" height="9" fill="#f8fafc" />
          <rect x="0" y="9" width="24" height="9" fill="#166534" />
          <polygon points="12,2.4 18,9 12,15.6 6,9" fill="#b91c1c" stroke="#f59e0b" strokeWidth="1" />
          <circle cx="12" cy="9" r="1.8" fill="#facc15" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'akkadian') {
    return (
      <span role="img" aria-label="Bandera de Acadio" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#78350f] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#1e3a8a" />
          <rect x="1.5" y="1.5" width="21" height="15" fill="none" stroke="#f59e0b" strokeWidth="1.2" />
          <path d="M5 13 V9 H8 V6 H16 V9 H19 V13 Z" fill="#f59e0b" />
          <circle cx="12" cy="4.2" r="1.4" fill="#fef08a" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'sumerian') {
    return (
      <span role="img" aria-label="Bandera de Sumérico" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#92400e] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#b45309" />
          {/* Cuneiform wedge strokes */}
          <polygon points="4,4 11,5.2 4,6.4" fill="#fef3c7" />
          <polygon points="4,8 14,9 4,10" fill="#fef3c7" />
          <polygon points="4,12 10,13 4,14" fill="#fef3c7" />
          <polygon points="17,3.5 19,9 15,9" fill="#fde047" />
          <rect x="16.4" y="8.5" width="1.2" height="6" fill="#fde047" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'gothic') {
    return (
      <span role="img" aria-label="Bandera de Gótico" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#1f2937] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#18181b" />
          <path d="M12 2.5 L16 8 L12 15.5 L8 8 Z" fill="#991b1b" stroke="#e5e7eb" strokeWidth="1" />
          <circle cx="12" cy="8.5" r="1.5" fill="#fbbf24" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'oldenglish') {
    return (
      <span role="img" aria-label="Bandera de Inglés antiguo" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#7f1d1d] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#f8fafc" />
          <rect x="0" y="7" width="24" height="4" fill="#b91c1c" />
          <rect x="10" y="0" width="4" height="18" fill="#b91c1c" />
          <text x="12" y="10.8" textAnchor="middle" fill="#fef3c7" fontSize="5" fontWeight="900" fontFamily="serif">Æ</text>
        </svg>
      </span>
    );
  }

  if (flagCode === 'oldfrench') {
    return (
      <span role="img" aria-label="Bandera de Francés antiguo" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#1e3a8a] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#1e3a8a" />
          {/* Three golden fleurs-de-lis dots/petals */}
          <circle cx="8" cy="6" r="2" fill="#facc15" />
          <circle cx="16" cy="6" r="2" fill="#facc15" />
          <circle cx="12" cy="12" r="2.2" fill="#facc15" />
          <path d="M12 7.5 L12 15 M9.5 11.5 Q12 9.5 14.5 11.5" stroke="#fef08a" strokeWidth="1" fill="none" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'oldspanish') {
    return (
      <span role="img" aria-label="Bandera de Castellano medieval" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#991b1b] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#991b1b" />
          {/* Golden medieval castle silhouette */}
          <rect x="7" y="7" width="10" height="8" fill="#fbbf24" />
          <rect x="7" y="4" width="2.2" height="3.2" fill="#fbbf24" />
          <rect x="10.9" y="3.5" width="2.2" height="3.7" fill="#fbbf24" />
          <rect x="14.8" y="4" width="2.2" height="3.2" fill="#fbbf24" />
          <rect x="10.8" y="11" width="2.4" height="4" fill="#1e3a8a" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'aramaic') {
    return (
      <span role="img" aria-label="Bandera de Arameo" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#1e40af] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#fef3c7" />
          <rect x="0" y="2" width="24" height="2" fill="#1d4ed8" />
          <rect x="0" y="14" width="24" height="2" fill="#1d4ed8" />
          <text x="12" y="12" textAnchor="middle" fill="#1e3a8a" fontSize="9.5" fontWeight="700" fontFamily="serif">א</text>
        </svg>
      </span>
    );
  }

  if (flagCode === 'gaulish') {
    return (
      <span role="img" aria-label="Bandera de Galo" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#065f46] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#065f46" />
          {/* Celtic golden triskelion rings */}
          <circle cx="12" cy="9" r="5.8" fill="none" stroke="#facc15" strokeWidth="1" />
          <circle cx="12" cy="6.4" r="1.8" fill="none" stroke="#fef08a" strokeWidth="1" />
          <circle cx="9.7" cy="10.4" r="1.8" fill="none" stroke="#fef08a" strokeWidth="1" />
          <circle cx="14.3" cy="10.4" r="1.8" fill="none" stroke="#fef08a" strokeWidth="1" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'aurebesh') {
    return (
      <span role="img" aria-label="Bandera de Aurebesh" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#020617] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#020617" />
          <path d="M5 4 H13 L18 9 L13 14 H5 M5 9 H14" fill="none" stroke="#facc15" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'ithkuil') {
    return (
      <span role="img" aria-label="Bandera de Ithkuil" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#312e81] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#312e81" />
          <polygon points="12,2 20,9 12,16 4,9" fill="none" stroke="#38bdf8" strokeWidth="1.2" />
          <polygon points="12,5 16,9 12,13 8,9" fill="#f43f5e" />
          <circle cx="12" cy="9" r="1.2" fill="#f8fafc" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'solresol') {
    return (
      <span role="img" aria-label="Bandera de Solresol" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#0f172a] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          {/* Seven rainbow musical note stripes (Do-Re-Mi-Fa-Sol-La-Si) */}
          <rect x="0" y="0" width="24" height="2.6" fill="#ef4444" />
          <rect x="0" y="2.6" width="24" height="2.6" fill="#f97316" />
          <rect x="0" y="5.2" width="24" height="2.6" fill="#facc15" />
          <rect x="0" y="7.8" width="24" height="2.6" fill="#22c55e" />
          <rect x="0" y="10.4" width="24" height="2.6" fill="#06b6d4" />
          <rect x="0" y="13" width="24" height="2.5" fill="#3b82f6" />
          <rect x="0" y="15.5" width="24" height="2.5" fill="#9333ea" />
          <text x="12" y="12.5" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="900">♪</text>
        </svg>
      </span>
    );
  }

  if (flagCode === 'trigedasleng') {
    return (
      <span role="img" aria-label="Bandera de Trigedasleng" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#14532d] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#14532d" />
          <circle cx="12" cy="9" r="5.5" fill="none" stroke="#f8fafc" strokeWidth="1.2" />
          <path d="M12 2.5 L14.5 14 L9.5 14 Z" fill="#f97316" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'lapine') {
    return (
      <span role="img" aria-label="Bandera de Lapine" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#15803d] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#15803d" />
          {/* Golden sun Frith + rabbit silhouette ears */}
          <circle cx="12" cy="11.2" r="4.2" fill="#facc15" />
          <ellipse cx="10" cy="5.5" rx="1.2" ry="3.4" fill="#fef3c7" transform="rotate(-12 10 5.5)" />
          <ellipse cx="14" cy="5.5" rx="1.2" ry="3.4" fill="#fef3c7" transform="rotate(12 14 5.5)" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'enochian') {
    return (
      <span role="img" aria-label="Bandera de Enochiano" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#450a0a] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#450a0a" />
          {/* Esoteric heptagram/circle sigil */}
          <circle cx="12" cy="9" r="6.8" fill="none" stroke="#fbbf24" strokeWidth="1" />
          <polygon points="12,3 17.2,12 6.8,12" fill="none" stroke="#fef3c7" strokeWidth="0.9" />
          <polygon points="12,15 17.2,6 6.8,6" fill="none" stroke="#fbbf24" strokeWidth="0.9" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'silbo') {
    return (
      <span role="img" aria-label="Bandera de Silbo Gomero" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#0284c7] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#0284c7" />
          {/* Sound whistle waves over green mountain */}
          <path d="M0 14 Q7 9 13 13 Q18 10 24 13 V18 H0 Z" fill="#16a34a" />
          <path d="M7 7 Q12 2.5 17 7" fill="none" stroke="#fef08a" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M9.5 9 Q12 6.2 14.5 9" fill="none" stroke="#f8fafc" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'minionese') {
    return (
      <span role="img" aria-label="Bandera de Minionés" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#facc15] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#facc15" />
          {/* Iconic goggle strap & overalls */}
          <rect x="0" y="6.8" width="24" height="2.4" fill="#18181b" />
          <circle cx="12" cy="8" r="4.2" fill="#94a3b8" stroke="#18181b" strokeWidth="0.6" />
          <circle cx="12" cy="8" r="2.9" fill="#ffffff" />
          <circle cx="12" cy="8" r="1.3" fill="#78350f" />
          <rect x="0" y="14" width="24" height="4" fill="#1d4ed8" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'runic') {
    return (
      <span role="img" aria-label="Bandera de Rúnico" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#1c1917] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#1c1917" />
          <rect x="1.5" y="1.5" width="21" height="15" fill="none" stroke="#a8a29e" strokeWidth="0.8" />
          <text x="12" y="13" textAnchor="middle" fill="#38bdf8" fontSize="11.5" fontWeight="700">ᚠ</text>
        </svg>
      </span>
    );
  }

  if (flagCode === 'tengwar') {
    return (
      <span role="img" aria-label="Bandera de Tengwar" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#064e3b] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#064e3b" />
          <path d="M5 13 C7 4 12 4 12 10 C12 4 17 4 19 13" fill="none" stroke="#fef3c7" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="9" cy="4.2" r="0.9" fill="#facc15" />
          <circle cx="12" cy="3.2" r="0.9" fill="#facc15" />
          <circle cx="15" cy="4.2" r="0.9" fill="#facc15" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'cirth') {
    return (
      <span role="img" aria-label="Bandera de Cirth" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#334155] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#334155" />
          <path d="M12 2.5 V15.5 M12 5 L17 9 L12 13 M12 5 L7 9" fill="none" stroke="#fde047" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'sga') {
    return (
      <span role="img" aria-label="Bandera de Alfabeto galáctico" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#4c1d95] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#4c1d95" />
          <rect x="3" y="3" width="18" height="12" fill="none" stroke="#a78bfa" strokeWidth="0.9" />
          <text x="12" y="12.5" textAnchor="middle" fill="#67e8f9" fontSize="9.5" fontWeight="900">ᔑ</text>
        </svg>
      </span>
    );
  }

  if (flagCode === 'leet') {
    return (
      <span role="img" aria-label="Bandera de Leetspeak" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#052e16] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#052e16" />
          <text x="12" y="11.6" textAnchor="middle" fill="#4ade80" fontSize="7.4" fontWeight="900" fontFamily="monospace">1337</text>
        </svg>
      </span>
    );
  }

  if (flagCode === 'rot13') {
    return (
      <span role="img" aria-label="Bandera de ROT13" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#0f172a] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#0f172a" />
          <circle cx="12" cy="9" r="6.4" fill="none" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="16 6" />
          <text x="12" y="10.9" textAnchor="middle" fill="#fef3c7" fontSize="5.2" fontWeight="900" fontFamily="monospace">R13</text>
        </svg>
      </span>
    );
  }

  if (flagCode === 'morse') {
    return (
      <span role="img" aria-label="Bandera de Código Morse" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#1e293b] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#1e293b" />
          {/* SOS Morse pattern dots and dashes */}
          <circle cx="5" cy="9" r="1.4" fill="#facc15" />
          <rect x="8.2" y="7.7" width="4.4" height="2.6" rx="1" fill="#f8fafc" />
          <circle cx="15.2" cy="9" r="1.4" fill="#facc15" />
          <circle cx="19" cy="9" r="1.4" fill="#facc15" />
        </svg>
      </span>
    );
  }

  if (flagCode === 'binary') {
    return (
      <span role="img" aria-label="Bandera de Binario" className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#020617] shadow-[0_0_0_1px_rgba(6,20,61,0.28)] ${sizeClass}`}>
        <svg viewBox="0 0 24 18" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="18" fill="#020617" />
          <text x="12" y="8" textAnchor="middle" fill="#22c55e" fontSize="5.8" fontWeight="900" fontFamily="monospace">0101</text>
          <text x="12" y="14.5" textAnchor="middle" fill="#4ade80" fontSize="5.8" fontWeight="900" fontFamily="monospace">1010</text>
        </svg>
      </span>
    );
  }

  if (!flagCode) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-[2px] border border-[#cbd5e1] bg-[#eef2f6] text-[#475569] ${sizeClass}`}
      >
        <Globe className="h-3 w-3" />
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label={`Bandera de ${label}`}
      className={`fi fi-${flagCode} shrink-0 overflow-hidden rounded-[2px] shadow-[0_0_0_1px_rgba(6,20,61,0.14)] ${sizeClass}`}
      style={{ backgroundSize: 'cover', backgroundPosition: 'center' }}
    />
  );
}

interface LanguageSwitcherProps {
  /** Optional custom top offset classes for the dropdown panel when mounted inside a stacked header. */
  panelTopClassName?: string;
  /** Optional exact pixel top offset measured from stacked headers. */
  panelTopPx?: number;
}

export function LanguageSwitcher({
  panelTopClassName = 'top-14 sm:top-[60px]',
  panelTopPx,
}: LanguageSwitcherProps = {}) {
  const [open, setOpen] = useState(false);
  const [rareExpanded, setRareExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedCode, setSelectedCode] = useState<string>(() =>
    getSavedPreferredLanguage()
  );
  const [languages, setLanguages] = useState<LanguageItem[]>(() =>
    getDefaultLanguageList()
  );
  const [engineState, setEngineState] = useState<'loading' | 'ready' | 'error'>(
    'loading'
  );
  const [retryToken, setRetryToken] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Load Google Translate hidden widget and discover all available world languages
  useEffect(() => {
    setEngineState('loading');
    const cleanup = loadGoogleTranslateElement(
      (domOptions) => {
        const merged = mergeWithGoogleOptions(domOptions);
        setLanguages(merged);
        setEngineState('ready');
      },
      () => {
        setEngineState('error');
      }
    );
    return cleanup;
  }, [retryToken]);

  // Apply built-in constructed/ancient language dictionary immediately when restored from saved preference
  useEffect(() => {
    const normalized = normalizeLanguageCode(selectedCode);
    const extraCode = resolveExtraConlangCode(normalized);
    if (normalized === 'tlh') {
      restoreConlangDomTranslation();
      applyKlingonDomTranslation();
    } else if (extraCode) {
      restoreKlingonDomTranslation();
      applyConlangDomTranslation(extraCode);
    }
  }, [selectedCode]);

  // Keep switcher flag synced when a language is applied/undone from Easter-egg popups
  useEffect(() => {
    const onExternalChange = (event: Event) => {
      const custom = event as CustomEvent<{ code?: string; result?: string }>;
      if (!custom.detail?.code) return;
      const nextCode = normalizeLanguageCode(custom.detail.code);
      setSelectedCode(nextCode);
      const feedbackMsg = custom.detail.result
        ? LOCAL_FEEDBACK_MESSAGES[custom.detail.result]
        : undefined;
      if (feedbackMsg) {
        setFeedback(feedbackMsg);
        window.setTimeout(() => setFeedback(null), 5000);
      } else if (nextCode === 'es') {
        setFeedback('Idioma restaurado al español.');
        window.setTimeout(() => setFeedback(null), 3000);
      }
    };
    window.addEventListener(LANGUAGE_CHANGE_EVENT, onExternalChange);
    return () => window.removeEventListener(LANGUAGE_CHANGE_EVENT, onExternalChange);
  }, []);

  // Close on outside click or Escape key
  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    const focusTimer = window.setTimeout(() => {
      searchRef.current?.focus();
    }, 30);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  const activeItem = useMemo(() => {
    const normalized = normalizeLanguageCode(selectedCode);
    return (
      languages.find((l) => normalizeLanguageCode(l.code) === normalized) ||
      getLanguageMeta(normalized)
    );
  }, [languages, selectedCode]);

  const filteredLanguages = useMemo(
    () => filterLanguages(languages, query),
    [languages, query]
  );

  // Separate curated rare/fictional/ancient languages into their own dropdown
  const rareLanguages = useMemo(() => {
    const byCode = new Map(
      filteredLanguages.map((item) => [normalizeLanguageCode(item.code), item])
    );
    const ordered: LanguageItem[] = [];
    for (const code of RARE_LANGUAGE_CODES) {
      const found = byCode.get(normalizeLanguageCode(code));
      if (found) ordered.push(found);
    }
    return ordered;
  }, [filteredLanguages]);

  const standardLanguages = useMemo(
    () =>
      filteredLanguages.filter(
        (item) => !RARE_CODE_SET.has(normalizeLanguageCode(item.code))
      ),
    [filteredLanguages]
  );

  const isActiveRare = RARE_CODE_SET.has(normalizeLanguageCode(selectedCode));
  const showRareContent =
    rareLanguages.length > 0 && (rareExpanded || query.trim().length > 0);

  const handleSelectLanguage = (item: LanguageItem) => {
    const normalized = normalizeLanguageCode(item.code);
    const extraCode = resolveExtraConlangCode(normalized);
    setSelectedCode(normalized);
    setFeedback(null);

    // Always restore any active local dictionary first so languages never stack
    restoreKlingonDomTranslation();
    restoreConlangDomTranslation();

    if (normalized === 'tlh' || extraCode) {
      const result = applyGoogleTranslateLanguage(item.code);
      setOpen(false);
      setQuery('');
      if (result === 'klingon-local') {
        applyKlingonDomTranslation();
      } else if (extraCode && result !== 'reloading' && result !== 'applied') {
        applyConlangDomTranslation(extraCode);
      }
      const message = LOCAL_FEEDBACK_MESSAGES[result];
      if (message) {
        setFeedback(message);
        window.setTimeout(() => setFeedback(null), 5000);
      }
      return;
    }

    const result = applyGoogleTranslateLanguage(item.code);
    setOpen(false);
    setQuery('');

    if (result === 'queued') {
      setFeedback('Aplicando traducción en cuanto cargue Google...');
      window.setTimeout(() => setFeedback(null), 3000);
    }
  };

  const isTranslated = normalizeLanguageCode(selectedCode) !== 'es';

  return (
    <div
      ref={wrapperRef}
      translate="no"
      className="notranslate relative shrink-0"
    >
      <button
        type="button"
        data-testid="language-switcher-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        title={`Cambiar idioma (actual: ${activeItem.label})`}
        aria-label={`Cambiar idioma de la web (actual: ${activeItem.label})`}
        onClick={() => {
          setOpen((prev) => {
            const next = !prev;
            if (next && isActiveRare) {
              setRareExpanded(true);
            }
            return next;
          });
        }}
        className={`inline-flex h-9 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2342] ${
          isTranslated
            ? 'border-[#7dd3fc] bg-[#e0f2fe] text-[#0c4a6e] hover:bg-[#bae6fd]'
            : 'border-[#d6dee8] bg-white text-[#0f2342] hover:border-[#ff4d36]'
        }`}
      >
        <FlagBadge flagCode={activeItem.flagCode} label={activeItem.label} size="md" />
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#475569] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {feedback && !open && (
        <div
          role="status"
          data-testid="language-feedback-toast"
          className="fixed top-14 right-3 left-3 z-[60] rounded-lg border border-[#7dd3fc] bg-[#06143d] px-3 py-2 text-[11.5px] font-semibold text-white shadow-xl sm:top-auto sm:right-auto sm:bottom-4 sm:left-4 sm:max-w-sm"
        >
          {feedback}
        </div>
      )}

      {open && (
        <>
          {/* Mobile dimmed backdrop */}
          <div
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-[#06143d]/45 sm:hidden"
            onClick={() => setOpen(false)}
          />

          <div
            role="dialog"
            aria-label="Seleccionar idioma de la web"
            data-testid="language-switcher-panel"
            className={`fixed inset-x-3 z-50 flex max-h-[82vh] flex-col overflow-hidden rounded-xl bg-white text-[#0f2342] shadow-[0_18px_48px_rgba(6,20,61,0.28)] ring-1 ring-[#cbd5e1]/80 sm:inset-x-auto sm:left-1/2 sm:w-[min(98vw,1412px)] sm:-translate-x-1/2 ${
              panelTopPx === undefined
                ? `sm:max-h-[calc(100vh-140px)] ${panelTopClassName}`
                : ''
            }`}
            style={
              panelTopPx !== undefined
                ? {
                    top: panelTopPx,
                    maxHeight: `calc(100vh - ${panelTopPx + 14}px)`,
                  }
                : undefined
            }
          >
            {/* Single compact navy header with inline search */}
            <div className="flex flex-wrap items-center gap-2 bg-[#06143d] px-3 py-2 text-white sm:flex-nowrap">
              <div className="flex shrink-0 items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 shrink-0 text-[#38bdf8]" aria-hidden="true" />
                <span className="text-xs font-extrabold whitespace-nowrap">
                  Seleccionar idioma
                </span>
                <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-bold text-[#e2e8f0] tabular-nums whitespace-nowrap">
                  {query.trim()
                    ? `${filteredLanguages.length} / ${languages.length}`
                    : `${languages.length} idiomas`}
                </span>
              </div>

              <div className="relative order-3 w-full sm:order-none sm:mx-2 sm:flex-1 sm:max-w-md">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]"
                  aria-hidden="true"
                />
                <input
                  ref={searchRef}
                  type="text"
                  role="searchbox"
                  data-testid="language-search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar idioma (inglés, acadio, rúnico, morse, leet, minionés, aurebesh, solresol...)"
                  className="h-7 w-full rounded-md bg-white pl-8 pr-7 text-[11.5px] font-semibold text-[#06143d] placeholder:font-normal placeholder:text-[#64748b] focus:outline-2 focus:outline-[#38bdf8]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#64748b] hover:text-[#06143d]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <div className="ml-auto flex shrink-0 items-center gap-1.5">
                {isTranslated && (
                  <button
                    type="button"
                    onClick={() => handleSelectLanguage(getLanguageMeta('es'))}
                    className="inline-flex h-7 items-center gap-1 rounded-md bg-white/15 px-2 text-[11px] font-bold text-white transition-colors hover:bg-white/25 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span className="hidden sm:inline">Español (original)</span>
                    <span className="sm:hidden">Español</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Cerrar selector de idiomas"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#cbd5e1] transition-colors hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {engineState === 'error' && (
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#fffbeb] px-3 py-1.5 text-[11px] font-semibold text-[#92400e]">
                <span>
                  No se pudo cargar Google Translate en este momento (puede haber un bloqueador o corte de red).
                </span>
                <button
                  type="button"
                  onClick={() => setRetryToken((t) => t + 1)}
                  className="inline-flex h-6 items-center gap-1 rounded bg-[#d97706] px-2 text-[10px] font-bold text-white hover:bg-[#b45309]"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  <span>Reintentar</span>
                </button>
              </div>
            )}

            {engineState === 'loading' && (
              <div className="bg-[#f8fafc] px-3 py-1 text-[10.5px] font-medium text-[#64748b]">
                Sincronizando todos los idiomas de Google Translate...
              </div>
            )}

            {/* Collapsible "Idiomas raros" dropdown */}
            {rareLanguages.length > 0 && (
              <div className="border-b border-[#e2e8f0] bg-[#f8fafc]">
                <button
                  type="button"
                  data-testid="rare-languages-toggle"
                  aria-expanded={showRareContent}
                  onClick={() => setRareExpanded((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left transition-colors hover:bg-[#eef2f6]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#ff4d36]" aria-hidden="true" />
                    <span className="text-[11.5px] font-extrabold text-[#06143d] whitespace-nowrap">
                      Idiomas raros
                    </span>
                    <span className="rounded bg-[#06143d]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#06143d] tabular-nums">
                      {rareLanguages.length}
                    </span>
                    <span className="hidden truncate text-[10.5px] font-medium text-[#64748b] sm:inline">
                      Ficción, antiguos, construidos, escrituras y códigos (Rúnico, Morse, 1337, Acadio, Aurebesh…)
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {!showRareContent && (
                      <div className="hidden items-center gap-1 md:flex" aria-hidden="true">
                        {rareLanguages.slice(0, 8).map((item) => (
                          <FlagBadge
                            key={`preview-${item.code}`}
                            flagCode={item.flagCode}
                            label={item.label}
                            size="xs"
                          />
                        ))}
                      </div>
                    )}
                    <ChevronDown
                      className={`h-3.5 w-3.5 shrink-0 text-[#475569] transition-transform duration-150 ${
                        showRareContent ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>

                {showRareContent && (
                  <div
                    role="listbox"
                    aria-label="Idiomas raros, antiguos y de ficción"
                    data-testid="rare-languages-panel"
                    className="grid max-h-[42vh] grid-cols-2 gap-1 overflow-y-auto border-t border-[#e2e8f0] bg-white px-2.5 py-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6"
                  >
                    {rareLanguages.map((item) => {
                      const active =
                        normalizeLanguageCode(item.code) ===
                        normalizeLanguageCode(selectedCode);
                      return (
                        <button
                          key={item.code}
                          role="option"
                          aria-selected={active}
                          type="button"
                          title={item.label}
                          data-lang-code={item.code}
                          onClick={() => handleSelectLanguage(item)}
                          className={`flex h-7 w-full items-center gap-1.5 rounded-md border px-2 text-left text-[11px] leading-none transition-colors ${
                            active
                              ? 'border-[#0073b7]/50 bg-[#e0f2fe] font-extrabold text-[#0c4a6e]'
                              : 'border-[#e2e8f0] bg-[#f8fafc] font-semibold text-[#0f2342] hover:border-[#ff4d36]/50 hover:bg-[#fff4f2] hover:text-[#991b1b]'
                          }`}
                        >
                          <FlagBadge
                            flagCode={item.flagCode}
                            label={item.label}
                            size="sm"
                          />
                          <span className="min-w-0 flex-1 truncate">{item.label}</span>
                          {active && (
                            <Check
                              className="h-3.5 w-3.5 shrink-0 text-[#0073b7]"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Full world languages compact grid */}
            <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1.5 lg:overflow-visible">
              {filteredLanguages.length === 0 ? (
                <div className="py-6 text-center text-xs font-semibold text-[#64748b]">
                  No se encontraron idiomas para «{query}».
                </div>
              ) : standardLanguages.length > 0 ? (
                <div
                  role="listbox"
                  aria-label="Lista de todos los idiomas con bandera"
                  className="grid grid-cols-2 gap-x-1 gap-y-0 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-10 xl:grid-cols-12"
                >
                  {standardLanguages.map((item) => {
                    const active =
                      normalizeLanguageCode(item.code) ===
                      normalizeLanguageCode(selectedCode);
                    return (
                      <button
                        key={item.code}
                        role="option"
                        aria-selected={active}
                        type="button"
                        title={item.label}
                        data-lang-code={item.code}
                        onClick={() => handleSelectLanguage(item)}
                        className={`flex h-[22px] w-full items-center gap-1 rounded px-1 text-left text-[10.5px] leading-none transition-colors ${
                          active
                            ? 'bg-[#e0f2fe] font-extrabold text-[#0c4a6e] ring-1 ring-[#0073b7]/40'
                            : 'font-medium text-[#0f2342] hover:bg-[#eff6ff] hover:text-[#005a91]'
                        }`}
                      >
                        <FlagBadge
                          flagCode={item.flagCode}
                          label={item.label}
                          size="xs"
                        />
                        <span className="min-w-0 flex-1 truncate">
                          {item.label}
                        </span>
                        {active && (
                          <Check
                            className="h-3 w-3 shrink-0 text-[#0073b7]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#f8fafc] px-3 py-1 text-[10px] font-medium text-[#64748b]">
              <span>
                Google Translate · {RARE_LANGUAGE_CODES.length} idiomas raros, antiguos, construidos y de ficción en su desplegable superior.
              </span>
              <span className="font-semibold text-[#475569]">
                Actual: {activeItem.label}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
