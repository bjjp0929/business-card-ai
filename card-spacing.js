const horizontal = "[ \\t]*";
const tld = "(?:com|net|org|edu|gov|mil|biz|info|io|ai|co|kr|tw|jp|uk|de|fr|au|us|hk|sg|ca|test)";
const dot = `${horizontal}[.．]${horizontal}`;
const domain = `[\\p{L}\\d-]+(?:${dot}[\\p{L}\\d-]+)*${dot}${tld}(?![\\p{L}\\d-])`;
const mailbox = "[\\p{L}\\d_%+!#$&'*=?^_\x60{|}~-]+";
const spacedEmail = new RegExp(`${mailbox}(?:${dot}${mailbox})*${horizontal}[@＠]${horizontal}${domain}`, "giu");
const spacedWeb = new RegExp(`(?:https?${horizontal}[:：]${horizontal}[/／]${horizontal}[/／]${horizontal}|www${dot})${domain}(?:${horizontal}[/／]${horizontal}[a-z\\d][^\\s<>]*)?`, "giu");

function compactContact(value) {
  return value.replace(/[ \t]/g, "").replace(/[＠．：／]/g, char => char.normalize("NFKC"));
}

export function normalizeContactSpacing(text) {
  // Only remove spaces inside a recognizable contact, never in adjacent labels or prose.
  return text.replace(spacedWeb, compactContact).replace(spacedEmail, compactContact);
}

const koreanTitles = [
  "대표이사", "공동대표", "부대표", "대표", "회장", "사장", "부사장",
  "전무이사", "상무이사", "전무", "상무", "이사", "본부장", "실장",
  "팀장", "부장", "차장", "과장", "대리", "주임", "사원", "매니저",
  "수석 연구원", "책임 연구원", "선임 연구원", "연구원", "책임 매니저", "총괄 책임자", "영업 이사"
];
const koreanDepartments = [
  "해외영업팀", "국내영업팀", "글로벌영업팀", "영업팀", "영업부", "해외사업부",
  "글로벌사업부", "연구개발팀", "연구개발부", "연구개발본부", "기술개발팀",
  "경영지원팀", "경영지원부", "인사팀", "인사부", "재무팀", "마케팅팀",
  "상품기획팀", "상품기획부", "고객지원팀", "고객서비스팀", "디자인팀",
  "전략기획팀", "사업기획팀", "사업개발팀", "개발팀", "품질관리팀"
];
const otherTitles = [
  "董事長", "總經理", "副總經理", "副經理", "經理", "專案經理", "執行長", "業務經理",
  "代表取締役", "取締役", "営業部長", "営業課長",
  "Sales Manager", "General Manager", "Marketing Manager", "Product Manager",
  "Creative Director", "Sales Director", "Account Manager", "Software Engineer", "Chief Executive Officer"
];
const otherDepartments = [
  "業務部", "研發部", "人資部", "行銷部", "國際業務部", "営業部", "開発部", "人事部",
  "Sales Department", "Marketing Department", "Research Department", "Sales Team"
];

const compact = value => value.normalize("NFKC").replace(/\s/gu, "");
const roleKey = text => compact(text).toLowerCase();
const indexTerms = values => new Map(values.map(value => [roleKey(value), value]));
const titleTerms = indexTerms([...koreanTitles, ...otherTitles]);
const departmentTerms = indexTerms([...koreanDepartments, ...otherDepartments]);
const titlePatterns = koreanTitles.map(compact).sort((a,b)=>b.length-a.length).join("|");
const departmentPatterns = koreanDepartments.slice().sort((a,b)=>b.length-a.length).join("|");
const familyNames = [
  "남궁", "황보", "제갈", "선우", "사공", "서문", "독고", "동방", "김", "이", "박", "최", "정", "강", "조",
  "윤", "장", "임", "한", "오", "서", "신", "권", "황", "안", "송", "류", "유", "전", "홍",
  "고", "문", "양", "손", "배", "백", "허", "노", "남", "심", "하", "곽", "성", "차", "주",
  "우", "구", "민", "진", "지", "엄", "원", "채", "천", "방", "공", "현", "함", "변", "염",
  "여", "추", "도", "소", "석", "선", "설", "마", "길", "연", "위", "표", "명", "기", "반",
  "왕", "금", "옥", "육", "인", "맹", "제", "모", "탁", "국", "어", "은", "편", "용",
];
const rolePatterns = { title: titlePatterns, department: departmentPatterns, name: `(?:${familyNames.join("|")})[가-힣]{1,3}` };
const partyLines = [
  ["department","title","name"], ["department","name","title"],
  ["name","department","title"], ["title","name","department"],
  ["name","title","department"], ["title","department","name"],
  ["title","name"], ["name","title"], ["department","title"], ["title","department"]
].map(order => [order, new RegExp(`^${order.map(key=>`(${rolePatterns[key]})`).join("")}$`, "u")]);

function restoreWordBoundaries(value, template) {
  const characters = [...value.replace(/\s/gu, "")];
  let i = 0;
  return [...template].map(char => char === " " ? " " : characters[i++]).join("");
}

export function normalizeRoleSpacing(field, value) {
  const standard = (field === "title" ? titleTerms : departmentTerms).get(roleKey(value));
  return standard ? restoreWordBoundaries(value, standard) : value;
}

export function isKnownRole(field, value) {
  return (field === "title" ? titleTerms : departmentTerms).has(roleKey(value));
}

export function hasRoleEnding(field, value) {
  if (isKnownRole(field, value)) return true;
  const key = compact(value);
  if (field === "department") {
    return /^.{2,}(?:팀|본부|사업부|부문|부서|센터|실|部|課|處|組|中心|Department|Division|Team|Office)$/iu.test(key);
  }
  return /^.{2,}(?:팀장|부장|실장|센터장|책임자|연구원|위원|고문|대표|部長|課長|主任|經理|顧問|Manager|Director|Officer|Engineer|Consultant)$/iu.test(key);
}

export function isKoreanName(value) {
  return /^[가-힣]{2,5}$/u.test(value.replace(/\s/gu, ""));
}

function splitKoreanRoles(line) {
  if (!/^[가-힣\s|/:：]+$/u.test(line) || /주\s*식\s*회\s*사|법\s*인/u.test(line)) return null;
  const joined = line.replace(/[\s|/:：]/gu, "");
  if (isKnownRole("title", joined) || isKnownRole("department", joined)) return null;

  const candidates = partyLines.flatMap(([order, pattern]) => {
    const match = joined.match(pattern);
    if (!match) return [];
    const parts = match.slice(1);
    // A two-role match must not reinterpret a known title or department as a name.
    if (order.includes("name") && parts.some((part,i)=>order[i]==="name" &&
      (isKnownRole("title",part) || isKnownRole("department",part)))) return [];
    return [Object.fromEntries(order.map((key,i)=>[key,key==="name"?parts[i]:normalizeRoleSpacing(key,parts[i])]))];
  });
  const mostFields = Math.max(0, ...candidates.map(candidate=>Object.keys(candidate).length));
  const best = candidates.filter(candidate=>Object.keys(candidate).length===mostFields);
  if (best.length!==1) return null;
  return best[0];
}

const englishSuffixes = otherTitles.filter(title=>/^[A-Z]/.test(title)).sort((a,b)=>b.length-a.length);
function splitEnglishNameAndTitle(line) {
  // CamelCase boundaries are only a cue when there are exactly two name words and a known role.
  if (!/^[A-Za-z]+$/.test(line)) return null;
  for (const title of englishSuffixes) {
    const tail = compact(title);
    const start = line.length-tail.length;
    if (start<=0 || line.slice(start).toLowerCase()!==tail.toLowerCase()) continue;
    const name = line.slice(0,start).match(/^([A-Z][a-z]{1,20})([A-Z][a-z]{1,20})$/);
    if (name) return {name:`${name[1]} ${name[2]}`, title:normalizeRoleSpacing("title",line.slice(start))};
  }
  return null;
}

const koreanCities = [
  "서울특별시", "부산광역시", "대구광역시", "인천광역시", "광주광역시",
  "대전광역시", "울산광역시", "세종특별자치시", "제주특별자치도"
];
const koreanCityPrefix = new RegExp(`^(?:${koreanCities.map(city=>[...city].join(horizontal)).join("|")})`, "u");

function normalizeAddressSpacing(line) {
  const city = line.match(koreanCityPrefix)?.[0];
  if (!city) return line;
  const remainder = line.slice(city.length).trim();
  if (!/\d|[구군시]\s/.test(remainder)) return line;
  return `${compact(city)} ${remainder}`;
}

export function prepareCardText(raw) {
  const verified = new Map();
  const text = normalizeContactSpacing(raw).split("\n").flatMap(source => {
    const line = source.trim().replace(/[\t ]+/g, " ");
    const pieces = splitKoreanRoles(line) || splitEnglishNameAndTitle(line);
    if (pieces) {
      for (const [field,value] of Object.entries(pieces)) {
        verified.set(field, !verified.has(field) || verified.get(field) === value ? value : null);
      }
      // Preserve the order printed on the card so unrelated lines keep their normal rank.
      return Object.values(pieces);
    }
    if (isKnownRole("title", line)) return [normalizeRoleSpacing("title", line)];
    if (isKnownRole("department", line)) return [normalizeRoleSpacing("department", line)];
    return [normalizeAddressSpacing(line)];
  }).join("\n");
  return {text, verified:Object.fromEntries([...verified].filter(([,value])=>value))};
}

export function isShortenedAddress(original, proposed, raw) {
  const source = compact(original || "");
  const target = compact(proposed);
  return source.length > target.length && source.includes(target) && printedSpans(raw,original,true).length > 0;
}

const writingSystems = [
  /\p{Script=Latin}/u, /\p{Script=Hangul}/u, /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u
];
const sameWord = (left, right) => writingSystems.some(script=>script.test(left || "") && script.test(right || ""));

function lineEvidence(text) {
  const indices = [];
  const ends = [];
  let joined = "";
  for (const match of text.matchAll(/[^\s\p{M}]\p{M}*|\p{M}+/gu)) {
    const normalized = compact(match[0]);
    joined += normalized;
    for (let i=0; i<normalized.length; i++) {
      indices.push(match.index);
      ends.push(match.index+match[0].length);
    }
  }
  return {source:text, indices, ends, joined};
}

export function printedSpans(text, candidate, address = false) {
  const target = compact(candidate);
  if (!target) return [];
  const lines = text.split(/\r?\n/).filter(line=>line.trim());
  const sourceLines = address ? [...lines,...lines.slice(0,-1).map((line,i)=>`${line} ${lines[i+1]}`)] : lines;
  const matches = [];
  for (const textLine of sourceLines) {
    const line = lineEvidence(textLine);
    for (let start=line.joined.indexOf(target); start>=0; start=line.joined.indexOf(target,start+1)) {
      const end = start+target.length;
      const left = line.indices[start];
      const right = line.ends[end-1];
      if (line.indices[start-1]===left || line.ends[end]===right) continue;
      matches.push({
        printed:line.source.slice(left,right).replace(/\s+/gu, " "),
        attachedBefore:sameWord(line.source[left-1],line.source[left]) ? line.joined.slice(0,start) : "",
        attachedAfter:sameWord(line.source[right-1],line.source[right]) ? line.joined.slice(end) : ""
      });
    }
  }
  return matches;
}

export function permitsPrintedSpan(span, otherFields) {
  return (!span.attachedBefore || otherFields.some(value=>span.attachedBefore.endsWith(compact(value)))) &&
    (!span.attachedAfter || otherFields.some(value=>span.attachedAfter.startsWith(compact(value))));
}
