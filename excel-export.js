const maxCellLength = 32767;
const spreadsheetMime = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const fieldsWithSecondSlot = [
  ["mobile", "手機"], ["phone", "電話"], ["fax", "傳真"], ["email", "郵箱"]
];

function contactValues(value = "") {
  return value.split(/\s+\/\s+|[;；\r\n]+/).map(part => part.trim()).filter(Boolean);
}

function importValues(row) {
  const notes = [];
  const addNote = (label, value) => {
    if (value) notes.push(`${label}：${value}`);
  };
  addNote("檔名", row.filename);
  addNote("公司英文名字", row.companyEnglish);
  const contacts = fieldsWithSecondSlot.flatMap(([field, label]) => {
    const [first = "", second = "", ...extra] = contactValues(row[field]);
    addNote(`其他${label}`, extra.join(" / "));
    return [first, second];
  });
  const [website = "", ...otherWebsites] = (row.website || "").split(/\s+\/\s+/).filter(Boolean);
  addNote("其他網址", otherWebsites.join(" / "));
  if (row.rawText) notes.push(`原始辨識文字：\n${row.rawText}`);

  return [
    row.name, "", "", row.company, row.department, row.title,
    ...contacts, "", "", "", row.address, "", row.postalCode,
    website, "", "", notes.join("\n")
  ];
}

function excelCellText(value) {
  const text = String(value);
  const clipped = "…（超出 Excel 儲存格長度限制）";
  const bounded = text.length > maxCellLength
    ? text.slice(0, maxCellLength - clipped.length).replace(/[\uD800-\uDBFF]$/, "") + clipped
    : text;

  // Keep cell content literal, including text Excel would otherwise decode as an OOXML escape.
  return bounded
    .replace(/_x[\da-f]{4}_/gi, match => `_x005F_${match.slice(1)}`)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\r/g, "&#13;");
}

export function buildCamCardWorkbook(xlsx, template, records) {
  const workbook = xlsx.CFB.read(new Uint8Array(template), { type: "array" });
  const sheet = xlsx.CFB.find(workbook, "/xl/worksheets/sheet1.xml");
  const xml = new TextDecoder().decode(sheet?.content);
  const dimension = '<dimension ref="A1:X1"/>';
  if (!xml.includes(dimension) || !xml.includes("</sheetData>")) {
    throw new Error("Unexpected CamCard template structure");
  }
  if (records.length > 1048575) throw new Error("Excel row limit exceeded");

  const data = records.map((record, index) => {
    const rowNumber = index + 2;
    const cells = importValues(record).map((value, column) => {
      if (!value) return "";
      const ref = xlsx.utils.encode_col(column) + rowNumber;
      return `<c r="${ref}" s="1" t="inlineStr"><is><t xml:space="preserve">${excelCellText(value)}</t></is></c>`;
    }).join("");
    return `<row r="${rowNumber}" spans="1:24">${cells}</row>`;
  }).join("");

  sheet.content = new TextEncoder().encode(xml
    .replace(dimension, `<dimension ref="A1:X${records.length + 1}"/>`)
    .replace("</sheetData>", () => `${data}</sheetData>`));
  sheet.size = sheet.content.length;
  return xlsx.CFB.write(workbook, { type: "array", fileType: "zip", compression: true });
}

export async function downloadCamCardWorkbook(xlsx, rows, filename) {
  const response = await fetch(new URL("./camcard-template.xlsx?v=1", import.meta.url));
  if (!response.ok) throw new Error("CamCard template could not be loaded");
  const bytes = buildCamCardWorkbook(xlsx, await response.arrayBuffer(), rows);
  const url = URL.createObjectURL(new Blob([bytes], { type: spreadsheetMime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
