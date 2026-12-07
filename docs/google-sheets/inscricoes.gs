/**
 * Recebe as inscrições enviadas pelo site e grava uma linha por inscrição.
 * Cole este código em Extensões > Apps Script da planilha (veja README.md).
 */

// Troque por um texto longo e aleatório. O MESMO valor vai na variável
// GOOGLE_SHEETS_WEBHOOK_SECRET do site.
const SECRET = '0d6b8a790bdfbe63cf78adcb26163415df08277a9fd3ece2dc493dcd813b3620';

const SHEET_NAME = 'Inscrições';

const COLUMNS = [
  ['dataHora', 'Data/hora da inscrição'],
  ['projeto', 'Projeto'],
  ['nome', 'Nome completo'],
  ['nascimento', 'Data de nascimento'],
  ['cpf', 'CPF'],
  ['rg', 'RG'],
  ['endereco', 'Endereço'],
  ['bairro', 'Bairro / Cidade'],
  ['uf', 'UF'],
  ['cep', 'CEP'],
  ['telefone', 'Telefone/WhatsApp'],
  ['email', 'E-mail'],
  ['estadoCivil', 'Estado civil'],
  ['escolaridade', 'Escolaridade'],
  ['profissao', 'Profissão/Ocupação'],
  ['filhos', 'Possui filhos?'],
  ['quantosFilhos', 'Quantos filhos'],
  ['idadesFilhos', 'Idades dos filhos'],
  ['espacoKids', 'Precisa do Espaço Kids?'],
  ['cursos', 'Cursos de interesse'],
  ['aceiteTermo', 'Aceitou o termo?'],
];

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.secret !== SECRET) return json({ ok: false, code: 'nao-autorizado' });

    const data = body.data || {};
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const sheet = getSheet();

      // Recusa CPF repetido no mesmo projeto.
      const cpfCol = COLUMNS.findIndex((c) => c[0] === 'cpf') + 1;
      const projCol = COLUMNS.findIndex((c) => c[0] === 'projeto') + 1;
      const last = sheet.getLastRow();
      if (last > 1) {
        const cpfs = sheet.getRange(2, cpfCol, last - 1, 1).getValues();
        const projs = sheet.getRange(2, projCol, last - 1, 1).getValues();
        for (let i = 0; i < cpfs.length; i++) {
          if (String(cpfs[i][0]) === String(data.cpf) && String(projs[i][0]) === String(data.projeto)) {
            return json({ ok: false, code: 'duplicado' });
          }
        }
      }

      const row = COLUMNS.map(([key]) => (key === 'dataHora' ? new Date() : String(data[key] || '')));
      sheet.appendRow(row);
    } finally {
      lock.releaseLock();
    }
    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ ok: false, code: 'erro' });
  }
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNS.map((c) => c[1]));
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold');
    // Texto puro, para o CPF e o telefone não perderem zeros à esquerda.
    sheet.getRange('B:U').setNumberFormat('@');
  }
  return sheet;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
