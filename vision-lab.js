import { compareFixture } from "./vision-compare.js";
import { visionCases } from "./vision-cases.js";

const find = id => document.getElementById(id);
const fixtures = find("fixture");
const image = find("fixture-image");
for (const [id, label] of Object.entries(visionCases)) fixtures.add(new Option(label, id));
function preview() {
  image.src = `./vision-${fixtures.value}.png`;
  find("comparison").hidden = true;
  find("vision-status").textContent = "";
}
fixtures.addEventListener("change", preview);
preview();

const labels = {
  name: "姓名", department: "部門", title: "職稱", company: "公司", companyEnglish: "公司英文名",
  mobile: "手機", phone: "電話", fax: "傳真", email: "Email", website: "網站", address: "地址", postalCode: "郵遞區號"
};
function show(result) {
  const results = find("vision-results");
  results.replaceChildren();
  const columns = [result.text, result.vision, result.hybrid];
  const row = (label, values) => {
    const tr = results.insertRow();
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = label;
    tr.append(th);
    for (const value of values) tr.insertCell().textContent = value;
  };
  for (const [key, label] of Object.entries(labels)) {
    row(label, columns.map(column => {
      const value = column.fields?.[key] || "—";
      return column.review?.includes(key) ? `${value}（待確認）` : value;
    }));
  }
  row("處理時間", columns.map(column => column.elapsed == null ? "—" : `${(column.elapsed / 1000).toFixed(2)} 秒`));
  row("Neurons", columns.map((column, index) => column.neurons == null ? "—" :
    `${Number(column.neurons).toFixed(2)}${index === 2 ? "（重用）" : ""}`));
  const errors = { access:"存取碼無效", limit:"已達用量限制", timeout:"逾時", provider:"模型回應無效", ocr:"本機 OCR 失敗" };
  row("狀態", columns.map(column => {
    const error = column.error || column.fallback;
    return error ? `${errors[error] || "無法完成"}${column.fallback || column.fields?.rawText ? "，顯示本機結果" : ""}` : "完成";
  }));
  find("local-transcript").textContent = result.local.rawText || "";
  find("vision-transcript").textContent = result.vision.transcript || "";
  find("comparison").hidden = false;
}

find("vision-form").addEventListener("submit", async event => {
  event.preventDefault();
  fixtures.disabled = find("compare").disabled = true;
  find("comparison").hidden = true;
  find("vision-status").textContent = "正在執行本機 OCR 和雲端辨識…";
  try {
    show(await compareFixture(fixtures.value, find("access").value.trim()));
    find("vision-status").textContent = "比較完成";
  } catch {
    find("vision-status").textContent = "無法比較，請稍後再試。";
  } finally {
    fixtures.disabled = find("compare").disabled = false;
  }
});
