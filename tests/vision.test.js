import assert from "node:assert/strict";
import { test } from "node:test";
import handler from "../worker/handler.js";
import { parseVisionAnswer } from "../worker/vision.js";
import { crossCheck } from "../vision-compare.js";

test("Vision route allows only the identifier of an installed synthetic fixture", async () => {
  const origin = "https://beta.example.test";
  const access = "a".repeat(40);
  const env = { ALLOWED_ORIGIN: origin, AI_ACCESS_CODE: access, ENABLE_CLOUD_AI: "true", ASSETS: {} };
  for (const body of [{fixture:"other"}, {fixture:"kr-clean",text:"extra"}, {image:"example"}]) {
    const result = await handler.fetch(new Request(origin + "/api/vision-demo", {
      method: "POST",
      headers: { Origin: origin, Authorization: `Bearer ${access}`, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }), env);
    assert.equal(result.status, 400);
  }
});

test("Vision parser and hybrid preserve Hangul evidence and flag unsupported names", () => {
  const input = { choices: [{finish_reason:"stop", message:{content:
    "TRANSCRIPT\n윤가람 수석 연구원\nFIELDS\nname: 윤가람\ntitle: 수석 연구원\nemail: fiction@example.test"
  }}], usage:{neurons:6.5} };
  const vision = parseVisionAnswer(input);
  assert.equal(vision.neurons, 6.5);
  const supported = crossCheck(vision, {rawText:"윤 가 람 수석연구원",name:"",title:"수석 연구원"});
  assert.equal(supported.fields.name, "윤가람");
  assert.deepEqual(supported.review, ["email"]);
  const conflict = crossCheck(vision, {rawText:"윤가름\n수석 연구원",name:"윤가름",title:"수석 연구원"});
  assert.equal(conflict.fields.name, "");
  assert.ok(conflict.review.includes("name"));
  assert.throws(() => parseVisionAnswer({choices:[{...input.choices[0],finish_reason:"length"}]}));
});
