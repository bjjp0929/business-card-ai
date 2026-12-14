const korean = /^[\p{Script=Hangul}\s]+$/u;
const chinese = /^[\p{Script=Han}\s]+$/u;
const alphabeticName = /^[\p{Script=Latin}\p{M}][\p{Script=Latin}\p{M} .'’\-]*$/u;
const dualName = /^([\p{Script=Hangul}\s]+?)(?:\s*[|｜/·(（]\s*|\s+)([\p{Script=Latin}][^|｜/·(（]*?)[)）]?$/u;
const reversedName = /^([\p{Script=Latin}][^|｜/·(（]*?)(?:\s*[|｜/·(（]\s*|\s+)([\p{Script=Hangul}\s]+?)[)）]?$/u;

export function formatRecognizedName(value) {
  const name = value.trim();
  if (korean.test(name) || chinese.test(name)) return name.replace(/\s/gu, "");
  const hangulFirst = name.match(dualName);
  if (hangulFirst && alphabeticName.test(hangulFirst[2].trim())) return hangulFirst[1].replace(/\s/gu, "");
  const latinFirst = name.match(reversedName);
  if (latinFirst && alphabeticName.test(latinFirst[1].trim())) return latinFirst[2].replace(/\s/gu, "");
  return value;
}
