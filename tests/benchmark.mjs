import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
const [base, fixtureDirectory] = process.argv.slice(2);
if (!base || !fixtureDirectory) throw new Error("Usage: node tests/benchmark.mjs BASE_URL FIXTURE_DIRECTORY");
const args = process.env.CARD_PROXY_SPKI
  ? [`--ignore-certificate-errors-spki-list=${process.env.CARD_PROXY_SPKI}`] : [];
const browser = await chromium.launch({ executablePath: process.env.CARD_CHROMIUM, args });
const browserSession = await browser.newContext();
const images = [1,2,3,4,5].map(i => join(fixtureDirectory, `fiction_${i}.png`));
const expected = [
  { company: "星彩實驗股份有限公司", name: "林曉星", title: "經理", email: "star@example.test", phone: "02-5550-0100" },
  { company: "주식회사 가상연구소", name: "윤별하", title: "팀장", email: "moon@example.test", fax: "02-5550-0200" },
  { company: "Fiction Lab LLC", name: "Morgan Faux", title: "Manager", email: "morgan@example.test", phone: "202-555-0100" },
  { company: "株式会社 未来標本", name: "佐藤 星乃", department: "営業部", title: "営業部長", email: "hoshi@example.test", phone: "03-5550-0300" },
  { company: "星光數位工作室", companyEnglish: "Starlight Design Studio", name: "김별하", title: "Creative Director", email: "mixed@example.test", phone: "02-5550-0400" }
];
const comparable = value => value.normalize("NFKC").toLowerCase().replace(/\s/g,"");
const output = {};
let mockCalls = 0;
async function run(label, folder, language, withAi) {
  const page = await browserSession.newPage();
  page.on("pageerror", e => console.log(label, "browser error", e.message));
  page.on("requestfailed", req => console.log(label, "request error", req.url(), req.failure()?.errorText));
  const liveEndpoint = withAi && process.env.CARD_AI_ENDPOINT;
  if (withAi) {
    await page.route("**/ai-config.js?*", r => r.fulfill({ contentType: "application/javascript", body: `globalThis.businessCardAiEndpoint = ${JSON.stringify(liveEndpoint || "https://worker.example.test/api/enhance")};` }));
    if (!liveEndpoint) await page.route("https://worker.example.test/api/enhance", async r => {
      if (r.request().method() === "OPTIONS") return r.fulfill({status:204, headers:{"access-control-allow-origin":"*","access-control-allow-methods":"POST","access-control-allow-headers":"authorization,content-type"}});
      const {text} = r.request().postDataJSON();
      assert.doesNotMatch(text, /example\.test|5550|202-555/);
      const fixture = expected[mockCalls++];
      const fields = Object.fromEntries(["name","mobile","phone","fax","email","company","department","title","companyEnglish","website","postalCode","address"].map(k => [k,""]));
      for (const [key,value] of Object.entries(fixture)) {
        if (["phone","fax","email"].includes(key)) {
          const type = key === "email" ? "EMAIL" : "PHONE";
          fields[key] = text.match(new RegExp(`CARD${type}\\d+`))?.[0] || "";
        } else {
          fields[key] = value;
        }
      }
      const uncertain = mockCalls === 5 ? ["name"] : [];
      return r.fulfill({json:{fields, uncertain},headers:{"access-control-allow-origin":"*"}});
    });
  }
  await page.goto(`${base}/${folder}/`);
  await page.waitForFunction(() => Boolean(window.Tesseract && window.XLSX));
  await page.selectOption("#language",language);
  if (withAi) {
    await page.check("#aiEnabled");
    await page.fill("#aiAccessCode", liveEndpoint ? process.env.CARD_AI_ACCESS_CODE : "synthetic-test");
  }
  await page.locator("#fileInput").setInputFiles([...images].reverse());
  const start = performance.now();
  await page.click("#scanBtn");
  await page.waitForFunction(() => document.querySelector("#progressPercent").textContent === "100%" && !document.querySelector("#scanBtn").disabled, { }, {timeout:120000});
  const elapsedMs = Math.round(performance.now()-start);
  const results = await page.locator("#resultBody tr").evaluateAll(rows => rows.map(tr => Object.fromEntries([...tr.querySelectorAll("td > .field-wrap")].map(el => [el.parentElement.className.replace("column-",""),el.firstElementChild.value]))));
  await writeFile(join(fixtureDirectory, `${label}-raw.json`),JSON.stringify(results,null,2));
  const failures = results.filter(row => !row.rawText || row.rawText.startsWith("辨識失敗")).length;
  assert.deepEqual(results.map(x=>x.filename),["001.png","002.png","003.png","004.png","005.png"]);
  let matches = 0, checks = 0;
  const missed = [];
  results.forEach((row,i) => Object.entries(expected[i]).forEach(([key,value]) => {
    checks++;
    if (comparable(row[key]) === comparable(value)) matches++;
    else missed.push([i+1,key,row[key]]);
  }));
  const rowStatuses = folder === "baseline" ? [] : await page.locator(".row-status").allTextContents();
  output[label] = {elapsedMs, failures, matches, checks, missed, rowStatuses};
  if (withAi && !liveEndpoint) {
    await page.locator(".column-name .confirm-field").last().click();
    assert.equal(await page.locator("tr").last().locator(".column-name .confirm-field").count(),0);
    const pending = page.waitForEvent("download");
    await page.click("#exportBtn");
    const download = await pending;
    const path = await download.path();
    const data = await readFile(path);
    const exported = await page.evaluate(bytes => {
      const wb = XLSX.read(new Uint8Array(bytes));
      if (wb.SheetNames.length !== 1 || wb.SheetNames[0] !== "camcard_excel") {
        throw new Error("Expected the template worksheet");
      }
      return XLSX.utils.sheet_to_json(wb.Sheets.camcard_excel, {header:1});
    }, [...data]);
    assert.deepEqual(exported[0], [
      "姓名", "姓氏", "名字", "公司", "部門", "職位", "手機1", "手機2",
      "電話1", "電話2", "傳真1", "傳真2", "郵箱1", "郵箱2", "地址:國家", "省", "城市",
      "街道1", "街道2", "郵政編碼", "網址", "生日(YYYY-MM-DD)", "紀念日(YYYY-MM-DD)",
      "備註(其他內容可通過備註導入)"
    ]);
    assert.ok(exported[5][23].includes(results[4].rawText));
    assert.ok(exported[5][23].includes(results[4].filename));
    await page.setViewportSize({width:390,height:844});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),390);
    await page.unroute("https://worker.example.test/api/enhance");
    let fallbackCalls=0;
    await page.route("https://worker.example.test/api/enhance", r => {
      fallbackCalls++;
      return r.fulfill({status:429,headers:{"access-control-allow-origin":"*"}});
    });
    await page.click("#clearBtn");
    await page.selectOption("#language","eng");
    await page.locator("#fileInput").setInputFiles([images[2],join(fixtureDirectory, "fiction_6.png")]);
    await page.click("#scanBtn");
    await page.waitForFunction(() => document.querySelector("#progressPercent").textContent === "100%" && !document.querySelector("#scanBtn").disabled, {}, {timeout:120000});
    assert.equal(fallbackCalls,1);
    assert.equal(await page.getByText("已使用本機結果 · AI 用量或速率已達限制", {exact:true}).count(),1);
    assert.equal(await page.getByText("辨識失敗 · 無法辨識圖片或載入 OCR", {exact:true}).count(),1);
  } else if (!liveEndpoint && folder !== "baseline") {
    assert.equal(await page.locator("#aiEnabled").isDisabled(),true);
  }
  console.log(label, output[label]);
  await page.close();
}
try {
  await run("baseline","baseline","chi_tra+eng+kor",false);
  await run("upgradedLocal","business-card-ai","chi_tra+eng+kor",false);
  await run(process.env.CARD_AI_ENDPOINT ? "liveAI" : "mockAI","business-card-ai","chi_tra+eng+kor",true);
  console.log(JSON.stringify(output));
} finally {
  await browser.close();
}
