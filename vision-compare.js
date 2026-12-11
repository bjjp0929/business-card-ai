import { fields, maskContacts, mergeAnswer } from "./ai.js?v=5.3.1";
import { parseBusinessCard } from "./card-parser.js?v=5.3.1";
import { permitsPrintedSpan, printedSpans } from "./card-spacing.js?v=5.3.1";
import { visionCases } from "./vision-cases.js";

const identity = new Set(["name", "email", "mobile", "phone", "fax"]);
const compact = text => (text || "").normalize("NFC").replace(/\s/gu, "");

export function crossCheck(vision, local) {
  const review = [];
  const checked = {};
  for (const field of fields) {
    const candidate = vision.fields[field] || "";
    const localValue = local[field] || "";
    const contact = identity.has(field) && field !== "name";
    const neighboringFields = field === "name" ? [local.department, local.title].filter(Boolean) : [];
    const corroborated = candidate && (compact(candidate) === compact(localValue) ||
      (!contact && printedSpans(local.rawText, candidate, field === "address")
        .some(span => permitsPrintedSpan(span, neighboringFields))));
    checked[field] = corroborated ? candidate : "";
    if (!corroborated && (candidate || localValue)) review.push(field);
  }
  return { fields: checked, review };
}

async function callApi(path, body, access, timeout) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${access}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeout),
    credentials: "omit",
    cache: "no-store",
    redirect: "error"
  });
  if (!response.ok) {
    const output = await response.json().catch(() => ({}));
    throw new Error(output.error || (response.status === 504 ? "timeout" : "provider"));
  }
  return response.json();
}

async function timed(run) {
  const started = performance.now();
  try {
    return { ...await run(), elapsed: Math.round(performance.now() - started) };
  } catch (error) {
    return { error: error.name === "TimeoutError" ? "timeout" : error.message };
  }
}

export async function compareFixture(id, access) {
  if (!Object.hasOwn(visionCases, id)) throw new Error("fixture");
  const image = `./vision-${id}.png`;
  const visionTask = timed(() => callApi("/api/vision-demo", {fixture:id}, access, 100000));
  const localTask = timed(async () => {
    const worker = await Tesseract.createWorker(id === "mixed" ? "chi_tra+eng+kor+jpn" : "kor+eng", 1);
    try {
      const {data} = await worker.recognize(image);
      return parseBusinessCard(data.text, `${id}.png`);
    } finally {
      await worker.terminate();
    }
  });
  const textTask = localTask.then(local => timed(async () => {
    if (local.error) throw new Error("ocr");
    const masked = maskContacts(local.rawText);
    try {
      const answer = await callApi("/api/enhance", {text:masked.text}, access, 8000);
      const row = mergeAnswer(local, masked, answer);
      return { fields: row, review: row.review, neurons: answer.neurons };
    } catch (error) {
      return { fields: local, fallback: error.name === "TimeoutError" ? "timeout" : error.message };
    }
  }));
  const [local, vision, text] = await Promise.all([localTask, visionTask, textTask]);
  if (!local.error && !text.error) text.elapsed += local.elapsed;
  const hybrid = local.error || vision.error
    ? { error: local.error || vision.error, fields: local.error ? {} : local }
    : { ...crossCheck(vision, local), elapsed: Math.max(vision.elapsed, local.elapsed), neurons: vision.neurons };
  return {local, text, vision, hybrid};
}
