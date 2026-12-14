import assert from "node:assert/strict";
import { test } from "node:test";
import { enhanceRow, fields, maskContacts, mergeAnswer } from "../ai.js";
import worker, { UsageBudget, model, readAnswer } from "../worker/handler.js";
import { DatabaseSync } from "node:sqlite";

const answer = (fieldsWithValues = {}, uncertain = []) => ({
  fields: { ...Object.fromEntries(fields.map(key => [key, ""])), ...fieldsWithValues },
  uncertain
});
const rawText = "虛構 林曉星\nFiction Lab 株式会社\n대표이사\nTEL +886 (02) 5550-0100\nFAX 02-5550-0200\nstar@example.test\nhttps://example.test/demo?q=123\n〒06120 架空市";
const local = { filename: "001.png", rawText, company: "Fiction Lab 株式会社", name: "虛構", title: "대표이사" };

test("masking removes contact and numeric values and keeps language and line breaks", () => {
  const masked = maskContacts(rawText);
  assert.equal(masked.text.split("\n").length, rawText.split("\n").length);
  for (const contact of ["5550", "star@", "example.test", "06120"]) assert.ok(!masked.text.includes(contact));
  assert.match(masked.text, /林曉星\nFiction Lab 株式会社\n대표이사\nTEL CARDPHONE/);
  assert.equal(masked.contacts.get("CARDEMAIL1").value, "star@example.test");
  const ocrNoise = maskContacts("０２－５５５０－０１００ ext. １２\nfoo ＠ example.test\nhttps://example.test/u?a=23&b=45\n12 3\nCARDPHONE99");
  assert.equal(ocrNoise.text, "CARDPHONE3\nCARDEMAIL1\nCARDWEB2\nCARDPHONE4\n[REDACTED]");
});

test("merge restores known contacts, leaves raw text intact and flags invented values", () => {
  const result = mergeAnswer(local, maskContacts(rawText), answer({
    name: "林曉星", company: "Fiction Lab 株式会社", title: "대표이사",
    phone: "CARDPHONE3", fax: "CARDPHONE4", email: "CARDEMAIL1", website: "CARDWEB2",
    address: "〒CARDPHONE5 架空市", postalCode: "CARDPHONE5", department: "Imagined Marketing",
    companyEnglish: "Fiction Lab", mobile: "CARDPHONE99"
  }));
  const contacts = maskContacts(rawText).contacts;
  assert.equal(contacts.get("CARDPHONE3")?.value, "+886 (02) 5550-0100");
  assert.equal(result.name, "林曉星");
  assert.equal(result.phone, "+886 (02) 5550-0100");
  assert.equal(result.fax, "02-5550-0200");
  assert.equal(result.postalCode, "06120");
  assert.equal(result.rawText, rawText);
  assert.deepEqual(result.review.sort(), ["department", "mobile"]);
});

test("uncertain values retain the local candidate and allow specific evidenced title repairs", () => {
  const source = { rawText: "Managcr\n李 由美", name: "李由美", title: "Managcr" };
  const result = mergeAnswer(source, maskContacts(source.rawText), answer({ title: "Manager", name: "由美" }, ["name"]));
  assert.equal(result.name, "李由美");
  assert.equal(result.title, "Manager");
  assert.deepEqual(result.review, ["name"]);
  assert.throws(() => readAnswer({ response: "not JSON" }));
  assert.throws(() => readAnswer({ response: '{"fields":{},"uncertain":[]}' }), /invalid_response/);
  assert.throws(() => readAnswer({ choices: [{ finish_reason: "length", message: { content: "{}" } }] }), /invalid_response/);
});

const origin = "https://staging.example.test";
const secret = "synthetic-access-code-for-worker-tests-only";
const request = (text, headers = {}) => new Request("https://worker.example.test/api/enhance", {
  method: "POST",
  headers: { Origin: origin, Authorization: `Bearer ${secret}`, "Content-Type": "application/json", ...headers },
  body: JSON.stringify({ text })
});

test("Worker validates request, access and origin before reserving quota", async () => {
  let calls = 0;
  const env = {
    ALLOWED_ORIGIN: origin, ENABLE_CLOUD_AI: "true", AI_ACCESS_CODE: secret,
    AI_BUDGET: { getByName: () => ({ fetch: async () => new Response(null, { status: 204 }) }) },
    AI: { run: async (id, input) => {
      calls++;
      assert.equal(id, model);
      assert.equal(input.response_format.type, "json_schema");
      assert.equal(input.messages[1].content, maskContacts(rawText).text);
      return { response: answer({ name: "林曉星" }) };
    } }
  };
  const masked = maskContacts(rawText).text;
  assert.equal((await worker.fetch(request(masked), { ...env, ENABLE_CLOUD_AI: "false" })).status, 503);
  assert.equal((await worker.fetch(request(masked, { Origin: "https://other.test" }), env)).status, 403);
  assert.equal((await worker.fetch(request(masked, { Authorization: "Bearer wrong" }), env)).status, 401);
  assert.equal((await worker.fetch(request(rawText), env)).status, 400);
  assert.equal((await worker.fetch(request("x".repeat(9000)), env)).status, 400);

  const response = await worker.fetch(request(masked), env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), origin);
  assert.equal((await response.json()).fields.name, "林曉星");
  assert.equal(calls, 1);

  const exhausted = { ...env, AI_BUDGET: { getByName: () => ({ fetch: async () => new Response(null, { status: 429 }) }) } };
  assert.equal((await worker.fetch(request(masked), exhausted)).status, 429);
  assert.equal(calls, 1);
  const providerLimit = { ...env, AI: { run: async () => { throw new Error("3036"); } } };
  assert.equal((await worker.fetch(request(masked), providerLimit)).status, 429);
  const providerFailure = { ...env, AI: { run: async () => { throw new Error(rawText); } } };
  const failure = await worker.fetch(request(masked), providerFailure);
  assert.equal(failure.status, 502);
  assert.deepEqual(await failure.json(), { error: "provider" });
});

test("quota is atomic, limited by minute and day and resets at UTC midnight", async (context) => {
  const db = new DatabaseSync(":memory:");
  const storage = { sql: { exec(sql, ...params) {
    const results = db.prepare(sql).all(...params);
    return { toArray: () => results };
  } } };
  const now = context.mock.method(Date, "now", () => 0);
  const budget = new UsageBudget(storage.sql);
  for (let index = 0; index < 8; index++) assert.equal((await budget.fetch()).status, 204);
  assert.equal((await budget.fetch()).status, 429);
  let accepted = 8;
  for (let minute = 1; minute < 14; minute++) {
    now.mock.mockImplementation(() => minute * 60000);
    for (let index = 0; index < 8; index++) accepted += Number((await budget.fetch()).status === 204);
  }
  assert.equal(accepted, 100);
  now.mock.mockImplementation(() => 86400000);
  assert.equal((await budget.fetch()).status, 204);
  db.close();
});

test("browser does not upload raw data, handles quota and aborts stalled requests", async (context) => {
  const opts = { endpoint: "https://worker.example.test/api/enhance", code: secret };
  const stub = context.mock.method(globalThis, "fetch", async (_, options) => {
    assert.deepEqual(JSON.parse(options.body), { text: maskContacts(rawText).text });
    return new Response(null, { status: 429 });
  });
  await assert.rejects(enhanceRow(local, opts.endpoint, opts.code), /limit/);
  stub.mock.mockImplementation(async () => { throw new TypeError("Failed to fetch"); });
  await assert.rejects(enhanceRow(local, opts.endpoint, opts.code), /unavailable/);
  stub.mock.mockImplementation(async (_, { signal }) => new Promise((_, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason));
  }));
  await assert.rejects(enhanceRow(local, opts.endpoint, opts.code, 2), /timeout/);
});
