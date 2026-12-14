import { fields } from "./ai.js?v=5.3.1";

const maximumBytes = 4 * 1024 * 1024;

async function prepareForUpload(file) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("image_format");
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error("image_format"); });
  const canvas = document.createElement("canvas");
  try {
    const scale = Math.min(1, 2560 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d", {alpha:false});
    context.fillStyle = "#fff";
    context.fillRect(0,0,canvas.width,canvas.height);
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const encode = (type, quality) => new Promise(resolve => canvas.toBlob(resolve, type, quality));
    let image = await encode(file.type === "image/png" ? "image/png" : "image/jpeg", .95);
    if (!image || image.size > maximumBytes) image = await encode("image/jpeg", .92);
    if (!image || image.size > maximumBytes) throw new Error("too_long");
    return image;
  } finally {
    bitmap.close();
    canvas.width = canvas.height = 1;
  }
}

async function request(path, access, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      method: "POST", credentials: "omit", redirect: "error", cache: "no-store",
      referrerPolicy: "no-referrer", signal: AbortSignal.timeout(options.body ? 100000 : 8000),
      ...options, headers: {Authorization:`Bearer ${access}`, ...options.headers}
    });
  } catch (error) {
    throw new Error(error.name === "TimeoutError" ? "timeout" : "provider");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const error = new Error(data?.error || (response.status === 504 ? "timeout" : "provider"));
    error.retrySeconds = data?.retrySeconds;
    throw error;
  }
  return data;
}

export async function recognizeWithVision(file, filename, access) {
  const body = await prepareForUpload(file);
  const submit = () => request("/api/vision", access, {body, headers: {
    "Content-Type": body.type, "X-Vision-Consent": "1"
  }});
  let answer;
  try {
    answer = await submit();
  } catch (error) {
    if (error.message !== "burst" || !Number.isInteger(error.retrySeconds) ||
      error.retrySeconds < 1 || error.retrySeconds > 61) throw error;
    await new Promise(resolve => setTimeout(resolve, 1000 * error.retrySeconds));
    answer = await submit();
  }
  if (typeof answer.transcript !== "string" || !answer.fields) throw new Error("provider");
  const entries = fields.map(key => [key, typeof answer.fields[key] === "string" ? answer.fields[key] : ""]);
  const row = Object.fromEntries(entries);
  // Soft warnings never suppress a Vision candidate. Compare it with the same image's transcript, not Tesseract.
  const compact = value => value.normalize("NFC").replace(/\s/gu,"").toLowerCase();
  const printed = compact(answer.transcript);
  const critical = ["name", "mobile", "phone", "fax", "email", "department", "title"];
  const review = critical.filter(key => row[key] ? !printed.includes(compact(row[key])) : key === "name");
  return { ...row, filename, rawText:answer.transcript, vision:true, review };
}

export const fetchVisionUsage = access => request("/api/usage", access);
