import { hasRoleEnding, isKoreanName, isShortenedAddress, normalizeContactSpacing, normalizeRoleSpacing, permitsPrintedSpan, printedSpans } from "./card-spacing.js?v=5.3.1";

export const fields = [
  "name", "mobile", "phone", "fax", "email", "company", "department", "title",
  "companyEnglish", "website", "postalCode", "address"
];

export const maxOcrChars = 1600;
export const maxOutputTokens = 900;
const phoneFields = new Set(["phone", "mobile", "fax"]);
const placeholder = /CARD(?:EMAIL|PHONE|WEB)\d+/gi;

export function maskContacts(raw) {
  const contacts = new Map();
  let text = normalizeContactSpacing(raw.normalize("NFKC")).replace(placeholder, "[REDACTED]");
  const mask = (kind, value) => {
    const token = `CARD${kind}${contacts.size + 1}`;
    contacts.set(token, { kind, value });
    return token;
  };

  // URLs can contain credentials or phone numbers in their path. Treat each as one contact.
  text = text.replace(/(?:https?:\/\/|www\.)[^\s<>]+|[\p{L}\d.!#$%&'*+/=?^_`{|}~\-]+[^\S\n\r]*@[^\S\n\r]*[\p{L}\d.-]+|(?:[\p{L}\d-]+\.)+(?:[\p{L}]{2,}|xn--[\w-]+)(?:[/?#][^\s<>]*)?/giu,
    value => mask(/^(?:https?:\/\/|www\.)/i.test(value) || !value.includes("@") ? "WEB" : "EMAIL", value));
  text = text.replace(/CARD(?:EMAIL|WEB)\d+|(?:\+?\(?\d[\d\t ()./‐‑–-]*\d|\d)(?:[^\S\n\r]*(?:ext\.?|x|分機|內線|内線|내선|#)[^\S\n\r]*\d+)?/giu, value => {
    // Mask even short digit runs, including broken phone fragments and address numbers.
    return contacts.has(value) ? value : mask("PHONE", value);
  });
  return { text, contacts };
}

export function validateAnswer(data) {
  if (!data || !data.fields || typeof data.fields !== "object" ||
      Object.keys(data.fields).length !== fields.length ||
      !fields.every(key => Object.hasOwn(data.fields, key) &&
        typeof data.fields[key] === "string" && data.fields[key].length <= 350) ||
      !Array.isArray(data.uncertain) || data.uncertain.length > fields.length ||
      !data.uncertain.every(key => fields.includes(key))) {
    throw new Error("invalid_response");
  }
  return data;
}

// Permit only known, visually confusable OCR errors in printed titles.
const titleRepairs = new Map([
  ["Manuger", "Manager"], ["Managcr", "Manager"], ["Engincer", "Engineer"],
  ["Presldent", "President"]
]);

export function mergeAnswer(local, masked, answer) {
  const { fields: proposed, uncertain } = validateAnswer(answer);
  const row = { ...local };
  const review = new Set([...(local.review || []),...uncertain]);
  const identityFields = new Set(["name", "company", "companyEnglish"]);
  const neighborsFor = key => ["name", "department", "title"].filter(field => {
    if (field === key || !proposed[field]?.trim() || review.has(field)) return false;
    if (field !== "name") return hasRoleEnding(field, proposed[field]);
    // A neighboring name can justify a split only when the other field has a recognizable role ending.
    return (key === "title" || key === "department") && hasRoleEnding(key, proposed[key]);
  }).map(field => proposed[field]);

  for (const key of fields) {
    const value = proposed[key].trim();
    if (!value) {
      if (local[key]) review.add(key);
      continue;
    }
    if (review.has(key)) continue;
    if (key === "name" && isKoreanName(local.name || "") && !isKoreanName(value)) {
      review.add(key);
      continue;
    }
    if (local.spacingVerified?.includes(key)) {
      // Preserve the explicit role split or unambiguous name spacing computed locally.
      if (value.replace(/\s/gu,"") !== local[key].replace(/\s/gu,"")) review.add(key);
      continue;
    }

    const kind = phoneFields.has(key) || key === "postalCode" ? "PHONE" :
      key === "email" ? "EMAIL" : key === "website" ? "WEB" : null;
    if (kind) {
      const tokens = value.split(/\s*\/\s*/);
      const entries = tokens.map(token => masked.contacts.get(token.toUpperCase()));
      if (entries.every(entry => entry?.kind === kind) &&
          (key !== "postalCode" || (entries.length === 1 && /^\d{5}$/.test(entries[0].value))) &&
          (!phoneFields.has(key) || entries.every(entry => entry.value.replace(/\D/g, "").length >= 7))) {
        row[key] = [...new Set(entries.map(entry => entry.value))].join(" / ");
      } else {
        review.add(key);
      }
      continue;
    }

    const neighbors = neighborsFor(key);
    const span = printedSpans(masked.text, value, key === "address")
      .find(match => permitsPrintedSpan(match, neighbors));
    const originalSpan = identityFields.has(key) && span && printedSpans(local.recognitionText ?? local.rawText, value)
      .find(match => permitsPrintedSpan(match, neighbors));
    const knownTitleRepair = key === "title" && [...titleRepairs].some(([typo, fixed]) =>
      value === fixed && masked.text.split(/\s+/).includes(typo));
    let groundedValue = value;
    if (key === "company" || key === "companyEnglish") {
      groundedValue = originalSpan?.printed || span?.printed || value;
    } else if (key === "name" && /^[\p{Script=Han}\p{Script=Hangul}]{2,4}$/u.test(local.name || "") &&
      value.replace(/\s/gu,"") === local.name) {
      groundedValue = local.name;
    } else if (key === "name" && originalSpan &&
      originalSpan.printed.replace(/\s/gu, "") !== value.replace(/\s/gu, "")) {
      // Keep exact printed glyphs when compatibility normalization changed the spelling.
      groundedValue = originalSpan.printed;
    } else if (key === "title" || key === "department") {
      groundedValue = normalizeRoleSpacing(key, value);
    }
    const restored = groundedValue.replace(placeholder, token => {
      const entry = masked.contacts.get(token.toUpperCase());
      return key === "address" && entry?.kind === "PHONE" ? entry.value : token;
    });
    if ((span || knownTitleRepair) && !restored.match(placeholder) && (key === "address" || !/\d/.test(restored))) {
      if (key === "address" && isShortenedAddress(local.address,restored,local.recognitionText ?? local.rawText)) review.add(key);
      else row[key] = restored;
    } else {
      review.add(key);
    }
  }

  return { ...row, review: [...review] };
}

export function configuredEndpoint(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.pathname === "/api/enhance" &&
      !url.username && !url.password && !url.search && !url.hash ? url.href : "";
  } catch {
    return "";
  }
}

export async function enhanceRow(row, endpoint, accessCode, timeout = 8000) {
  const masked = maskContacts(row.recognitionText ?? row.rawText);
  if (masked.text.length > maxOcrChars) throw new Error("too_long");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${accessCode}` },
      body: JSON.stringify({ text: masked.text }),
      signal: controller.signal,
      redirect: "error",
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer"
    });
    if (!response.ok) {
      const code = { 401: "access", 403: "access", 429: "limit", 504: "timeout", 502: "provider" }[response.status];
      throw new Error(code || "unavailable");
    }
    return mergeAnswer(row, masked, await response.json());
  } catch (error) {
    if (controller.signal.aborted) throw new Error("timeout");
    if (error instanceof TypeError) throw new Error("unavailable");
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
