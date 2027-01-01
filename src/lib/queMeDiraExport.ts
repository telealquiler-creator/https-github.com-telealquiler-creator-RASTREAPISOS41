import JSZip from 'jszip';
import {
  ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS,
  CAPTOR_OBJECTION_OPTIONS,
  COMMERCIAL_OUTCOMES,
  CONTACT_CHANNELS,
  DIFFICULTY_META,
  NOTARIA_TERM_OPTIONS,
  QUE_ME_DIRA_RANKS,
  SURPRISE_EVENT_CARDS,
  type QueMeDiraQuestion,
  type QueMeDiraUserState,
  computePlayerRankAndStreak,
  computeWeeklyChallenge,
  getQueMeDiraCategoryMeta,
  getQuestionsForPropertyCategory,
  inferQuestionDifficulty,
  inferQuestionOppositeGroup,
  sanitizeGameOptions,
} from './queMeDira';

function xmlEsc(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function colLetter(colIdx1Based: number): string {
  let n = colIdx1Based;
  let out = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

type CellValue = string | number | { formula: string; value?: number | string };

interface SheetSpec {
  name: string;
  colWidths: number[];
  rows: Array<Array<{ v: CellValue; style?: number }>>;
  validations?: Array<{ sqref: string; listFormula: string }>;
  conditionalRedText?: Array<{ sqref: string; needle: string }>;
  conditionalSignedNumber?: Array<{ sqref: string }>;
}

function buildWorksheetXml(spec: SheetSpec): string {
  const colsXml = spec.colWidths
    .map(
      (w, idx) =>
        `<col min="${idx + 1}" max="${idx + 1}" width="${w}" customWidth="1"/>`
    )
    .join('');

  const rowsXml = spec.rows
    .map((cells, rIdx) => {
      const rNum = rIdx + 1;
      const cellsXml = cells
        .map((cell, cIdx) => {
          const ref = `${colLetter(cIdx + 1)}${rNum}`;
          const styleAttr = cell.style !== undefined ? ` s="${cell.style}"` : '';
          const val = cell.v;
          if (val !== null && typeof val === 'object' && 'formula' in val) {
            const cached =
              typeof val.value === 'number'
                ? `<v>${val.value}</v>`
                : val.value !== undefined
                ? `<v>${xmlEsc(val.value)}</v>`
                : '';
            return `<c r="${ref}"${styleAttr}><f>${xmlEsc(val.formula)}</f>${cached}</c>`;
          }
          if (typeof val === 'number' && Number.isFinite(val)) {
            return `<c r="${ref}"${styleAttr}><v>${val}</v></c>`;
          }
          return `<c r="${ref}" t="inlineStr"${styleAttr}><is><t xml:space="preserve">${xmlEsc(
            String(val ?? '')
          )}</t></is></c>`;
        })
        .join('');
      return `<row r="${rNum}">${cellsXml}</row>`;
    })
    .join('');

  const cfRedXml = (spec.conditionalRedText ?? [])
    .map(
      (cf, idx) =>
        `<conditionalFormatting sqref="${cf.sqref}"><cfRule type="containsText" dxfId="0" priority="${
          idx + 1
        }" operator="containsText" text="${xmlEsc(cf.needle)}"><formula>NOT(ISERROR(SEARCH("${xmlEsc(
          cf.needle
        )}",${cf.sqref.split(':')[0]})))</formula></cfRule></conditionalFormatting>`
    )
    .join('');

  const cfSignedXml = (spec.conditionalSignedNumber ?? [])
    .map(
      (cf, idx) =>
        `<conditionalFormatting sqref="${cf.sqref}"><cfRule type="cellIs" operator="greaterThan" dxfId="1" priority="${
          idx * 2 + 10
        }"><formula>0</formula></cfRule><cfRule type="cellIs" operator="lessThan" dxfId="0" priority="${
          idx * 2 + 11
        }"><formula>0</formula></cfRule></conditionalFormatting>`
    )
    .join('');

  const cfXml = cfRedXml + cfSignedXml;

  const dvXml =
    spec.validations && spec.validations.length > 0
      ? `<dataValidations count="${spec.validations.length}">${spec.validations
          .map(
            (dv) =>
              `<dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="1" sqref="${dv.sqref}"><formula1>${xmlEsc(
                dv.listFormula
              )}</formula1></dataValidation>`
          )
          .join('')}</dataValidations>`
      : '';

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml}</sheetData>
  ${cfXml}
  ${dvXml}
</worksheet>`;
}

function buildStylesXml(): string {
  // Style indices:
  // 0: default
  // 1: title navy white bold
  // 2: section header slate bold
  // 3: table header dark blue white bold
  // 4: input highlight soft amber
  // 5: bold bordered
  // 6: bordered regular wrap
  // 7: total green bold
  // 8: alert/warning soft rose bold
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="6">
    <font><sz val="10"/><name val="Calibri"/><color rgb="FF0F2342"/></font>
    <font><b/><sz val="13"/><name val="Calibri"/><color rgb="FFFFFFFF"/></font>
    <font><b/><sz val="10"/><name val="Calibri"/><color rgb="FFFFFFFF"/></font>
    <font><b/><sz val="10"/><name val="Calibri"/><color rgb="FF0F2342"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/><color rgb="FF065F46"/></font>
    <font><b/><sz val="10"/><name val="Calibri"/><color rgb="FF9F1239"/></font>
  </fonts>
  <fills count="7">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0F2342"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFFBEB"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFECFDF5"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFE4E6"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="9">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFill="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="3" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf>
    <xf numFmtId="0" fontId="4" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="5" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
  </cellXfs>
  <dxfs count="2">
    <dxf>
      <font><b/><color rgb="FF9F1239"/></font>
      <fill><patternFill><bgColor rgb="FFFFE4E6"/></patternFill></fill>
    </dxf>
    <dxf>
      <font><b/><color rgb="FF065F46"/></font>
      <fill><patternFill><bgColor rgb="FFECFDF5"/></patternFill></fill>
    </dxf>
  </dxfs>
</styleSheet>`;
}

function buildPropertyScorecardSheet(
  sheetName: string,
  title: string,
  questions: ReadonlyArray<QueMeDiraQuestion>,
  options: { silenceDeadlineHours: 24 | 48 | 72; includeObjectionDropdown?: boolean }
): SheetSpec {
  const rows: SheetSpec['rows'] = [
    [
      { v: title, style: 1 },
      { v: '', style: 1 },
      { v: '', style: 1 },
      { v: '', style: 1 },
      { v: '', style: 1 },
      { v: '', style: 1 },
      { v: '', style: 1 },
      { v: '', style: 1 },
    ],
    [
      { v: 'CABECERA DEL ANUNCIO, RADIOGRAFÍA Y EMBUDO COMERCIAL (v2)', style: 2 },
      { v: '', style: 2 },
      { v: '', style: 2 },
      { v: '', style: 2 },
      { v: '', style: 2 },
      { v: '', style: 2 },
      { v: '', style: 2 },
      { v: '', style: 2 },
    ],
    [
      { v: 'Referencia / Anuncio', style: 5 },
      { v: '', style: 4 },
      { v: 'Zona / Barrio / Precio', style: 5 },
      { v: '', style: 4 },
      { v: 'Canal contacto', style: 5 },
      { v: 'WhatsApp', style: 4 },
      { v: 'Plazo canal', style: 5 },
      { v: `${options.silenceDeadlineHours}h`, style: 4 },
    ],
    [
      { v: 'Jugador 1', style: 5 },
      { v: '', style: 4 },
      { v: 'Jugador 2 (Duelo ciego 60s)', style: 5 },
      { v: '', style: 4 },
      { v: 'Resultado comercial', style: 5 },
      { v: '', style: 4 },
      { v: 'Visto sin resp.', style: 5 },
      { v: 'NO', style: 4 },
    ],
    [
      { v: 'Radiografía · Pista 1 (redacción)', style: 5 },
      { v: '', style: 4 },
      { v: 'Pista 2 (fotos)', style: 5 },
      { v: '', style: 4 },
      { v: 'Pista 3 (precio/anunciante)', style: 5 },
      { v: '', style: 4 },
      { v: 'Evento sorpresa', style: 5 },
      { v: 'Ninguno', style: 4 },
    ],
    [],
    [
      { v: 'Bloque', style: 3 },
      { v: 'Predicción', style: 3 },
      { v: 'Dificultad', style: 3 },
      { v: 'Apuesta (SÍ/NO/1/X)', style: 3 },
      { v: 'All-In ★', style: 3 },
      { v: 'Resultado', style: 3 },
      { v: 'RAS (+/-)', style: 3 },
      { v: 'Alerta incompatibilidad', style: 3 },
    ],
  ];

  const dataStartRow = rows.length + 1;
  // Map opposite groups to exact spreadsheet row numbers for automatic incompatibility formulas
  const groupRows = new Map<string, number[]>();
  questions.forEach((q, idx) => {
    const grp = inferQuestionOppositeGroup(q);
    if (!grp) return;
    const arr = groupRows.get(grp.group) ?? [];
    arr.push(dataStartRow + idx);
    groupRows.set(grp.group, arr);
  });

  questions.forEach((q, idx) => {
    const r = dataStartRow + idx;
    const diff = inferQuestionDifficulty(q);
    const diffLabel = DIFFICULTY_META[diff].label;
    const rasFormula = `IF(F${r}="Acierta",IF(C${r}="Alta",3,IF(C${r}="Media",2,1))*IF(E${r}="SÍ",2,1),IF(F${r}="Falla",IF(E${r}="SÍ",-2,-1),0))`;

    const grp = inferQuestionOppositeGroup(q);
    const peers = grp ? (groupRows.get(grp.group) ?? []).filter((pr) => pr !== r) : [];
    const activeExpr = (rowNum: number) =>
      `OR(D${rowNum}="SÍ",D${rowNum}="1",D${rowNum}="X",D${rowNum}="x")`;
    const alertFormula =
      peers.length > 0
        ? `IF(AND(${activeExpr(r)},OR(${peers.map(activeExpr).join(',')})),"⚠ CONTRADICCIÓN","")`
        : '';

    rows.push([
      { v: q.category, style: 6 },
      { v: q.text, style: 6 },
      { v: diffLabel, style: 6 },
      { v: '', style: 4 },
      { v: 'NO', style: 4 },
      { v: '', style: 4 },
      { v: { formula: rasFormula, value: 0 }, style: 5 },
      alertFormula
        ? { v: { formula: alertFormula, value: '' }, style: 6 }
        : { v: '', style: 6 },
    ]);
  });

  const dataEndRow = dataStartRow + questions.length - 1;
  rows.push([]);
  const recHeader = rows.length + 1;
  rows.push([
    { v: 'PREVISIÓN PRE-CONTACTO Y RECUENTO FINAL AUTOMÁTICO', style: 2 },
    { v: '', style: 2 },
    { v: '', style: 2 },
    { v: '', style: 2 },
    { v: '', style: 2 },
    { v: '', style: 2 },
    { v: '', style: 2 },
    { v: '', style: 2 },
  ]);

  const maxWinParts: string[] = [];
  const maxLossParts: string[] = [];
  for (let r = dataStartRow; r <= dataEndRow; r++) {
    maxWinParts.push(
      `IF(OR(D${r}="SÍ",D${r}="1",D${r}="X",D${r}="x"),IF(C${r}="Alta",3,IF(C${r}="Media",2,1))*IF(E${r}="SÍ",2,1),0)`
    );
    maxLossParts.push(
      `IF(OR(D${r}="SÍ",D${r}="1",D${r}="X",D${r}="x"),IF(E${r}="SÍ",2,1),0)`
    );
  }
  const rRisk = recHeader + 1;
  rows.push([
    { v: 'Apuestas activas (SÍ / 1 / X)', style: 5 },
    {
      v: {
        formula: `COUNTIF(D${dataStartRow}:D${dataEndRow},"SÍ")+COUNTIF(D${dataStartRow}:D${dataEndRow},"1")+COUNTIF(D${dataStartRow}:D${dataEndRow},"X")`,
        value: 0,
      },
      style: 6,
    },
    { v: 'Máx. RAS posibles', style: 5 },
    { v: { formula: maxWinParts.join('+') || '0', value: 0 }, style: 7 },
    { v: 'Riesgo máx. (-RAS)', style: 5 },
    { v: { formula: `-(${maxLossParts.join('+') || '0'})`, value: 0 }, style: 8 },
    { v: 'Contradicciones', style: 5 },
    {
      v: {
        formula: `COUNTIF(H${dataStartRow}:H${dataEndRow},"⚠ CONTRADICCIÓN")`,
        value: 0,
      },
      style: 8,
    },
  ]);

  const rAciertos = rRisk + 1;
  rows.push([
    { v: 'Aciertos', style: 5 },
    { v: { formula: `COUNTIF(F${dataStartRow}:F${dataEndRow},"Acierta")`, value: 0 }, style: 6 },
    { v: 'Fallos', style: 5 },
    { v: { formula: `COUNTIF(F${dataStartRow}:F${dataEndRow},"Falla")`, value: 0 }, style: 6 },
    { v: 'Nulas (sin dato)', style: 5 },
    { v: { formula: `COUNTIF(F${dataStartRow}:F${dataEndRow},"Nula")`, value: 0 }, style: 6 },
    { v: 'Suma RAS', style: 5 },
    { v: { formula: `SUM(G${dataStartRow}:G${dataEndRow})`, value: 0 }, style: 7 },
  ]);

  const rBonus = rAciertos + 1;
  rows.push([
    { v: 'Bonus Duelo ganado (+2 o 0)', style: 5 },
    { v: 0, style: 4 },
    { v: 'Multiplicador Racha (1 o 1.5)', style: 5 },
    { v: 1, style: 4 },
    { v: 'TOTAL FINAL RAS', style: 7 },
    { v: '', style: 7 },
    { v: '', style: 7 },
    { v: { formula: `ROUND(H${rAciertos}*D${rBonus},0)+B${rBonus}`, value: 0 }, style: 7 },
  ]);

  rows.push([
    { v: 'Post-Partida · ¿Qué me despistó?', style: 5 },
    { v: '', style: 4 },
    { v: '', style: 4 },
    { v: '', style: 4 },
    { v: '', style: 4 },
    { v: '', style: 4 },
    { v: '', style: 4 },
    { v: '', style: 4 },
  ]);

  const validations: NonNullable<SheetSpec['validations']> = [
    { sqref: 'F3', listFormula: '"WhatsApp,Llamada directa,Chat Portal"' },
    { sqref: 'H3', listFormula: '"24h,48h,72h"' },
    {
      sqref: 'F4',
      listFormula: '"Sin respuesta / Rechazo seco,Conversación abierta / Seguimiento,Visita agendada / Captación conseguida"',
    },
    { sqref: 'H4', listFormula: '"SÍ,NO"' },
    {
      sqref: 'H5',
      listFormula: `"Ninguno,${SURPRISE_EVENT_CARDS.map((c) => c.label).join(',')}"`,
    },
    { sqref: `C${dataStartRow}:C${dataEndRow}`, listFormula: '"Básica,Media,Alta"' },
    { sqref: `D${dataStartRow}:D${dataEndRow}`, listFormula: '"SÍ,NO,1,X"' },
    { sqref: `E${dataStartRow}:E${dataEndRow}`, listFormula: '"SÍ,NO"' },
    { sqref: `F${dataStartRow}:F${dataEndRow}`, listFormula: '"Acierta,Falla,Nula"' },
    { sqref: `B${rBonus}`, listFormula: '"0,2"' },
    { sqref: `D${rBonus}`, listFormula: '"1,1.5"' },
  ];

  if (options.includeObjectionDropdown) {
    rows.push([
      { v: 'Objeción estrella (elige real)', style: 5 },
      { v: 'No quiero agencias', style: 4 },
      { v: 'Notas cuaderno', style: 5 },
      { v: '', style: 4 },
      { v: '', style: 4 },
      { v: '', style: 4 },
      { v: '', style: 4 },
      { v: '', style: 4 },
    ]);
    const objRow = rows.length;
    validations.push({
      sqref: `B${objRow}`,
      listFormula:
        '"No quiero agencias,Ya lo estoy moviendo yo,¿Cuánto cobráis vosotros?,El precio es ese y no se toca,Mándame info por WhatsApp,Otra objeción (cuaderno)"',
    });
  }

  return {
    name: sheetName,
    colWidths: [24, 52, 12, 16, 11, 14, 12, 18],
    rows,
    validations,
    conditionalRedText: [
      { sqref: `H${dataStartRow}:H${dataEndRow}`, needle: 'CONTRADICCIÓN' },
    ],
  };
}

function buildRulesSheet(state: QueMeDiraUserState): SheetSpec {
  const weekly = computeWeeklyChallenge(state);
  const rows: SheetSpec['rows'] = [
    [{ v: 'REGLAMENTO RÁPIDO Y DINÁMICA DE EQUIPO · ¿QUÉ ME DIRÁ? v2', style: 1 }, { v: '', style: 1 }, { v: '', style: 1 }],
    [{ v: '1. CUOTAS SEGÚN DIFICULTAD', style: 2 }, { v: 'Acierto', style: 2 }, { v: 'Fallo', style: 2 }],
    [{ v: 'Básica (SÍ/NO responde, particular vs agencia, fotos)', style: 6 }, { v: '+1 RAS', style: 7 }, { v: '-1 RAS', style: 6 }],
    [{ v: 'Media (fianza, duración, hipoteca, reformas, ganchos, impago)', style: 6 }, { v: '+2 RAS', style: 7 }, { v: '-1 RAS', style: 6 }],
    [{ v: 'Alta (edad, plazo notaría, objeción estrella, arras >10%)', style: 6 }, { v: '+3 RAS', style: 7 }, { v: '-1 RAS', style: 6 }],
    [],
    [{ v: '2. PLAZOS REALISTAS POR CANAL', style: 2 }, { v: 'Plazo recomendado', style: 2 }, { v: 'Nota', style: 2 }],
    ...CONTACT_CHANNELS.map((c) => [
      { v: c.label, style: 5 },
      { v: `${c.defaultHours} h`, style: 6 },
      { v: c.id === 'whatsapp' ? 'Permite marcar «Visto sin respuesta»' : 'Ajustable según anuncio', style: 6 },
    ]),
    [],
    [{ v: '3. RESULTADO COMERCIAL (EMBUDO / ROI)', style: 2 }, { v: 'Uso', style: 2 }, { v: 'Cruce', style: 2 }],
    ...COMMERCIAL_OUTCOMES.map((o) => [
      { v: o.label, style: 5 },
      { v: 'Marca el desenlace real del contacto', style: 6 },
      { v: 'Se cruza con % acierto y RAS', style: 6 },
    ]),
    [],
    [{ v: '4. DINÁMICA DE EQUIPO Y ENTRENAMIENTO', style: 2 }, { v: 'Cómo jugar', style: 2 }, { v: 'Premio / Efecto', style: 2 }],
    [{ v: 'Duelo ciego (60 segundos)', style: 5 }, { v: 'Ambos miran el anuncio 60 s, apuestan oculto y llaman/escriben en común.', style: 6 }, { v: 'Ganador +2 RAS bonus', style: 6 }],
    [{ v: 'Reto semanal', style: 5 }, { v: `Objetivo actual: ${weekly.goalLabel} (${weekly.weekBetsResolved} resueltos esta semana).`, style: 6 }, { v: weekly.badgeTitle, style: 7 }],
    [{ v: 'Apuesta rápida (1 / X / SÍ)', style: 5 }, { v: 'Marca SÍ, 1 o X en la columna Apuesta para sumar riesgo y máx. RAS.', style: 6 }, { v: 'Alerta roja si hay contradicción', style: 6 }],
    [],
    [{ v: '5. RANGOS DE JUGADOR', style: 2 }, { v: 'Puntos RAS netos', style: 2 }, { v: 'Título', style: 2 }],
    ...QUE_ME_DIRA_RANKS.map((r) => [
      { v: r.id, style: 6 },
      { v: r.maxRas === null ? `+${r.minRas} RAS` : `${r.minRas}–${r.maxRas} RAS`, style: 5 },
      { v: r.label, style: 7 },
    ]),
    [],
    [{ v: '6. CARTAS DE EVENTO SORPRESA', style: 2 }, { v: 'Cuándo se marca', style: 2 }, { v: 'Tipo', style: 2 }],
    ...SURPRISE_EVENT_CARDS.map((c) => [
      { v: c.label, style: 5 },
      { v: c.description, style: 6 },
      { v: 'Evento calle', style: 6 },
    ]),
    [],
    [{ v: '7. PLAZOS NOTARÍA (COMPRAVENTA)', style: 2 }, { v: 'Etiqueta', style: 2 }, { v: 'Dificultad', style: 2 }],
    ...NOTARIA_TERM_OPTIONS.map((t) => [
      { v: t.id, style: 5 },
      { v: t.label, style: 6 },
      { v: 'Alta (+3/-1)', style: 6 },
    ]),
  ];
  return {
    name: 'Reglamento y Cuotas',
    colWidths: [34, 52, 28],
    rows,
  };
}

function buildHistorySheet(state: QueMeDiraUserState): SheetSpec {
  const rankInfo = computePlayerRankAndStreak(state);
  const bets = Object.values(state.betsByListingId).sort((a, b) =>
    b.placedAt.localeCompare(a.placedAt)
  );
  const dataStartRow = 6;
  const targetRows = Math.max(100, bets.length);
  const dataEndRow = dataStartRow + targetRows - 1;
  // Columns A..L (12 columns):
  // A: Nº (auto-numbered) | B: Fecha | C: Modalidad | D: Ref. | E: Zona / Precio
  // F: Canal | G: Evento Sorpresa | H: Aciertos | I: Fallos | J: RAS Netos
  // K: Resultado Comercial | L: Qué me despistó / Nota clave

  const blankHeaderCells = Array.from({ length: 12 }, () => ({ v: '', style: 1 }));
  blankHeaderCells[0] = { v: 'HISTÓRICO DE PARTIDAS (100 ANUNCIOS) Y ESTADÍSTICAS AUTOMÁTICAS · v2', style: 1 };

  const noteHeaderCells = Array.from({ length: 12 }, () => ({ v: '', style: 2 }));
  noteHeaderCells[0] = {
    v: 'Uso rápido: cada fila = 1 anuncio jugado. Numeración automática, desplegables en Modalidad, Canal, Evento Sorpresa y Resultado Comercial, y color automático en RAS Netos.',
    style: 2,
  };

  const rows: SheetSpec['rows'] = [
    blankHeaderCells,
    [
      { v: 'Partidas jugadas', style: 5 },
      { v: { formula: `COUNTIF(C${dataStartRow}:C${dataEndRow},"<>")+COUNTIF(E${dataStartRow}:E${dataEndRow},"<>")-COUNTIFS(C${dataStartRow}:C${dataEndRow},"<>",E${dataStartRow}:E${dataEndRow},"<>")`, value: bets.length }, style: 7 },
      { v: '% Acierto global', style: 5 },
      {
        v: {
          formula: `IFERROR(SUM(H${dataStartRow}:H${dataEndRow})/(SUM(H${dataStartRow}:H${dataEndRow})+SUM(I${dataStartRow}:I${dataEndRow})),0)`,
          value: 0,
        },
        style: 7,
      },
      { v: 'RAS netos acum.', style: 5 },
      { v: { formula: `SUM(J${dataStartRow}:J${dataEndRow})`, value: 0 }, style: 7 },
      { v: 'Promedio RAS/anuncio', style: 5 },
      {
        v: {
          formula: `IFERROR(AVERAGE(J${dataStartRow}:J${dataEndRow}),0)`,
          value: 0,
        },
        style: 7,
      },
      { v: 'Visitas / Captaciones', style: 5 },
      {
        v: {
          formula: `COUNTIF(K${dataStartRow}:K${dataEndRow},"Visita agendada / Captación conseguida")`,
          value: 0,
        },
        style: 7,
      },
      { v: 'Rango actual', style: 5 },
      {
        v: {
          formula: `IF(F2>80,"Francotirador Inmobiliario",IF(F2>40,"Captador Pro",IF(F2>15,"Ojeador","Novato")))`,
          value: rankInfo.rank.label,
        },
        style: 7,
      },
    ],
    noteHeaderCells,
    [],
    [
      { v: 'Nº', style: 3 },
      { v: 'Fecha', style: 3 },
      { v: 'Modalidad', style: 3 },
      { v: 'Ref.', style: 3 },
      { v: 'Zona / Precio', style: 3 },
      { v: 'Canal', style: 3 },
      { v: 'Evento Sorpresa', style: 3 },
      { v: 'Aciertos', style: 3 },
      { v: 'Fallos', style: 3 },
      { v: 'RAS Netos', style: 3 },
      { v: 'Resultado Comercial', style: 3 },
      { v: 'Qué me despistó / Nota clave', style: 3 },
    ],
  ];

  for (let i = 0; i < targetRows; i++) {
    const r = dataStartRow + i;
    const b = bets[i];
    if (b) {
      const cat = b.propertyCategory
        ? getQueMeDiraCategoryMeta(b.propertyCategory).shortLabel
        : 'Habitación';
      const modality =
        b.propertyCategory === 'captador'
          ? 'Captación'
          : b.propertyCategory === 'vivienda_venta'
          ? 'Compraventa'
          : b.propertyCategory === 'vivienda'
          ? 'Alquiler'
          : b.propertyCategory === 'habitacion'
          ? 'Habitación'
          : cat;
      const chLabel =
        CONTACT_CHANNELS.find((c) => c.id === b.channel)?.label ?? 'WhatsApp';
      const evLabels = (b.surpriseEvents ?? [])
        .map((id) => SURPRISE_EVENT_CARDS.find((c) => c.id === id)?.label ?? id)
        .join(', ');
      const outcomeLabel =
        COMMERCIAL_OUTCOMES.find((o) => o.id === b.commercialOutcome)?.label ?? '';
      const hits = b.resolvedAt ? b.hitsCount ?? 0 : 0;
      const evaluated = b.resolvedAt
        ? Math.max(0, (b.totalBetsCount ?? 0) - (b.nulasCount ?? 0))
        : 0;
      const fails = Math.max(0, evaluated - hits);
      rows.push([
        { v: { formula: `IF(COUNTA(B${r}:E${r})>0,ROW()-${dataStartRow - 1},"")`, value: i + 1 }, style: 5 },
        { v: (b.resolvedAt || b.placedAt).slice(0, 10), style: 6 },
        { v: modality, style: 4 },
        { v: b.listingRef, style: 5 },
        { v: `${b.listingNeighborhood || b.listingCity} · ${b.listingTitle}`, style: 6 },
        { v: chLabel, style: 4 },
        { v: evLabels || 'Ninguno', style: 4 },
        { v: hits, style: 6 },
        { v: fails, style: 6 },
        { v: b.resolvedAt ? b.netDelta ?? 0 : 0, style: 5 },
        { v: outcomeLabel, style: 4 },
        { v: b.postPartidaNote || '', style: 6 },
      ]);
    } else {
      rows.push([
        { v: { formula: `IF(COUNTA(B${r}:E${r})>0,ROW()-${dataStartRow - 1},"")`, value: '' }, style: 5 },
        { v: '', style: 4 },
        { v: '', style: 4 },
        { v: '', style: 4 },
        { v: '', style: 4 },
        { v: '', style: 4 },
        { v: '', style: 4 },
        { v: '', style: 4 },
        { v: '', style: 4 },
        { v: '', style: 4 },
        { v: '', style: 4 },
        { v: '', style: 4 },
      ]);
    }
  }

  return {
    name: 'Histórico de Partidas',
    colWidths: [6, 12, 14, 12, 28, 18, 22, 10, 10, 12, 30, 34],
    rows,
    validations: [
      { sqref: `C${dataStartRow}:C${dataEndRow}`, listFormula: '"Alquiler,Compraventa,Captación,Habitación,Otro"' },
      { sqref: `F${dataStartRow}:F${dataEndRow}`, listFormula: '"WhatsApp,Llamada directa,Chat del portal (Idealista/Fotocasa)"' },
      {
        sqref: `G${dataStartRow}:G${dataEndRow}`,
        listFormula: `"Ninguno,${SURPRISE_EVENT_CARDS.map((c) => c.label).join(',')}"`,
      },
      {
        sqref: `K${dataStartRow}:K${dataEndRow}`,
        listFormula: '"Sin respuesta / Rechazo seco,Conversación abierta / Seguimiento,Visita agendada / Captación conseguida"',
      },
    ],
    conditionalSignedNumber: [
      { sqref: `J${dataStartRow}:J${dataEndRow}` },
    ],
  };
}

/**
 * Generates a real downloadable `.xlsx` OOXML workbook (v2) using `jszip` with
 * incompatibility alerts + conditional formatting, quick-bet mode (`SÍ/NO/1/X`),
 * pre-contact max RAS & risk formulas, commercial funnel outcome dropdowns,
 * and a multi-row `Histórico de Partidas` sheet with automatic statistics.
 */
export async function buildQueMeDiraXlsxBlob(
  state: QueMeDiraUserState,
  allQuestions: ReadonlyArray<QueMeDiraQuestion> = ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS
): Promise<Blob> {
  const opts = sanitizeGameOptions(state.gameOptions);
  const viviendaQs = getQuestionsForPropertyCategory(allQuestions, 'vivienda', 'Piso');
  const ventaQs = getQuestionsForPropertyCategory(allQuestions, 'vivienda_venta');
  const captadorQs = getQuestionsForPropertyCategory(allQuestions, 'captador');

  const sheets: SheetSpec[] = [
    buildPropertyScorecardSheet(
      'Tabla A - Alquiler',
      '¿QUÉ ME DIRÁ? v2 · TABLA A: VIVIENDA EN ALQUILER',
      viviendaQs,
      { silenceDeadlineHours: opts.silenceDeadlineHours }
    ),
    buildPropertyScorecardSheet(
      'Tabla B - Compraventa',
      '¿QUÉ ME DIRÁ? v2 · TABLA B: COMPRAVENTA',
      ventaQs,
      { silenceDeadlineHours: opts.silenceDeadlineHours }
    ),
    buildPropertyScorecardSheet(
      'Tabla C - Captación',
      '¿QUÉ ME DIRÁ? v2 · TABLA C: CAPTACIÓN (ROL CAPTADOR)',
      captadorQs,
      { silenceDeadlineHours: opts.silenceDeadlineHours, includeObjectionDropdown: true }
    ),
    buildHistorySheet(state),
    buildRulesSheet(state),
  ];

  const zip = new JSZip();

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${sheets
    .map(
      (_, i) =>
        `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    )
    .join('\n  ')}
</Types>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
  );

  zip.file(
    'xl/workbook.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    ${sheets
      .map(
        (s, i) =>
          `<sheet name="${xmlEsc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`
      )
      .join('\n    ')}
  </sheets>
</workbook>`
  );

  zip.file(
    'xl/_rels/workbook.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${sheets
    .map(
      (_, i) =>
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
    )
    .join('\n  ')}
  <Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`
  );

  zip.file('xl/styles.xml', buildStylesXml());

  sheets.forEach((s, i) => {
    zip.file(`xl/worksheets/sheet${i + 1}.xml`, buildWorksheetXml(s));
  });

  return zip.generateAsync({
    type: 'blob',
    mimeType:
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

export async function downloadQueMeDiraXlsx(
  state: QueMeDiraUserState,
  allQuestions: ReadonlyArray<QueMeDiraQuestion> = ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS
): Promise<void> {
  const blob = await buildQueMeDiraXlsxBlob(state, allQuestions);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const dateStr = new Date().toISOString().slice(0, 10);
  a.download = `RASTREAPISOS_QueMeDira_v2_${dateStr}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderPrintableTableRows(questions: ReadonlyArray<QueMeDiraQuestion>): string {
  return questions
    .map((q) => {
      const diff = DIFFICULTY_META[inferQuestionDifficulty(q)];
      return `<tr>
        <td>${xmlEsc(q.text)}</td>
        <td style="text-align:center;font-weight:700;">${xmlEsc(diff.label)} (${xmlEsc(diff.badge)})</td>
        <td style="text-align:center;">☐ SÍ / ☐ NO</td>
        <td style="text-align:center;">☐ ★</td>
        <td style="text-align:center;">☐ Ac. / ☐ Fa. / ☐ Nula</td>
        <td style="text-align:center;">_____</td>
      </tr>`;
    })
    .join('');
}

export function buildPrintableQueMeDiraHtml(
  state: QueMeDiraUserState,
  allQuestions: ReadonlyArray<QueMeDiraQuestion> = ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS
): string {
  const opts = sanitizeGameOptions(state.gameOptions);
  const weekly = computeWeeklyChallenge(state);
  const viviendaQs = getQuestionsForPropertyCategory(allQuestions, 'vivienda', 'Piso');
  const ventaQs = getQuestionsForPropertyCategory(allQuestions, 'vivienda_venta');
  const captadorQs = getQuestionsForPropertyCategory(allQuestions, 'captador');

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>¿QUÉ ME DIRÁ? v2 · Ficha y Reglamento imprimible</title>
<style>
  body { font-family: Arial, sans-serif; color: #0f2342; margin: 18px; font-size: 11px; }
  h1 { margin: 0 0 4px; font-size: 18px; color: #06143d; }
  h2 { margin: 14px 0 6px; font-size: 13px; background: #0f2342; color: #fff; padding: 5px 8px; border-radius: 4px; }
  p { margin: 4px 0; }
  .box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 10px; background: #f8fafc; margin-bottom: 10px; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 10px; }
  th, td { border: 1px solid #cbd5e1; padding: 4px 6px; text-align: left; }
  th { background: #e2e8f0; font-weight: 700; }
  .break { page-break-before: always; }
  @media print { body { margin: 8mm; } }
</style>
</head>
<body>
  <h1>¿QUÉ ME DIRÁ? v2 · Reglamento Rápido, Embudo Comercial y Ficha Imprimible</h1>
  <p>RASTREAPISOS · Plazo por canal: <strong>WhatsApp 24h · Llamada 24h · Portal 48h</strong> (global: ${opts.silenceDeadlineHours}h) · Cuotas: Básica (+1/-1), Media (+2/-1), Alta (+3/-1).</p>

  <div class="box">
    <strong>Reglas clave y dinámica de equipo:</strong>
    <ul>
      <li><strong>Apuesta rápida:</strong> No marques a la vez dos opciones opuestas (ej. SÍ responde + NO responde).</li>
      <li><strong>All-In / Farol (★):</strong> 1 apuesta estrella por anuncio (acierto x2, fallo -2x).</li>
      <li><strong>Duelo ciego (60 s):</strong> Dos agentes apuestan oculto durante 60 s y luego llaman/escriben en común (+2 RAS ganador).</li>
      <li><strong>Reto semanal:</strong> ${xmlEsc(weekly.goalLabel)} · Estado actual: ${xmlEsc(weekly.badgeTitle)}.</li>
      <li><strong>Rangos:</strong> 0–15 Novato · 16–40 Ojeador · 41–80 Captador Pro · +80 Francotirador Inmobiliario.</li>
    </ul>
  </div>

  <div class="box">
    <strong>Cartas de Evento Sorpresa:</strong>
    ${SURPRISE_EVENT_CARDS.map((c) => `☐ <strong>${xmlEsc(c.label)}</strong> (${xmlEsc(c.description)})`).join(' &nbsp;|&nbsp; ')}
  </div>

  <h2>Cabecera del anuncio (Radiografía previa y Resultado comercial)</h2>
  <div class="box grid">
    <div><strong>Ref. / Anuncio:</strong> ___________________</div>
    <div><strong>Zona / Precio:</strong> ___________________</div>
    <div><strong>Canal:</strong> ☐ WhatsApp (24h) ☐ Llamada (24h) ☐ Portal (48h)</div>
    <div><strong>Jugador 1:</strong> ___________________</div>
    <div><strong>Jugador 2 (Duelo ciego 60s):</strong> ____________</div>
    <div><strong>Visto sin respuesta:</strong> ☐ SÍ ☐ NO</div>
    <div><strong>Resultado comercial:</strong><br/>${COMMERCIAL_OUTCOMES.map((o) => `☐ ${xmlEsc(o.shortLabel)}`).join(' ')}</div>
    <div><strong>Máx. RAS / Riesgo máx.:</strong> ____ / -____</div>
    <div><strong>Post-Partida (¿Qué me despistó?):</strong> ____________</div>
  </div>

  <h2>Tabla A · Vivienda en Alquiler (${viviendaQs.length} preguntas)</h2>
  <table>
    <thead><tr><th>Predicción</th><th>Dificultad</th><th>Apuesta</th><th>All-In</th><th>Resultado</th><th>RAS</th></tr></thead>
    <tbody>${renderPrintableTableRows(viviendaQs)}</tbody>
  </table>
  <p><strong>Recuento Tabla A:</strong> Aciertos: ____ &nbsp; Fallos: ____ &nbsp; Nulas: ____ &nbsp; Bonus duelo: ____ &nbsp; TOTAL RAS: ________</p>

  <div class="break"></div>
  <h2>Tabla B · Compraventa (${ventaQs.length} preguntas)</h2>
  <table>
    <thead><tr><th>Predicción</th><th>Dificultad</th><th>Apuesta</th><th>All-In</th><th>Resultado</th><th>RAS</th></tr></thead>
    <tbody>${renderPrintableTableRows(ventaQs)}</tbody>
  </table>
  <p><strong>Recuento Tabla B:</strong> Aciertos: ____ &nbsp; Fallos: ____ &nbsp; Nulas: ____ &nbsp; Bonus duelo: ____ &nbsp; TOTAL RAS: ________</p>
  <p><strong>Plazos notaría:</strong> ${NOTARIA_TERM_OPTIONS.map((t) => `☐ ${xmlEsc(t.label)}`).join(' &nbsp; ')}</p>

  <div class="break"></div>
  <h2>Tabla C · Captación (Rol Captador · ${captadorQs.length} preguntas)</h2>
  <table>
    <thead><tr><th>Predicción</th><th>Dificultad</th><th>Apuesta</th><th>All-In</th><th>Resultado</th><th>RAS</th></tr></thead>
    <tbody>${renderPrintableTableRows(captadorQs)}</tbody>
  </table>
  <p><strong>Recuento Tabla C:</strong> Aciertos: ____ &nbsp; Fallos: ____ &nbsp; Nulas: ____ &nbsp; Bonus duelo: ____ &nbsp; TOTAL RAS: ________</p>
  <div class="box">
    <strong>Objeción estrella de la llamada/mensaje:</strong><br/>
    ${CAPTOR_OBJECTION_OPTIONS.map((o) => `☐ ${xmlEsc(o.label)}`).join(' &nbsp; ')}
  </div>
</body>
</html>`;
}

/**
 * Triggers the browser print dialog (Save as PDF / Print) using a hidden same-origin
 * iframe so it never relies on blocked `window.open` popups inside iframes.
 */
export function printQueMeDiraSheet(
  state: QueMeDiraUserState,
  allQuestions: ReadonlyArray<QueMeDiraQuestion> = ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS
): void {
  const html = buildPrintableQueMeDiraHtml(state, allQuestions);
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();

  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1500);
    }
  }, 250);
}
