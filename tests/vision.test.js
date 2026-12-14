import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import handler from "../worker/handler.js";
import { parseVisionAnswer, visionModel } from "../worker/vision.js";

const origin = "https://beta.example.test";
const access = "a".repeat(40);
const answer = { choices: [{finish_reason:"stop", message:{content:
  "TRANSCRIPT\n윤가람 수석 연구원\nFIELDS\nname: 윤가람\ntitle: 수석 연구원"
}}], usage:{neurons:6.5,prompt_tokens:300,completion_tokens:120} };

test("protected Vision route requires consent, checks image bytes and uses stateless Gemma", async () => {
  const sample = await readFile(new URL("./vision-fixtures/vision-bilingual.png", import.meta.url));
  const budgetEvents = [];
  let calls = 0;
  const env = { ALLOWED_ORIGIN: origin, AI_ACCESS_CODE: access, ENABLE_CLOUD_AI: "true",
    AI_BUDGET:{getByName:()=>({ fetch:async (url, init)=> {
      budgetEvents.push([new URL(url).pathname, init?.body]);
      return new Response(null,{status:204});
    } })},
    AI:{run: async (model, input) => {
      calls++;
      assert.equal(model, visionModel);
      assert.equal(input.store, false);
      assert.equal(input.messages[0].content[0].image_url.url, `data:image/png;base64,${sample.toString("base64")}`);
      return answer;
    }}
  };
  const send = (body, headers = {}) => handler.fetch(new Request(origin + "/api/vision", {
    method:"POST", body, headers:{ Origin:origin, Authorization:`Bearer ${access}`, "Content-Type":"image/png", ...headers }
  }), env);
  assert.equal((await send(sample)).status,403);
  assert.equal((await send(sample, {"X-Vision-Consent":"1",Authorization:"Bearer wrong"})).status,401);
  assert.equal((await send("not an image", {"X-Vision-Consent":"1"})).status,400);
  assert.equal((await send(sample, {"X-Vision-Consent":"1","Content-Length":String(5*1024*1024)})).status,413);
  assert.equal(calls,0);
  assert.equal(budgetEvents.length,0);
  const valid = await send(sample, {"X-Vision-Consent":"1"});
  assert.equal(valid.status,200);
  assert.equal(valid.headers.get("Cache-Control"),"no-store");
  assert.equal((await valid.json()).fields.name,"윤가람");
  assert.equal(calls,1);
  assert.deepEqual(budgetEvents.map(([path])=>path),["/reserve","/record"]);
  assert.deepEqual(Object.keys(JSON.parse(budgetEvents[1][1])),["day","neurons"]);
});

test("Vision parser preserves Korean text and fails on incomplete or empty fields", () => {
  const result = parseVisionAnswer(answer);
  assert.equal(result.neurons, 6.5);
  assert.equal(result.fields.title, "수석 연구원");
  assert.throws(() => parseVisionAnswer({choices:[{...answer.choices[0],finish_reason:"length"}]}));
  assert.throws(() => parseVisionAnswer({choices:[{finish_reason:"stop",message:{content:"TRANSCRIPT\nUnreadable\nFIELDS"}}]}));
});
