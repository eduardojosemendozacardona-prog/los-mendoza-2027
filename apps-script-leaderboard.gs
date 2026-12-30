// Pega este código en Extensiones → Apps Script dentro del Sheet:
// "Récords — Los Mendoza 2026→2027" (ID: 1xIVJ1uS3AGuc49NwgExWkRZc9lqdD5tv2u2whLleP-M)
// Luego: Implementar → Nueva implementación → App web → Acceso: "Cualquier persona"
// y pega la URL /exec en LEADERBOARD_API_URL dentro de game.js.

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    new Date(),
    data.name || "Mendoza",
    data.charId || "",
    Number(data.score) || 0,
    Number(data.uvas) || 0,
    data.mode || "familiar"
  ]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var rows = sheet.getDataRange().getValues().slice(1);
  var records = rows
    .filter(function(r) { return r[1] && Number(r[3]) > 0; })
    .map(function(r) {
      return {
        date: r[0],
        name: String(r[1]),
        charId: String(r[2]),
        score: Number(r[3]),
        uvas: Number(r[4]) || 0,
        mode: String(r[5] || "familiar")
      };
    })
    .sort(function(a, b) { return b.score - a.score; })
    .slice(0, 20);
  return ContentService.createTextOutput(JSON.stringify({ records: records }))
    .setMimeType(ContentService.MimeType.JSON);
}
