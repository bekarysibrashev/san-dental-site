const SHEET_NAME = 'Обращения';
const EXPECTED_SECRET = PropertiesService.getScriptProperties().getProperty('SAN_DENTAL_SECRET');

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    if (!EXPECTED_SECRET || data.secret !== EXPECTED_SECRET) {
      return json_({ ok: false, error: 'unauthorized' });
    }

    const sheet = getSheet_();
    sheet.appendRow([
      data.createdAt || new Date().toISOString(),
      data.id || '',
      data.name || '',
      data.phone || '',
      data.age || '',
      data.sourceLabel || '',
      data.formName || '',
      data.pageHash || '',
      data.pageTitle || '',
      data.utmSource || '',
      data.utmMedium || '',
      data.utmCampaign || '',
      data.referrer || '',
      data.device || '',
      JSON.stringify(data.fields || {}),
    ]);
    return json_({ ok: true });
  } catch (error) {
    return json_({ ok: false, error: String(error) });
  }
}

function getSheet_() {
  const workbook = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = workbook.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = workbook.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Дата', 'ID', 'Имя', 'Телефон', 'Возраст ребёнка', 'Обращение',
      'Форма', 'Страница', 'Заголовок страницы', 'UTM source', 'UTM medium',
      'UTM campaign', 'Источник перехода', 'Устройство', 'Все заполненные поля',
    ]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
