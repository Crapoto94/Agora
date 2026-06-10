const ExcelJS = require('exceljs');

const VILLE_BLUE = 'FF003189';

/**
 * Construit un classeur Excel à partir de colonnes et de lignes.
 * @param {string} sheetName  Nom de l'onglet
 * @param {Array<{header:string, key:string, width?:number}>} columns
 * @param {Array<object>} rows
 * @param {object} [opts] { title }
 * @returns {Promise<Buffer>}
 */
async function buildWorkbook(sheetName, columns, rows, opts = {}) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'AGORA Stats';
  wb.created = new Date();

  const ws = wb.addWorksheet(sheetName.substring(0, 31), {
    views: [{ state: 'frozen', ySplit: opts.title ? 2 : 1 }],
  });

  let headerRowIdx = 1;

  // Titre optionnel sur une ligne fusionnée
  if (opts.title) {
    ws.mergeCells(1, 1, 1, columns.length);
    const titleCell = ws.getCell(1, 1);
    titleCell.value = opts.title;
    titleCell.font = { bold: true, size: 13, color: { argb: VILLE_BLUE } };
    headerRowIdx = 2;
  }

  ws.columns = columns.map(c => ({ key: c.key, width: c.width || 18 }));

  // Ligne d'en-tête
  const headerRow = ws.getRow(headerRowIdx);
  columns.forEach((c, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = c.header;
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: VILLE_BLUE } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
  });
  headerRow.height = 20;

  // Données
  rows.forEach(r => {
    const row = ws.addRow(columns.map(c => r[c.key]));
    row.eachCell(cell => {
      cell.alignment = { vertical: 'middle' };
    });
  });

  // Filtre automatique sur l'en-tête
  ws.autoFilter = {
    from: { row: headerRowIdx, column: 1 },
    to: { row: headerRowIdx, column: columns.length },
  };

  return wb.xlsx.writeBuffer();
}

/** Envoie un buffer xlsx en réponse HTTP, en pièce jointe. */
function sendWorkbook(res, buffer, filename) {
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(Buffer.from(buffer));
}

module.exports = { buildWorkbook, sendWorkbook };
