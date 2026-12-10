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
  let text = raw.normalize("NFKC").replace(placeholder, "[REDACTED]");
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

function comparisonText(value) {
  return value.normalize("NFKC").toLowerCase().replace(/[\s\p{P}]/gu, "");
}

// Permit only known, visually confusable OCR errors in printed titles.
const titleRepairs = new Map([
  ["Manuger", "Manager"], ["Managcr", "Manager"], ["Engincer", "Engineer"],
  ["Presldent", "President"]
]);

export function mergeAnswer(local, masked, answer) {
  const { fields: proposed, uncertain } = validateAnswer(answer);
  const row = { ...local };
  const review = new Set(uncertain);
  const evidence = comparisonText(masked.text);

  for (const key of fields) {
    const value = proposed[key].trim();
    if (!value) {
      if (local[key]) review.add(key);
      continue;
    }
    if (review.has(key)) continue;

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

    const normalized = comparisonText(value);
    const source = key === "title" && [...titleRepairs].find(([typo, fixed]) =>
      value === fixed && masked.text.split(/\s+/).includes(typo));
    const matchesSource = normalized.length > 0 && evidence.includes(normalized);
    const restored = value.replace(placeholder, token => {
      const entry = masked.contacts.get(token.toUpperCase());
      return key === "address" && entry?.kind === "PHONE" ? entry.value : token;
    });
    if ((matchesSource || source) && !restored.match(placeholder) && (key === "address" || !/\d/.test(restored))) {
      row[key] = restored;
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
  const masked = maskContacts(row.rawText);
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
