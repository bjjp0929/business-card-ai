import { configuredEndpoint, enhanceRow } from "./ai.js?v=5.0.0";

const translations = {
  "zh-TW": {
    aiMode: "AI 增強",
    aiNotice: "開啟後會將整理過的 OCR 文字送到 Cloudflare。可識別的電話、Email、網址和數字會換成代碼，姓名、公司與地址文字仍可能傳送。圖片與原始 OCR 留在瀏覽器。",
    aiUnavailable: "這個網站尚未啟用雲端 AI。",
    aiAccessCode: "AI 存取碼",
    aiCodeRequired: "輸入管理員提供的存取碼，或關閉 AI 後繼續。",
    ocrRunning: "本機 OCR 辨識中",
    aiRunning: "AI 分析中",
    aiComplete: "處理完成",
    localComplete: "本機辨識完成",
    needsReview: "待人工確認",
    confirm: "已確認",
    ocrError: "無法辨識圖片或載入 OCR",
    ocrTimeout: "本機 OCR 逾時",
    emptyOcr: "未讀到文字",
    localFallback: "已使用本機結果",
    unavailable: "AI 服務無法使用",
    access: "存取碼或網站授權無效",
    limit: "AI 用量或速率已達限制",
    timeout: "AI 分析逾時",
    provider: "AI 回應無效或服務發生錯誤",
    too_long: "OCR 文字超出 AI 長度限制",
    allLanguages: "繁中＋英文＋韓文＋日文",
    legacyLanguages: "繁中＋英文＋韓文",
    chineseEnglish: "繁中＋英文",
    koreanEnglish: "韓文＋英文",
    japaneseEnglish: "日文＋英文",
    englishOnly: "英文",
    pageTitle: "免費名片辨識器",
    uiLanguage: "介面語言",
    eyebrow: "100% 免費・瀏覽器本機 OCR",
    title: "名片掃描 → Excel",
    subtitle: "上傳多張名片，辨識繁中／英／韓／日文字，人工確認後匯出 Excel。",
    privacy: "🔒 圖片不會上傳到本網站伺服器",
    dropTitle: "點擊或拖曳名片圖片到這裡",
    dropHint: "支援 JPG、PNG、WEBP，可一次選多張",
    ocrLanguage: "OCR 語言",
    scan: "開始辨識",
    export: "匯出 Excel",
    clear: "清空",
    ready: "準備中",
    resultsTitle: "辨識結果",
    resultsHint: "OCR 不會永遠乖巧，匯出前請快速校對。",
    footer: "第一次辨識某個語言時，瀏覽器需要下載免費 OCR 語言模型，可能稍等一會兒。",
    filename: "檔名",
    name: "姓名",
    company: "公司",
    companyEnglish: "公司英文名字",
    department: "部門",
    titleCol: "職位",
    mobile: "手機",
    phone: "電話",
    fax: "傳真",
    email: "郵箱",
    website: "網站",
    postalCode: "郵遞區號",
    address: "地址",
    rawText: "原始辨識文字",
    actions: "",
    empty: "尚未辨識名片",
    count: (n) => `${n} 筆`,
    failed: "辨識失敗",
    copy: "複製",
    copyTitle: "複製此欄",
    copied: "已複製",
    blank: "空白",
    copyRow: "複製整筆",
    swap: "姓名／公司互換",
    delete: "刪除",
    sheetName: "名片資料",
    filePrefix: "名片辨識",
    labels: {
      name: "姓名", mobile: "手機", phone: "電話", fax: "傳真", email: "郵箱",
      company: "公司", department: "部門", title: "職位", companyEnglish: "公司英文名字",
      postalCode: "郵遞區號", website: "網址", address: "地址"
    }
  },
  ko: {
    aiMode: "AI 향상",
    aiNotice: "켜면 가공한 OCR 텍스트를 Cloudflare로 보냅니다. 감지한 전화번호, 이메일, 주소 링크 및 숫자는 코드로 바뀌며 이름·회사·주소의 문자열은 전송될 수 있습니다. 이미지와 OCR 원문은 브라우저에 남습니다.",
    aiUnavailable: "이 사이트에서 클라우드 AI를 준비 중입니다.",
    aiAccessCode: "AI 접근 코드",
    aiCodeRequired: "관리자가 제공한 코드를 입력하거나 AI를 끄세요.",
    ocrRunning: "로컬 OCR 처리 중",
    aiRunning: "AI 분석 중",
    aiComplete: "처리 완료",
    localComplete: "로컬 인식 완료",
    needsReview: "확인 필요",
    confirm: "확인 완료",
    ocrError: "이미지를 인식하거나 OCR을 불러올 수 없습니다",
    ocrTimeout: "로컬 OCR 시간 초과",
    emptyOcr: "인식된 텍스트가 없습니다",
    localFallback: "로컬 결과 사용",
    unavailable: "AI 서비스를 사용할 수 없습니다",
    access: "접근 코드 또는 사이트 권한이 유효하지 않습니다",
    limit: "AI 사용량 또는 요청 한도 도달",
    timeout: "AI 응답 시간 초과",
    provider: "AI 응답 또는 서비스 오류",
    too_long: "OCR 텍스트가 AI 길이 제한을 초과했습니다",
    allLanguages: "번체 중문＋영어＋한국어＋일본어",
    legacyLanguages: "번체 중문＋영어＋한국어",
    chineseEnglish: "번체 중문＋영어",
    koreanEnglish: "한국어＋영어",
    japaneseEnglish: "일본어＋영어",
    englishOnly: "영어",
    pageTitle: "무료 명함 인식기",
    uiLanguage: "화면 언어",
    eyebrow: "100% 무료 · 브라우저 로컬 OCR",
    title: "명함 스캔 → Excel",
    subtitle: "여러 장의 명함을 업로드하고 번체 중문·영문·한글·일문을 인식한 뒤 확인하여 Excel로 내보냅니다.",
    privacy: "🔒 이미지는 본 사이트 서버에 업로드되지 않습니다",
    dropTitle: "명함 이미지를 클릭하거나 여기로 드래그하세요",
    dropHint: "JPG, PNG, WEBP 지원 · 여러 장 선택 가능",
    ocrLanguage: "OCR 언어",
    scan: "인식 시작",
    export: "Excel 내보내기",
    clear: "초기화",
    ready: "준비 중",
    resultsTitle: "인식 결과",
    resultsHint: "OCR 결과는 완벽하지 않을 수 있으니 내보내기 전에 확인해 주세요.",
    footer: "처음 사용하는 언어는 무료 OCR 언어 모델을 다운로드하므로 잠시 시간이 걸릴 수 있습니다.",
    filename: "파일명",
    name: "이름",
    company: "회사",
    companyEnglish: "회사 영문명",
    department: "부서",
    titleCol: "직함",
    mobile: "휴대전화",
    phone: "전화",
    fax: "팩스",
    email: "이메일",
    website: "웹사이트",
    postalCode: "우편번호",
    address: "주소",
    rawText: "원본 인식 텍스트",
    actions: "",
    empty: "인식된 명함이 없습니다",
    count: (n) => `${n}건`,
    failed: "인식 실패",
    copy: "복사",
    copyTitle: "이 항목 복사",
    copied: "복사됨",
    blank: "비어 있음",
    copyRow: "전체 복사",
    swap: "이름／회사 바꾸기",
    delete: "삭제",
    sheetName: "명함 데이터",
    filePrefix: "명함인식",
    labels: {
      name: "이름", mobile: "휴대전화", phone: "전화", fax: "팩스", email: "이메일",
      company: "회사", department: "부서", title: "직함", companyEnglish: "회사 영문명",
      postalCode: "우편번호", website: "웹사이트", address: "주소"
    }
  },
  en: {
    aiMode: "AI enhancement",
    aiNotice: "When enabled, processed OCR text goes to Cloudflare. Detectable phone numbers, email addresses, URLs, and digits become placeholders. Names, companies, and address text may be sent. Images and raw OCR stay in the browser.",
    aiUnavailable: "Cloud AI is unavailable on this site.",
    aiAccessCode: "AI access code",
    aiCodeRequired: "Enter the code from your administrator or turn off AI to continue.",
    ocrRunning: "Running local OCR",
    aiRunning: "Analyzing with AI",
    aiComplete: "Complete",
    localComplete: "Local OCR complete",
    needsReview: "Needs review",
    confirm: "Confirm",
    ocrError: "Unable to read the image or load OCR",
    ocrTimeout: "Local OCR timed out",
    emptyOcr: "No text detected",
    localFallback: "Used local result",
    unavailable: "AI service unavailable",
    access: "Invalid access code or site authorization",
    limit: "AI quota or rate limit reached",
    timeout: "AI analysis timed out",
    provider: "Invalid AI response or service error",
    too_long: "OCR text exceeds the AI length limit",
    allLanguages: "Traditional Chinese + English + Korean + Japanese",
    legacyLanguages: "Traditional Chinese + English + Korean",
    chineseEnglish: "Traditional Chinese + English",
    koreanEnglish: "Korean + English",
    japaneseEnglish: "Japanese + English",
    englishOnly: "English",
    pageTitle: "Free Business Card OCR",
    uiLanguage: "Interface language",
    eyebrow: "100% free · Browser-based OCR",
    title: "Business Cards → Excel",
    subtitle: "Upload multiple cards, recognize Traditional Chinese, English, Korean, and Japanese text, review the fields, and export to Excel.",
    privacy: "🔒 Images are not uploaded to this site's server",
    dropTitle: "Click or drag business card images here",
    dropHint: "Supports JPG, PNG, and WEBP · Multiple files allowed",
    ocrLanguage: "OCR language",
    scan: "Start recognition",
    export: "Export Excel",
    clear: "Clear",
    ready: "Ready",
    resultsTitle: "Recognition results",
    resultsHint: "OCR is not always perfect. Please review the fields before exporting.",
    footer: "The first recognition for a language may take a moment while the free OCR language model downloads.",
    filename: "File name",
    name: "Name",
    company: "Company",
    companyEnglish: "Company English Name",
    department: "Department",
    titleCol: "Title",
    mobile: "Mobile",
    phone: "Phone",
    fax: "Fax",
    email: "Email",
    website: "Website",
    postalCode: "Postal Code",
    address: "Address",
    rawText: "Raw OCR text",
    actions: "",
    empty: "No cards recognized yet",
    count: (n) => `${n} record${n === 1 ? "" : "s"}`,
    failed: "Recognition failed",
    copy: "Copy",
    copyTitle: "Copy this field",
    copied: "Copied",
    blank: "Blank",
    copyRow: "Copy row",
    swap: "Swap name/company",
    delete: "Delete",
    sheetName: "Business Cards",
    filePrefix: "business_cards",
    labels: {
      name: "Name", mobile: "Mobile", phone: "Phone", fax: "Fax", email: "Email",
      company: "Company", department: "Department", title: "Title", companyEnglish: "Company English Name",
      postalCode: "Postal Code", website: "Website", address: "Address"
    }
  },
  ja: {
    aiMode: "AI補助",
    aiNotice: "オンにすると整形したOCRテキストをCloudflareへ送信します。検出できた電話番号、メール、URL、数字はコードに置き換わります。氏名、会社名、住所の文字は送信される場合があります。画像とOCR原文はブラウザーに残ります。",
    aiUnavailable: "このサイトではクラウドAIは準備中です。",
    aiAccessCode: "AIアクセスコード",
    aiCodeRequired: "管理者からのコードを入力するか、AIをオフにしてください。",
    ocrRunning: "ローカルOCRで認識中",
    aiRunning: "AIで分析中",
    aiComplete: "処理完了",
    localComplete: "ローカル認識完了",
    needsReview: "要確認",
    confirm: "確認済みにする",
    ocrError: "画像の認識またはOCRの読み込みに失敗しました",
    ocrTimeout: "ローカルOCRがタイムアウトしました",
    emptyOcr: "文字が検出されませんでした",
    localFallback: "ローカル結果を使用",
    unavailable: "AIサービスが利用できません",
    access: "アクセスコードまたはサイトの許可が無効です",
    limit: "AIの使用量またはリクエスト上限に達しました",
    timeout: "AI分析がタイムアウトしました",
    provider: "AIの応答またはサービスにエラーが発生しました",
    too_long: "OCRテキストがAIの長さ制限を超えています",
    allLanguages: "繁体字中国語＋英語＋韓国語＋日本語",
    legacyLanguages: "繁体字中国語＋英語＋韓国語",
    chineseEnglish: "繁体字中国語＋英語",
    koreanEnglish: "韓国語＋英語",
    japaneseEnglish: "日本語＋英語",
    englishOnly: "英語",
    pageTitle: "無料名刺OCR",
    uiLanguage: "表示言語",
    eyebrow: "100%無料・ブラウザ内OCR",
    title: "名刺スキャン → Excel",
    subtitle: "複数の名刺画像をアップロードし、繁体字中国語・英語・韓国語・日本語を認識して、確認後にExcelへ出力します。",
    privacy: "🔒 画像は本サイトのサーバーへアップロードされません",
    dropTitle: "名刺画像をクリック、またはここへドラッグ",
    dropHint: "JPG・PNG・WEBP対応、複数選択可能",
    ocrLanguage: "OCR言語",
    scan: "認識を開始",
    export: "Excelに出力",
    clear: "クリア",
    ready: "準備中",
    resultsTitle: "認識結果",
    resultsHint: "OCRは完全ではありません。出力前に内容をご確認ください。",
    footer: "初めて使用する言語は、無料OCR言語モデルのダウンロードに少し時間がかかる場合があります。",
    filename: "ファイル名",
    name: "氏名",
    company: "会社",
    companyEnglish: "会社英語名",
    department: "部署",
    titleCol: "役職",
    mobile: "携帯電話",
    phone: "電話",
    fax: "FAX",
    email: "メール",
    website: "ウェブサイト",
    postalCode: "郵便番号",
    address: "住所",
    rawText: "OCR原文",
    actions: "",
    empty: "まだ名刺が認識されていません",
    count: (n) => `${n}件`,
    failed: "認識に失敗しました",
    copy: "コピー",
    copyTitle: "この項目をコピー",
    copied: "コピー済み",
    blank: "空欄",
    copyRow: "一行をコピー",
    swap: "氏名／会社を入れ替え",
    delete: "削除",
    sheetName: "名刺データ",
    filePrefix: "名刺OCR",
    labels: {
      name: "氏名", mobile: "携帯電話", phone: "電話", fax: "FAX", email: "メール",
      company: "会社", department: "部署", title: "役職", companyEnglish: "会社英語名",
      postalCode: "郵便番号", website: "ウェブサイト", address: "住所"
    }
  }
};

const uiLanguageButtons = [...document.querySelectorAll(".language-flag")];
const languageSwitcher = document.querySelector(".language-switcher");
let currentUiLanguage = localStorage.getItem("businessCardUiLanguage") || "zh-TW";

function t(key) {
  return translations[currentUiLanguage][key];
}

function applyLanguage(language) {
  currentUiLanguage = translations[language] ? language : "zh-TW";
  localStorage.setItem("businessCardUiLanguage", currentUiLanguage);
  document.documentElement.lang = currentUiLanguage;
  document.title = t("pageTitle");
  languageSwitcher?.setAttribute("aria-label", t("uiLanguage"));
  uiLanguageButtons.forEach((button) => {
    const active = button.dataset.language === currentUiLanguage;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    const value = t(key);
    if (typeof value === "string") element.textContent = value;
  });

  renderTable();

  renderProgress();
  aiAccessCode.setCustomValidity("");
}

uiLanguageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    applyLanguage(button.dataset.language);
  });
});

const fileInput = document.getElementById("fileInput");
const dropzone = document.getElementById("dropzone");
const previewList = document.getElementById("previewList");
const scanBtn = document.getElementById("scanBtn");
const exportBtn = document.getElementById("exportBtn");
const clearBtn = document.getElementById("clearBtn");
const languageSelect = document.getElementById("language");
const resultBody = document.getElementById("resultBody");
const countBadge = document.getElementById("countBadge");
const progressWrap = document.getElementById("progressWrap");
const progressText = document.getElementById("progressText");
const progressPercent = document.getElementById("progressPercent");
const progressBar = document.getElementById("progressBar");

const batchProgress = document.getElementById("batchProgress");
const aiEnabled = document.getElementById("aiEnabled");
const aiAccessLabel = document.getElementById("aiAccessLabel");
const aiAccessCode = document.getElementById("aiAccessCode");
const endpoint = configuredEndpoint(globalThis.businessCardAiEndpoint);
document.getElementById("aiAvailability").classList.toggle("hidden", Boolean(endpoint));

let scanning = false;
let progress;
let selectedFiles = [];
let rows = [];

fileInput.addEventListener("change", () => addFiles([...fileInput.files]));
["dragenter", "dragover"].forEach(name => dropzone.addEventListener(name, e => {
  e.preventDefault(); dropzone.classList.add("dragging");
}));
["dragleave", "drop"].forEach(name => dropzone.addEventListener(name, e => {
  e.preventDefault(); dropzone.classList.remove("dragging");
}));
dropzone.addEventListener("drop", e => addFiles([...e.dataTransfer.files].filter(f => f.type.startsWith("image/"))));

function getDisplayFilename(originalName) {
  const match = originalName.match(/_(\d+)(?=\.[^.]+$)/);
  if (!match) return originalName;

  const extensionMatch = originalName.match(/(\.[^.]+)$/);
  const extension = extensionMatch ? extensionMatch[1] : "";
  return `${match[1].padStart(3, "0")}${extension}`;
}

function addFiles(files) {
  if (scanning) return;
  const seen = new Set(selectedFiles.map(f => `${f.name}-${f.size}-${f.lastModified}`));

  files.forEach(file => {
    const key = `${file.name}-${file.size}-${file.lastModified}`;
    if (file.type.startsWith("image/") && !seen.has(key)) {
      selectedFiles.push(file);
      seen.add(key);
    }
  });

  // 先依重新命名後的檔名自然排序，例如 001.jpg、002.jpg、013.jpg
  selectedFiles.sort((a, b) =>
    getDisplayFilename(a.name).localeCompare(getDisplayFilename(b.name), undefined, {
      numeric: true,
      sensitivity: "base"
    })
  );

  renderPreviews();
}

function renderPreviews() {
  previewList.querySelectorAll("img").forEach(img => URL.revokeObjectURL(img.src));
  previewList.replaceChildren();
  selectedFiles.forEach((file, index) => {
    const card = document.createElement("div");
    card.className = "preview-card";
    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);
    const name = document.createElement("div");
    name.textContent = getDisplayFilename(file.name);
    name.title = file.name;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "×";
    btn.disabled = scanning;
    btn.addEventListener("click", () => {
      selectedFiles.splice(index, 1);
      renderPreviews();
    });
    card.append(img, name, btn);
    previewList.appendChild(card);
  });
  updateControls();
}

function updateControls() {
  fileInput.disabled = scanning;
  languageSelect.disabled = scanning;
  scanBtn.disabled = scanning || selectedFiles.length === 0;
  clearBtn.disabled = scanning || (selectedFiles.length === 0 && rows.length === 0);
  exportBtn.disabled = scanning || rows.length === 0;
  aiEnabled.disabled = scanning || !endpoint;
  aiAccessCode.disabled = scanning;
  aiAccessLabel.classList.toggle("hidden", !aiEnabled.checked);
}

aiEnabled.addEventListener("change", () => {
  if (!aiEnabled.checked) aiAccessCode.value = "";
  aiAccessCode.setCustomValidity("");
  updateControls();
});
aiAccessCode.addEventListener("input", () => aiAccessCode.setCustomValidity(""));

scanBtn.addEventListener("click", scanAll);
clearBtn.addEventListener("click", () => {
  selectedFiles = [];
  rows = [];
  fileInput.value = "";
  progress = undefined;
  renderProgress();
  renderPreviews();
  renderTable();
});
exportBtn.addEventListener("click", exportExcel);

function renderProgress() {
  progressWrap.classList.toggle("hidden", !progress);
  if (!progress) return;
  const { stage, count, filename, total, percent, failures, review, fallbacks } = progress;
  progressText.textContent = filename
    ? `${t(stage)} · ${count}/${total} · ${filename}`
    : `${t(stage)} · ${count}/${total} · ${t("failed")} ${failures} · ${t("localFallback")} ${fallbacks} · ${t("needsReview")} ${review}`;
  progressBar.style.width = `${percent}%`;
  progressPercent.textContent = `${percent}%`;
  batchProgress.setAttribute("aria-valuenow", percent);
}

function setProgress(update) {
  progress = { ...progress, ...update };
  renderProgress();
}

async function recognizeCard(file, language, logger) {
  let worker;
  let timedOut = false;
  let timer;
  try {
    const recognition = new Promise((resolve, reject) => {
      Tesseract.createWorker(language, 1, { logger, errorHandler: reject })
        .then(async active => {
          if (timedOut) {
            await active.terminate();
            return;
          }
          worker = active;
          resolve(await worker.recognize(file));
        }).catch(reject);
    });
    return await Promise.race([
      recognition,
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          timedOut = true;
          reject(new Error("ocrTimeout"));
        }, 120000);
      })
    ]);
  } finally {
    clearTimeout(timer);
    if (worker) await worker.terminate().catch(() => {});
  }
}

async function scanAll() {
  if (scanning || !selectedFiles.length) return;
  const useAi = aiEnabled.checked && Boolean(endpoint);
  const code = aiAccessCode.value.trim();
  if (useAi && !code) {
    aiAccessCode.setCustomValidity(t("aiCodeRequired"));
    aiAccessCode.reportValidity();
    return;
  }

  scanning = true;
  const files = [...selectedFiles];
  const language = languageSelect.value;
  rows = [];
  renderTable();
  renderPreviews();

  let skipAi;
  for (const [index, file] of files.entries()) {
    const filename = getDisplayFilename(file.name);
    const percent = (fraction) => Math.round((index + fraction) / files.length * 100);
    setProgress({ stage: "ocrRunning", count: index + 1, total: files.length, filename, percent: percent(0) });

    let row;
    try {
      const { data } = await recognizeCard(file, language, message => {
        if (message.status !== "recognizing text") return;
        const next = percent(Math.max(0, Math.min(1, message.progress || 0)) * (useAi ? 0.8 : 1));
        if (next > progress.percent) setProgress({ percent: next });
      });
      row = parseBusinessCard(data.text, filename);
      row.rawText = data.text;
      row.status = data.text.trim() ? "localComplete" : "failed";
      if (row.status === "failed") row.reason = "emptyOcr";
    } catch (error) {
      const reason = error?.message === "ocrTimeout" ? "ocrTimeout" : "ocrError";
      row = { ...parseBusinessCard("", filename), status: "failed", reason };
    }

    if (useAi && row.status !== "failed") {
      if (skipAi) {
        row.status = "localFallback";
        row.reason = skipAi;
      } else {
        setProgress({ stage: "aiRunning", percent: percent(0.8) });
        try {
          row = await enhanceRow(row, endpoint, code);
          row.status = "aiComplete";
        } catch (error) {
          const reasons = ["unavailable", "access", "limit", "timeout", "provider", "too_long"];
          row.reason = reasons.includes(error.message) ? error.message : "provider";
          row.status = "localFallback";
          if (["access", "limit", "unavailable"].includes(row.reason)) skipAi = row.reason;
        }
      }
    }

    rows.push(row);
    renderTable();
    setProgress({ percent: percent(1) });
  }

  scanning = false;
  renderPreviews();
  renderTable();
  refreshSummary();
}

function refreshSummary() {
  if (scanning || !progress) return;
  setProgress({
    stage: "aiComplete", filename: "", percent: 100,
    failures: rows.filter(row => row.status === "failed").length,
    fallbacks: rows.filter(row => row.status === "localFallback").length,
    review: rows.filter(row => row.review?.length).length
  });
}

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

function parseBusinessCard(text, filename) {
  const lines = cleanLines(text);
  const joined = lines.join(" ");

  const emails = unique(joined.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []);
  const websites = unique(joined.match(/(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s]*)?/gi) || [])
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
    if (/^(886)?09\d{8}$/.test(digits) || /^(82)?10\d{7,8}$/.test(digits)) mobiles.push(p);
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

  const titleLine = useful.find(l => titleKeywords.test(l)) || "";
  const departmentLine = useful.find(l => deptKeywords.test(l) && l !== titleLine) || "";
  const addressLine = useful.find(l => addressKeywords.test(l) && l.length >= 8) || "";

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
    if (!line || excludedBase.has(line)) return -999;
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
    if (!line) return "";

    const compact = line
      .replace(/[|｜丨:：;,，/()[\]{}]/g, " ")
      .replace(/\s+/g, "");

    if (/^[\u4e00-\u9fff]{2,4}$/.test(compact)) return compact;
    if (/^[가-힣]{2,5}$/.test(compact)) return compact;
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
      if (/^[가-힣]{2,5}$/.test(remainder)) return remainder;
    }

    return "";
  }

  function cleanEnglishName(line) {
    if (!line || /\d|@|www\.|https?:/i.test(line)) return "";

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

    return words
      .map(word =>
        word
          .split("-")
          .map(part =>
            part.length > 1
              ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
              : part.toUpperCase()
          )
          .join("-")
      )
      .join(" ");
  }

  // 第一優先：從「職稱＋姓名」同一行拆出韓文姓名。
  const nameFromTitleLine = extractNameFromTitleLine(titleLine);

  // 第二優先：辨識被 OCR 插入空格的中文／韓文姓名。
  const asianNameCandidates = useful
    .filter(line => !excludedForName.has(line))
    .map(line => cleanAsianName(line))
    .filter(Boolean);

  // 第三優先：英文姓名，並清除逗號及學位後綴。
  const englishNameCandidates = useful
    .filter(line => !excludedForName.has(line))
    .map(line => cleanEnglishName(line))
    .filter(Boolean);

  function nameScore(line) {
    if (!line || excludedForName.has(line)) return -999;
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
    nameFromTitleLine ||
    asianNameCandidates[0] ||
    englishNameCandidates[0] ||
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
    rawText: text.trim()
  };
}

const columns = [
  ["filename", "檔名"],
  ["name", "姓名"],
  ["mobile", "手機"],
  ["phone", "電話"],
  ["fax", "傳真"],
  ["email", "郵箱"],
  ["company", "公司"],
  ["department", "部門"],
  ["title", "職位"],
  ["companyEnglish", "公司英文名字"],
  ["website", "網址"],
  ["postalCode", "郵遞區號"],
  ["address", "地址"],
  ["rawText", "原始辨識文字"]
];

async function copyToClipboard(value, button) {
  const text = value || "";
  if (!text.trim()) {
    flashCopyState(button, t("blank"));
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    flashCopyState(button, t("copied"));
  } catch (error) {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    helper.remove();
    flashCopyState(button, t("copied"));
  }
}

function flashCopyState(button, message) {
  const original = button.textContent;
  button.textContent = message;
  button.classList.add("copied");
  window.setTimeout(() => {
    button.textContent = original;
    button.classList.remove("copied");
  }, 1100);
}

function rowToClipboardText(row) {
  const labels = t("labels");
  return [
    [labels.name, row.name],
    [labels.mobile, row.mobile],
    [labels.phone, row.phone],
    [labels.fax, row.fax],
    [labels.email, row.email],
    [labels.company, row.company],
    [labels.department, row.department],
    [labels.title, row.title],
    [labels.companyEnglish, row.companyEnglish],
    [labels.website, row.website],
    [labels.postalCode, row.postalCode],
    [labels.address, row.address]
  ]
    .filter(([, value]) => value && value.trim())
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
}

function renderTable() {
  resultBody.innerHTML = "";
  if (!rows.length) {
    resultBody.innerHTML = `<tr class="empty-row"><td colspan="15">${t("empty")}</td></tr>`;
  } else {
    rows.forEach((row, rowIndex) => {
      const tr = document.createElement("tr");
      columns.forEach(([key]) => {
        const td = document.createElement("td");
        td.classList.add(`column-${key}`);
        const fieldWrap = document.createElement("div");
        fieldWrap.className = "field-wrap";

        const control = key === "rawText" ? document.createElement("textarea") : document.createElement("input");
        control.value = row[key] || "";
        control.setAttribute("aria-label", t("labels")[key] || t(key));
        control.readOnly = scanning;
        control.addEventListener("input", e => rows[rowIndex][key] = e.target.value);

        td.append(fieldWrap);
        fieldWrap.append(control);

        if (row.review?.includes(key)) {
          control.classList.add("field-review");
          const note = document.createElement("div");
          note.className = "review-note";
          note.id = `review-${rowIndex}-${key}`;
          control.setAttribute("aria-describedby", note.id);
          note.textContent = t("needsReview");
          const confirm = document.createElement("button");
          confirm.type = "button";
          confirm.className = "confirm-field";
          confirm.textContent = t("confirm");
          confirm.disabled = scanning;
          confirm.addEventListener("click", () => {
            row.review = row.review.filter(field => field !== key);
            control.classList.remove("field-review");
            control.removeAttribute("aria-describedby");
            note.remove();
            updateRowStatus(tr.querySelector(".row-status"), row);
            refreshSummary();
            control.focus();
          });
          note.append(confirm);
          td.append(note);
        }

        if (key === "filename") {
          const status = document.createElement("div");
          status.className = "row-status";
          updateRowStatus(status, row);
          td.append(status);
        }

        if (key !== "filename") {
          const copy = document.createElement("button");
          copy.type = "button";
          copy.className = "copy-field";
          copy.textContent = t("copy");
          copy.title = t("copyTitle");
          copy.addEventListener("click", () => copyToClipboard(rows[rowIndex][key], copy));
          fieldWrap.append(copy);
        }
        tr.appendChild(td);
      });

      const actionTd = document.createElement("td");

      const copyRow = document.createElement("button");
      copyRow.className = "delete-row";
      copyRow.textContent = t("copyRow");
      copyRow.addEventListener("click", () => {
        copyToClipboard(rowToClipboardText(rows[rowIndex]), copyRow);
      });

      const swap = document.createElement("button");
      swap.className = "delete-row";
      swap.textContent = t("swap");
      swap.disabled = scanning;
      swap.addEventListener("click", () => {
        const temp = rows[rowIndex].name;
        rows[rowIndex].name = rows[rowIndex].company;
        rows[rowIndex].company = temp;
        if (row.review) {
          row.review = row.review.map(key => key === "name" ? "company" : key === "company" ? "name" : key);
        }
        renderTable();
      });

      const del = document.createElement("button");
      del.className = "delete-row";
      del.textContent = t("delete");
      del.disabled = scanning;
      del.addEventListener("click", () => {
        rows.splice(rowIndex, 1);
        renderTable();
        refreshSummary();
      });

      actionTd.append(
        copyRow,
        document.createElement("br"),
        swap,
        document.createElement("br"),
        del
      );
      tr.appendChild(actionTd);
      resultBody.appendChild(tr);
    });
  }

  countBadge.textContent = t("count")(rows.length);
  updateControls();
}

function updateRowStatus(element, row) {
  element.textContent = [t(row.status), row.reason && t(row.reason), row.review?.length && t("needsReview")]
    .filter(Boolean).join(" · ");
  element.classList.toggle("attention", row.status === "failed" || row.status === "localFallback" || Boolean(row.review?.length));
}

function exportExcel() {
  const labels = t("labels");
  const data = rows.map(row => ({
    [t("filename")]: row.filename,
    [labels.name]: row.name,
    [labels.mobile]: row.mobile,
    [labels.phone]: row.phone,
    [labels.fax]: row.fax,
    [labels.email]: row.email,
    [labels.company]: row.company,
    [labels.department]: row.department,
    [labels.title]: row.title,
    [labels.companyEnglish]: row.companyEnglish,
    [labels.website]: row.website,
    [labels.postalCode]: row.postalCode,
    [labels.address]: row.address,
    [t("rawText")]: row.rawText
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  ws["!cols"] = [
    {wch: 22}, {wch: 16}, {wch: 18}, {wch: 18}, {wch: 18},
    {wch: 28}, {wch: 28}, {wch: 20}, {wch: 20}, {wch: 32},
    {wch: 14}, {wch: 28}, {wch: 42}, {wch: 60}
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, t("sheetName"));
  const date = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `${t("filePrefix")}_${date}.xlsx`);
}

// 小貓掌鼠標
const catCursor = document.getElementById("catCursor");

if (catCursor && window.matchMedia("(pointer: fine)").matches) {
  let mouseX = 0;
  let mouseY = 0;
  let cursorX = 0;
  let cursorY = 0;

  document.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    catCursor.classList.add("visible");
  });

  document.addEventListener("mouseleave", () => {
    catCursor.classList.remove("visible");
  });

  document.addEventListener("mousedown", () => {
    catCursor.classList.add("clicking");
  });

  document.addEventListener("mouseup", () => {
    catCursor.classList.remove("clicking");
  });

  document.addEventListener("mouseover", (event) => {
    const textField = event.target.closest("input, textarea");
    const interactiveElement = event.target.closest(
      "a, button, select, label, .dropzone"
    );
    catCursor.classList.toggle(
      "active",
      Boolean(interactiveElement) && !textField
    );
  });

  function animateCatCursor() {
    cursorX += (mouseX - cursorX) * 0.75;
    cursorY += (mouseY - cursorY) * 0.75;
    catCursor.style.left = `${cursorX}px`;
    catCursor.style.top = `${cursorY}px`;
    requestAnimationFrame(animateCatCursor);
  }

  animateCatCursor();
}

applyLanguage(currentUiLanguage);
