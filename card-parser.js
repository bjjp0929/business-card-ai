import { hasRoleEnding, isKnownRole, isKoreanName, prepareCardText } from "./card-spacing.js?v=5.3.1";

function cleanLines(text) {
  return text
    .replace(/\r/g, "")
    .split("\n")
    .map(s => s.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function unique(items) {
  return [...new Set(items.filter(Boolean))];
}

export function parseBusinessCard(text, filename) {
  const prepared = prepareCardText(text);
  const lines = cleanLines(prepared.text);
  const joined = lines.join(" ");

  const emails = unique(joined.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []);
  const withoutEmails = emails.reduce((text,email)=>text.replaceAll(email," "), joined);
  const websites = unique(withoutEmails.match(/(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s]*)?/gi) || [])
    .filter(x => !x.includes("@") && !emails.some(e => e.includes(x)));

  const phoneMatches = unique(joined.match(/(?:\+?\d[\d\s().-]{6,}\d)/g) || [])
    .map(x => x.trim())
    .filter(x => x.replace(/\D/g, "").length >= 7);

  const faxKeywords = /(fax|facsimile|傳真|传真|팩스|전송)/i;
  const faxMatches = unique(
    lines
      .filter(line => faxKeywords.test(line))
      .flatMap(line => line.match(/(?:\+?\d[\d\s().-]{6,}\d)/g) || [])
      .map(x => x.trim())
  );

  const faxDigits = new Set(faxMatches.map(x => x.replace(/\D/g, "")));
  const mobiles = [];
  const phones = [];

  phoneMatches.forEach(p => {
    const digits = p.replace(/\D/g, "");
    if (faxDigits.has(digits)) return;
    if (/^(886)?09\d{8}$/.test(digits) || /^(?:010|8210|10)\d{8}$/.test(digits)) mobiles.push(p);
    else phones.push(p);
  });

  const titleKeywords = /(董事長|副董事長|執行長|總經理|副總|協理|經理|副理|主任|專員|秘書|顧問|工程師|設計師|代表|會長|理事|監事|chairman|ceo|president|director|manager|assistant|specialist|consultant|engineer|designer|取\s*締\s*役|部\s*長$|課\s*長$|代表取締役|대표이사|대표|회장|사장|이사|부장|차장|과장|대리|주임|사원|매니저|팀장)/i;
  const deptKeywords = /(部|處|室|組|中心|事業群|department|division|team|office|센터|본부|사업부|부서|팀)$/i;
  const companyKeywords = /(股份有限公司|有限公司|公司|企業|集團|協會|基金會|大學|銀行|科技|國際|實業|貿易|顧問|工作室|株\s*式\s*会\s*社|有限会社|合同会社|corp\.?|corporation|company|co\.?,?\s*ltd\.?|ltd\.?|inc\.?|llc|group|association|foundation|university|bank|studio|technology|tech|global|주식회사|\(주\)|㈜|회사|재단|협회|대학교|은행|테크|그룹)/i;
  const addressKeywords = /(台北|臺北|新北|桃園|台中|臺中|高雄|路|街|巷|弄|號|樓|區|市|縣|Taiwan|Taipei|Road|Rd\.|Street|St\.|Ave\.|Floor|F\.|대한민국|서울|부산|대구|인천|東京都|北海道|大阪府|京都府|丁目|로|길|동|구|시)/i;

  const useful = lines.filter(line =>
    !emails.some(e => line.includes(e)) &&
    !websites.some(w => line.includes(w)) &&
    !phoneMatches.some(p => line.includes(p))
  );

  const titleLine = useful.find(line => isKnownRole("title", line)) || useful.find(line => titleKeywords.test(line)) || "";
  const departmentLine = useful.find(l => (isKnownRole("department", l) || deptKeywords.test(l)) && l !== titleLine) || "";
  const addressCandidates = useful.filter(line => addressKeywords.test(line) && line.length >= 8 &&
    !/(?:주식회사|股份有限公司|有限公司|株式会社|合同会社|\b(?:LLC|Ltd|Inc)\.?$)/i.test(line));
  const addressLine = addressCandidates.find(line=>/\d/.test(line)) || addressCandidates[0] || "";

  function detectPostalCode(address) {
    if (!address) return "";

    // 郵遞區號統一只接受 5 碼數字，並保留開頭的 0。
    const explicitMatch = address.match(
      /(?:ZIP|Postal\s*Code|우편번호|郵遞區號|邮政编码)\s*[:：]?\s*(\d{5})(?!\d)/i
    );
    if (explicitMatch) return explicitMatch[1];

    const fiveDigitMatch = address.match(/(?:^|[^\d])(\d{5})(?!\d)/);
    return fiveDigitMatch ? fiveDigitMatch[1] : "";
  }

  const postalCode = detectPostalCode(addressLine);

  const excludedBase = new Set([titleLine, departmentLine, addressLine].filter(Boolean));

  function companyScore(line, index) {
    if (!line || excludedBase.has(line) || koreanNameBesideEnglish(line)) return -999;
    if (/\d/.test(line) && !companyKeywords.test(line)) return -8;

    let score = 0;
    if (companyKeywords.test(line)) score += 12;
    if (/^[A-Z0-9&.,'’\- ]{3,}$/.test(line) && /[A-Z]/.test(line)) score += 5;
    if (/[A-Za-z]/.test(line) && /[\u4e00-\u9fff가-힣]/.test(line)) score += 3;
    if (line.length >= 5 && line.length <= 35) score += 2;
    if (index <= 2) score += 2;
    if (/^[\u4e00-\u9fff]{2,4}$/.test(line)) score -= 5;
    if (/^[가-힣]{2,5}$/.test(line)) score -= 5;
    if (/^[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3}$/.test(line)) score -= 4;
    if (titleKeywords.test(line) || deptKeywords.test(line)) score -= 10;
    return score;
  }

  let companyLine = "";
  const companyCandidates = useful
    .map((line, index) => ({ line, score: companyScore(line, index) }))
    .sort((a, b) => b.score - a.score);

  if (companyCandidates.length && companyCandidates[0].score >= 4) {
    companyLine = companyCandidates[0].line;
  }

  const companyEnglishLine =
    useful.find(line =>
      line !== companyLine &&
      /^[A-Za-z0-9&.,'’()\- ]{3,}$/.test(line) &&
      (
        companyKeywords.test(line) ||
        /^[A-Z0-9&.,'’()\- ]{3,}$/.test(line)
      )
    ) || "";

  const excludedForName = new Set([departmentLine, addressLine, companyLine].filter(Boolean));

  const koreanTitlePrefixes = [
    "대표이사", "공동대표", "부대표", "대표", "회장", "사장",
    "부사장", "전무이사", "상무이사", "전무", "상무", "이사",
    "본부장", "실장", "팀장", "부장", "차장", "과장", "대리",
    "주임", "사원"
  ];

  function cleanAsianName(line) {
    if (!line || excludedBase.has(line) || isKnownRole("title", line) || isKnownRole("department", line)) return "";

    const compact = line
      .replace(/[|｜丨:：;,，/()[\]{}]/g, " ")
      .replace(/\s+/g, "");

    if (/^[\u4e00-\u9fff]{2,4}$/.test(compact)) return compact;
    if (isKoreanName(compact)) return compact;
    if (/^(?=.*[ぁ-ゖァ-ヺ])[\p{Script=Han}ぁ-ゖァ-ヺー]{2,8}$/u.test(compact)) return compact;
    return "";
  }

  function extractNameFromTitleLine(line) {
    if (!line) return "";

    const compact = line
      .replace(/[|｜丨:：;,，/()[\]{}]/g, "")
      .replace(/\s+/g, "");

    for (const title of koreanTitlePrefixes) {
      if (!compact.startsWith(title)) continue;

      const remainder = compact.slice(title.length);
      if (isKoreanName(remainder)) return remainder;
    }

    return "";
  }

  function cleanEnglishName(line) {
    if (!line || excludedBase.has(line) || /\d|@|www\.|https?:/i.test(line)) return "";

    let cleaned = line
      .replace(/^[|｜丨\s]+|[|｜丨\s]+$/g, "")
      .replace(
        /(?:,?\s*(?:Ph\.?\s*D\.?|M\.?\s*D\.?|D\.?\s*Phil\.?|MBA|CPA|Esq\.?))+\s*$/i,
        ""
      )
      .replace(/,/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (titleKeywords.test(cleaned) || companyKeywords.test(cleaned)) return "";
    if (!/^[A-Za-z][A-Za-z.'’\- ]{2,35}$/.test(cleaned)) return "";

    const words = cleaned.split(/\s+/);
    if (words.length < 2 || words.length > 4) return "";
    if (words.every(word => /^[A-Z]{2,}$/.test(word))) return "";

    return cleaned;
  }

  function cleanKoreanName(line) {
    if (companyKeywords.test(line) || hasRoleEnding("title", line) || hasRoleEnding("department", line)) return "";
    const name = cleanAsianName(line);
    return isKoreanName(name) ? name : "";
  }

  function koreanNameBesideEnglish(line) {
    const koreanFirst = line.match(/^([가-힣 ]+?)[ |｜/·（(]+([A-Za-z].*?)[）)]?$/u);
    const englishFirst = line.match(/^([A-Za-z].*?)[ |｜/·（(]+([가-힣 ]+?)[）)]?$/u);
    if (koreanFirst && cleanEnglishName(koreanFirst[2])) return cleanKoreanName(koreanFirst[1]);
    if (englishFirst && cleanEnglishName(englishFirst[1])) return cleanKoreanName(englishFirst[2]);
    return "";
  }

  const nameFromTitleLine = extractNameFromTitleLine(titleLine);
  const nameLines = useful.filter(line => !excludedForName.has(line));
  const verifiedName = prepared.verified.name || "";
  const koreanName = (isKoreanName(verifiedName) ? verifiedName : "") ||
    nameFromTitleLine ||
    nameLines.map(cleanKoreanName).find(Boolean) ||
    nameLines.map(koreanNameBesideEnglish).find(Boolean);

  const asianName = nameLines.map(cleanAsianName)
    .find(candidate => candidate && !isKoreanName(candidate));

  const englishName = nameLines.map(cleanEnglishName).find(Boolean);

  const isBusinessRole = (line) => isKnownRole("title", line) || isKnownRole("department", line);

  function nameScore(line) {
    if (!line || excludedForName.has(line) || isBusinessRole(line)) return -999;
    if (companyKeywords.test(line) || deptKeywords.test(line)) return -999;
    if (/\d/.test(line) || line.length > 40) return -999;

    const asianName = cleanAsianName(line);
    const englishName = cleanEnglishName(line);

    let score = 0;
    if (asianName) score += 14;
    if (englishName) score += 10;
    if (line.length <= 18) score += 2;
    if (/^[A-Z0-9&.,'’\- ]{3,}$/.test(line) && !englishName) score -= 8;
    return score;
  }

  const generalNameCandidates = useful
    .map(line => ({
      line,
      cleaned: cleanAsianName(line) || cleanEnglishName(line) || line,
      score: nameScore(line)
    }))
    .filter(item => item.score > -999)
    .sort((a, b) => b.score - a.score);

  const name =
    koreanName ||
    asianName ||
    englishName ||
    (
      generalNameCandidates.length && generalNameCandidates[0].score >= 4
        ? generalNameCandidates[0].cleaned
        : ""
    );

  // If no company was found, choose the strongest remaining non-name line as fallback.
  if (!companyLine) {
    const fallback = useful
      .filter(l => l !== name && !excludedBase.has(l))
      .map((line, index) => ({ line, score: companyScore(line, index) }))
      .sort((a, b) => b.score - a.score);
    if (fallback.length && fallback[0].score >= 1) companyLine = fallback[0].line;
  }

  return {
    filename,
    name,
    mobile: unique(mobiles).join(" / "),
    phone: unique(phones).join(" / "),
    fax: faxMatches.join(" / "),
    email: emails.join(" / "),
    company: companyLine,
    department: departmentLine,
    title: titleLine,
    companyEnglish: companyEnglishLine,
    postalCode,
    website: websites.join(" / "),
    address: addressLine,
    spacingVerified: Object.keys(prepared.verified).filter(field =>
      ({ name, department:departmentLine, title:titleLine })[field] === prepared.verified[field]),
    rawText: text
  };
}
