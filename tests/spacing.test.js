import assert from "node:assert/strict";
import { test } from "node:test";
import { fields, maskContacts, mergeAnswer } from "../ai.js";
import { parseBusinessCard } from "../card-parser.js";
import { cards } from "./spacing-fixtures.js";

function proposal(values) {
  return { fields: Object.fromEntries(fields.map(key=>[key,values[key] ?? ""])), uncertain: [] };
}

test("local spacing repairs synthetic multilingual cards without changing the original OCR",()=>{
  for (const {label,raw,expected} of cards.filter(card=>card.label!=="ko-unlisted-roles")) {
    const row = parseBusinessCard(raw,"fiction.png");
    assert.equal(row.rawText,raw,label);
    for (const [key,value] of Object.entries(expected)) assert.equal(row[key],value,`${label} ${key}`);
  }
});

test("AI can split Hangul roles unknown to the local rule list without inventing glyphs",()=>{
  const {raw,expected} = cards.find(card=>card.label==="ko-unlisted-roles");
  const local = parseBusinessCard(raw,"fiction.png");
  const masked = maskContacts(raw);
  const result = mergeAnswer(local,masked,proposal({...expected,address:"인천광역시 연수구 아트센터대로 CARDPHONE1"}));
  for (const [key,value] of Object.entries(expected)) assert.equal(result[key],value,key);
  assert.equal(result.rawText,raw);
});

test("Latin boundaries can be restored next to verified roles and formal company spelling stays printed",()=>{
  const {raw,expected} = cards.find(card=>card.label==="en-camel-case");
  const masked = maskContacts(raw);
  const result = mergeAnswer(parseBusinessCard(raw,"fiction.png"),masked,proposal({
    ...expected,company:"FauxLabs LLC",email:"CARDEMAIL1",website:"CARDWEB2"
  }));
  assert.equal(result.name,expected.name);
  assert.equal(result.title,expected.title);
  assert.equal(result.company,expected.company);
  assert.equal(result.email,expected.email);
  assert.equal(result.website,expected.website);
});

test("printed evidence rejects fabricated letters, truncated names, and joining unrelated lines",()=>{
  const raw = "Faux Labs LLC\nJoanne Faux\nSales\nMarketing\nKim 민수";
  const local = {rawText:raw,name:"Joanne Faux",title:"",department:""};
  const result = mergeAnswer(local,maskContacts(raw),proposal({
    name:"anne Faux",company:"Fox Labs LLC",department:"Sales Marketing",title:"Sales Consultant"
  }));
  assert.equal(result.name,"Joanne Faux");
  assert.deepEqual(new Set(result.review),new Set(["name","company","department","title"]));
});

test("contact masking fixes only contact punctuation spacing and preserves spelling",()=>{
  const masked = maskContacts("Email: Kim . JS @ Moonlight . test\nWeb: https : / / www . Moonlight . test / Team\nBlue Orbit Studio");
  assert.equal(masked.text,"Email: CARDEMAIL1\nWeb: CARDWEB2\nBlue Orbit Studio");
  assert.equal(masked.contacts.get("CARDEMAIL1").value,"Kim.JS@Moonlight.test");
  assert.equal(masked.contacts.get("CARDWEB2").value,"https://www.Moonlight.test/Team");
});

test("AI cannot undo a deterministic spacing repair, swap the adjacent role, or shorten an evidenced address",()=>{
  const card = cards.find(item=>item.label==="en-camel-case");
  const local = parseBusinessCard(card.raw+"\n12 Fiction Street, Taipei","fiction.png");
  const masked = maskContacts(local.rawText);
  const result = mergeAnswer(local,masked,proposal({
    name:"MorganFaux", title:"Marketing Department", address:"Fiction Street, Taipei"
  }));
  assert.equal(result.name,"Morgan Faux");
  assert.equal(result.title,"Sales Manager");
  assert.equal(result.address,"12 Fiction Street, Taipei");
  assert.ok(result.review.includes("title"));
  assert.ok(result.review.includes("address"));
});


test("AI respects locally confirmed spacing for short Han and Hangul names",()=>{
  const {raw} = cards.find(item=>item.label==="zh-printed-brand");
  const local = parseBusinessCard(raw,"fiction.png");
  const result = mergeAnswer(local,maskContacts(raw),proposal({name:"林 曉 星"}));
  assert.equal(result.name,"林曉星");
  assert.equal(result.rawText,raw);
});

test("recognized Korean names take priority over other printed names", () => {
  const variants = [
    "尹星河\nGaram Yun\n윤 가 람",
    "Garam Yun (윤가람)",
    "윤가람 | Garam Yun",
    "尹星河\n해외영업팀과장윤가람"
  ];
  for (const names of variants) {
    const raw = `별빛테크 주식회사\n${names}\ngaram@example.test`;
    const row = parseBusinessCard(raw, "fiction.png");
    assert.equal(row.name, "윤가람", names);
    const result = mergeAnswer(row, maskContacts(raw), proposal({ name: "Garam Yun" }));
    assert.equal(result.name, "윤가람", names);
  }
  assert.equal(parseBusinessCard("별빛테크 주식회사\nGaram Yun", "fiction.png").name, "Garam Yun");
});
