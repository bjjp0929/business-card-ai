import { formatRecognizedName } from "./name-format.js?v=1";
import { fetchVisionUsage, recognizeWithVision } from "./vision-client.js?v=1";
import { createImageDialog } from "./image-dialog.js?v=5.3.0";
import { prepareOcrImage } from "./ocr-image.js?v=5.3.0";
import { getOcrLayout, preferCorrectedOcr, reviewPhotoFields } from "./ocr-layout.js?v=5.3.0";
import { configuredEndpoint, enhanceRow } from "./ai.js?v=5.3.1";
import { parseBusinessCard } from "./card-parser.js?v=5.3.1";
import { downloadCamCardWorkbook } from "./excel-export.js?v=3";

const translations = {
  "zh-TW": {
    imageCorrection: "照片校正",
    cornersHelp: "透視校正可依序點選名片左上、右上、右下、左下四角。原圖會保留。",
    resetCorners: "清除四角",
    rotateImage: "旋轉",
    photoContrast: "加強對比與減弱陰影",
    photoSparse: "嘗試辨識分散文字區塊",
    invalidCorners: "請依順序選完整四角，或先清除四角。",
    cancelImage: "取消",
    applyImage: "套用",
    ocrLayout: "OCR 文字位置與信心",
    correctedOcr: "校正版 OCR",
    correctionFailed: "照片校正無法套用，使用原圖",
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
    exportFailed: "無法匯出 Excel，請重新整理頁面後再試。",
    labels: {
      name: "姓名", mobile: "手機", phone: "電話", fax: "傳真", email: "郵箱",
      company: "公司", department: "部門", title: "職位", companyEnglish: "公司英文名字",
      postalCode: "郵遞區號", website: "網址", address: "地址"
    }
  },
  ko: {
    imageCorrection: "사진 보정",
    cornersHelp: "명함 왼쪽 위, 오른쪽 위, 오른쪽 아래, 왼쪽 아래 모서리를 차례대로 누르세요. 원본은 유지됩니다.",
    resetCorners: "모서리 지우기",
    rotateImage: "회전",
    photoContrast: "대비 향상 및 그림자 완화",
    photoSparse: "분산된 텍스트 블록 인식",
    invalidCorners: "네 모서리를 순서대로 선택하거나 지워 주세요.",
    cancelImage: "취소",
    applyImage: "적용",
    ocrLayout: "OCR 위치와 신뢰도",
    correctedOcr: "보정본 OCR",
    correctionFailed: "사진 보정을 적용할 수 없어 원본을 사용했습니다",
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
    exportFailed: "Excel 파일을 내보낼 수 없습니다. 페이지를 새로고침한 뒤 다시 시도해 주세요.",
    labels: {
      name: "이름", mobile: "휴대전화", phone: "전화", fax: "팩스", email: "이메일",
      company: "회사", department: "부서", title: "직함", companyEnglish: "회사 영문명",
      postalCode: "우편번호", website: "웹사이트", address: "주소"
    }
  },
  en: {
    imageCorrection: "Photo correction",
    cornersHelp: "For perspective correction, select the card corners in order: top left, top right, bottom right, bottom left. The original is retained.",
    resetCorners: "Clear corners",
    rotateImage: "Rotate",
    photoContrast: "Increase contrast and reduce shadows",
    photoSparse: "Try sparse text layout",
    invalidCorners: "Select all four corners in order or clear them.",
    cancelImage: "Cancel",
    applyImage: "Apply",
    ocrLayout: "OCR positions and confidence",
    correctedOcr: "Corrected-image OCR",
    correctionFailed: "Photo correction failed. Used the original.",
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
    exportFailed: "Excel export failed. Reload the page and try again.",
    labels: {
      name: "Name", mobile: "Mobile", phone: "Phone", fax: "Fax", email: "Email",
      company: "Company", department: "Department", title: "Title", companyEnglish: "Company English Name",
      postalCode: "Postal Code", website: "Website", address: "Address"
    }
  },
  ja: {
    imageCorrection: "画像補正",
    cornersHelp: "透視補正する場合は左上、右上、右下、左下の順に名刺の四隅を指定します。原画像は保持します。",
    resetCorners: "四隅をクリア",
    rotateImage: "回転",
    photoContrast: "コントラスト強調と影の軽減",
    photoSparse: "分散した文字ブロックを認識",
    invalidCorners: "四隅を順に指定するか、クリアしてください。",
    cancelImage: "キャンセル",
    applyImage: "適用",
    ocrLayout: "OCR の位置と信頼度",
    correctedOcr: "補正画像の OCR",
    correctionFailed: "画像補正ができなかったため原画像を使用しました",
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
    exportFailed: "Excelを出力できませんでした。ページを再読み込みしてから、もう一度お試しください。",
    labels: {
      name: "氏名", mobile: "携帯電話", phone: "電話", fax: "FAX", email: "メール",
      company: "会社", department: "部署", title: "役職", companyEnglish: "会社英語名",
      postalCode: "郵便番号", website: "ウェブサイト", address: "住所"
    }
  }
};

const uiLanguageButtons = [...document.querySelectorAll(".language-flag")];
const visionTranslations = {
  "zh-TW": {
    visionPrivacy: "未開啟 Vision 時，圖片只在此裝置辨識。",
    visionMode: "Gemma 4 Vision 直接讀圖",
    visionNotice: "啟用後，所選批次的名片卡面會傳至 Cloudflare Workers AI，可能包含姓名與聯絡資訊。圖片會在瀏覽器移除檔案中繼資料。本站不儲存圖片或辨識內容，Cloudflare 標準推論採零內容留存，有安全與法律例外。",
    visionConsent: "我已閱讀告知，同意將本批次所選名片圖片傳至 Cloudflare。",
    consent: "請先同意本批次圖片傳輸",
    image_format: "圖片無法處理或格式不支援",
    burst: "AI 短時間請求過多",
    visionTranscript: "Gemma 影像辨識原文",
    visionUsageButton: "查詢 AI 用量",
    freeUnknown: "帳號每日免費額度 10,000 Neurons，帳號共用剩餘值無法精確取得。",
    usageUnknown: "目前無法取得 Staging 用量。",
    usageToday: (date, neurons, metered, left) => `${date} UTC · Staging 已回報 ${neurons} Neurons（${metered} 筆） · Staging 今日剩 ${left}/100 次請求`
  },
  ko: {
    visionPrivacy: "Vision을 끄면 이미지는 이 기기에서만 처리됩니다.",
    visionMode: "Gemma 4 Vision으로 이미지 인식",
    visionNotice: "선택한 명함 이미지를 Cloudflare Workers AI로 전송합니다. 이름과 연락처가 포함될 수 있습니다. 브라우저에서 파일 메타데이터를 제거합니다. 이 사이트는 이미지와 결과를 저장하지 않습니다. Cloudflare의 표준 추론에는 콘텐츠 보존이 없으나 안전 및 법적 예외가 있습니다.",
    visionConsent: "안내를 읽었으며 선택한 명함 이미지를 Cloudflare에 전송하는 데 동의합니다.",
    consent: "전송에 동의해 주세요",
    image_format: "지원되지 않거나 읽을 수 없는 이미지",
    burst: "짧은 시간에 요청이 너무 많습니다",
    visionTranscript: "Gemma 인식 원문",
    visionUsageButton: "AI 사용량 조회",
    freeUnknown: "계정 공용 일일 무료 한도는 10,000 Neurons입니다. 정확한 잔여량은 확인할 수 없습니다.",
    usageUnknown: "Staging 사용량을 확인할 수 없습니다.",
    usageToday: (date, neurons, metered, left) => `${date} UTC · Staging ${neurons} Neurons (${metered}건) · 남은 요청 ${left}/100`
  },
  en: {
    visionPrivacy: "With Vision off, images are recognized only on this device.",
    visionMode: "Gemma 4 Vision image recognition",
    visionNotice: "The selected cards are sent to Cloudflare Workers AI and may contain names and contact details. The browser removes file metadata. This site does not store images or results. Cloudflare standard inference has zero content retention, with safety and legal exceptions.",
    visionConsent: "I have read the notice and consent to sending this batch to Cloudflare.",
    consent: "Accept the image transfer for this batch first",
    image_format: "Unsupported or unreadable image",
    burst: "AI request rate limit reached",
    visionTranscript: "Gemma image transcript",
    visionUsageButton: "Check AI usage",
    freeUnknown: "The daily account allowance is 10,000 Neurons. The exact shared account balance is unavailable.",
    usageUnknown: "Staging usage is currently unavailable.",
    usageToday: (date, neurons, metered, left) => `${date} UTC · Staging reported ${neurons} Neurons (${metered} calls) · ${left}/100 staging daily requests left`
  },
  ja: {
    visionPrivacy: "Vision がオフの場合、画像はこの端末内で認識します。",
    visionMode: "Gemma 4 Vision 画像認識",
    visionNotice: "選択した名刺画像を Cloudflare Workers AI に送信します。氏名と連絡先が含まれることがあります。ブラウザーでファイルのメタデータを削除します。本サイトは画像や結果を保存しません。Cloudflare の標準推論ではコンテンツを保持しませんが、安全上・法的な例外があります。",
    visionConsent: "説明を読み、今回選択した名刺画像を Cloudflare に送信することに同意します。",
    consent: "今回の画像送信に同意してください",
    image_format: "未対応または読み取れない画像",
    burst: "短時間のリクエスト上限に達しました",
    visionTranscript: "Gemma 画像認識の原文",
    visionUsageButton: "AI 利用量を確認",
    freeUnknown: "アカウント共通の無料枠は 1 日 10,000 Neurons です。正確な残量は取得できません。",
    usageUnknown: "Staging の利用量を取得できません。",
    usageToday: (date, neurons, metered, left) => `${date} UTC · Staging ${neurons} Neurons（${metered} 件） · 残りリクエスト ${left}/100`
  }
};

const workspaceTranslations = {
  "zh-TW": ["上傳與預覽", "AI 與進階設定", "上一張", "下一張", "原始圖片", "關閉"],
  ko: ["업로드 및 미리보기", "AI 및 고급 설정", "이전", "다음", "원본 이미지", "닫기"],
  en: ["Upload & preview", "AI & advanced settings", "Previous", "Next", "Original image", "Close"],
  ja: ["アップロードとプレビュー", "AI と詳細設定", "前へ", "次へ", "元の画像", "閉じる"]
};
const workspaceKeys = ["uploadSection", "settingsSection", "prevRecord", "nextRecord", "viewOriginal", "closePreview"];

const languageSwitcher = document.querySelector(".language-switcher");
let currentUiLanguage = localStorage.getItem("businessCardUiLanguage") || "zh-TW";

function t(key) {
  if (workspaceKeys.includes(key)) return workspaceTranslations[currentUiLanguage][workspaceKeys.indexOf(key)];
  return visionTranslations[currentUiLanguage]?.[key] ?? translations[currentUiLanguage][key];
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
    const value = t(key === "privacy" && useVision ? "visionPrivacy" : key);
    if (typeof value === "string") element.textContent = value;
  });

  renderTable();
  renderPreviews();

  renderProgress();
  renderUsage();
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
const useVision = globalThis.businessCardVision === true && Boolean(endpoint);
const consent = document.getElementById("visionConsent");
const uploadSection = document.getElementById("uploadSection");
const settingsSection = document.getElementById("settingsSection");
const disclosures = document.getElementById("visionDisclosures");
const mobileReview = document.getElementById("mobileReview");
const mobilePhoto = document.getElementById("mobilePhoto");
const mobilePhotoImage = mobilePhoto.querySelector("img");
const previous = document.getElementById("prevRecord");
const next = document.getElementById("nextRecord");
const originalDialog = document.getElementById("originalDialog");
const originalImage = document.getElementById("fullOriginal");
const mobileLayout = matchMedia("(max-width: 850px)");
const rowImages = new WeakMap();
let activeRecord = 0;
let shownPhoto;
let mobilePhotoUrl;
let originalUrl;
const consentBox = document.getElementById("visionConsentBox");
const usagePanel = document.getElementById("visionUsage");
let visionUsage;
document.getElementById("visionMode").classList.toggle("hidden", !useVision);
document.getElementById("aiTextMode").classList.toggle("hidden", useVision);
document.getElementById("aiNotice").classList.toggle("hidden", useVision);
document.getElementById("visionNotice").classList.toggle("hidden", !useVision);
usagePanel.classList.toggle("hidden", !useVision);
document.getElementById("visionUsageButton").addEventListener("click", () => refreshUsage(aiAccessCode.value.trim()));
document.getElementById("aiAvailability").classList.toggle("hidden", Boolean(endpoint));

let scanning = false;
let exporting = false;
let progress;
let selectedFiles = [];
let rows = [];
const photoOptions = new WeakMap();
const openImageDialog = createImageDialog(t);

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
  consent.checked = false;
  consent.setCustomValidity("");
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
  document.getElementById("uploadCount").textContent = selectedFiles.length ? t("count")(selectedFiles.length) : "";
  previewList.querySelectorAll("img").forEach(img => URL.revokeObjectURL(img.src));
  previewList.replaceChildren();
  selectedFiles.forEach((file, index) => {
    const card = document.createElement("div");
    card.className = "preview-card";
    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);
    img.alt = "";
    const thumb = document.createElement("button");
    thumb.type = "button";
    thumb.className = "preview-photo";
    thumb.setAttribute("aria-label", t("viewOriginal") + " " + file.name);
    thumb.append(img);
    thumb.addEventListener("click", () => showOriginal(file));
    const name = document.createElement("div");
    name.textContent = getDisplayFilename(file.name);
    name.title = file.name;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "×";
    btn.disabled = scanning;
    btn.addEventListener("click", () => {
      selectedFiles.splice(index, 1);
      consent.checked = false;
      renderPreviews();
    });
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "photo-edit";
    edit.textContent = t("imageCorrection");
    edit.disabled = scanning;
    edit.addEventListener("click", () => openImageDialog(file,photoOptions.get(file),options => photoOptions.set(file,options)));
    card.append(thumb, name, btn, edit);
    previewList.appendChild(card);
  });
  updateControls();
}

function renderUsage() {
  if (!useVision) return;
  const output = document.getElementById("visionUsageValue");
  output.textContent = visionUsage ? t("usageToday")(visionUsage.utcDate, visionUsage.neurons.toFixed(2),
    visionUsage.metered, visionUsage.remainingRequests) : t("usageUnknown");
}

async function refreshUsage(code) {
  if (!useVision || !code) return;
  try { visionUsage = await fetchVisionUsage(code); }
  catch { visionUsage = null; }
  renderUsage();
}

function updateControls() {
  fileInput.disabled = scanning;
  languageSelect.disabled = scanning;
  scanBtn.disabled = scanning || selectedFiles.length === 0;
  clearBtn.disabled = scanning || (selectedFiles.length === 0 && rows.length === 0);
  exportBtn.disabled = scanning || exporting || rows.length === 0;
  aiEnabled.disabled = scanning || !endpoint;
  aiAccessCode.disabled = scanning;
  consent.disabled = scanning;
  consentBox.classList.toggle("hidden", !useVision || !aiEnabled.checked);
  disclosures.classList.toggle("hidden", !useVision || !aiEnabled.checked);
  document.getElementById("visionUsageButton").disabled = scanning || !aiAccessCode.value.trim();
  aiAccessLabel.classList.toggle("hidden", !aiEnabled.checked);
}

aiEnabled.addEventListener("change", () => {
  if (!aiEnabled.checked) { aiAccessCode.value = ""; consent.checked = false; }
  consent.setCustomValidity("");
  aiAccessCode.setCustomValidity("");
  updateControls();
});
aiAccessCode.addEventListener("input", () => {
  aiAccessCode.setCustomValidity("");
  updateControls();
});
consent.addEventListener("change", () => consent.setCustomValidity(""));

scanBtn.addEventListener("click", scanAll);
clearBtn.addEventListener("click", () => {
  selectedFiles = [];
  rows = [];
  consent.checked = false;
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

async function recognizeCard(file, language, logger, options) {
  let worker;
  let original;
  let timedOut = false;
  let timer;
  try {
    const recognition = new Promise((resolve, reject) => {
      Tesseract.createWorker(language, 1, { logger, errorHandler: error => original
        ? resolve({original,selected:original,correctionFailed:true})
        : reject(error) })
        .then(async active => {
          if (timedOut) {
            await active.terminate();
            return;
          }
          worker = active;
          ({data:original} = await worker.recognize(file));
          if (!options || !(options.contrast || options.rotation || options.corners.length || options.sparse)) {
            resolve({original, selected:original});
            return;
          }
          try {
            const prepared = await prepareOcrImage(file,options);
            if (timedOut) return;
            if (options.sparse) await worker.setParameters({tessedit_pageseg_mode:"11"});
            const {data:corrected} = await worker.recognize(prepared);
            resolve({original,corrected,selected:preferCorrectedOcr(original,corrected)?corrected:original});
          } catch {
            resolve({original,selected:original,correctionFailed:true});
          }
        }).catch(reject);
    });
    return await Promise.race([
      recognition,
      new Promise((resolve, reject) => {
        timer = setTimeout(() => {
          timedOut = true;
          if (original) resolve({original,selected:original,correctionFailed:true});
          else reject(new Error("ocrTimeout"));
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
    settingsSection.open = true;
    aiAccessCode.setCustomValidity(t("aiCodeRequired"));
    aiAccessCode.reportValidity();
    return;
  }

  if (useAi && useVision && !consent.checked) {
    consent.setCustomValidity(t("consent"));
    consent.reportValidity();
    return;
  }

  scanning = true;
  activeRecord = 0;
  uploadSection.open = false;
  settingsSection.open = false;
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
    let visionFailure;
    if (useAi && useVision) {
      visionFailure = skipAi;
      if (!skipAi) {
        setProgress({ stage: "aiRunning" });
        try {
          const result = await recognizeWithVision(file, filename, code);
          appendResult({ ...result, status: "aiComplete" }, file);
          renderTable();
          setProgress({ percent: percent(1) });
          continue;
        } catch (error) {
          const reasons = ["unavailable", "access", "limit", "timeout", "provider", "too_long", "image_format", "burst", "consent"];
          visionFailure = reasons.includes(error.message) ? error.message : "provider";
          if (["access","limit","unavailable","consent"].includes(visionFailure)) skipAi = visionFailure;
        }
      }
      setProgress({ stage: "ocrRunning" });
    }
    try {
      const recognition = await recognizeCard(file, language, message => {
        if (message.status !== "recognizing text") return;
        const next = percent(Math.max(0, Math.min(1, message.progress || 0)) * (useAi ? 0.8 : 1));
        if (next > progress.percent) setProgress({ percent: next });
      },photoOptions.get(file));
      const {original,corrected,selected} = recognition;
      row = parseBusinessCard(selected.text, filename);
      row.rawText = original.text;
      row.layout = getOcrLayout(selected);
      let comparison = row;
      if (corrected) {
        row.correctedText = corrected.text;
        row.recognitionText = selected.text;
        comparison = parseBusinessCard((selected===original?corrected:original).text,filename);
      }
      row.review = reviewPhotoFields(row,comparison,row.layout);
      row.status = selected.text.trim() ? "localComplete" : "failed";
      if (recognition.correctionFailed) row.reason = "correctionFailed";
      if (row.status === "failed") row.reason = "emptyOcr";
    } catch (error) {
      const reason = error?.message === "ocrTimeout" ? "ocrTimeout" : "ocrError";
      row = { ...parseBusinessCard("", filename), status: "failed", reason };
    }

    if (visionFailure && row.status !== "failed") {
      row.status = "localFallback";
      row.reason = visionFailure;
    }

    if (useAi && !useVision && row.status !== "failed") {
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

    appendResult(row, file);
    renderTable();
    setProgress({ percent: percent(1) });
  }

  scanning = false;
  if (useAi && useVision) {
    consent.checked = false;
    void refreshUsage(code);
  }
  renderPreviews();
  renderTable();
  refreshSummary();
  if (rows.length) {
    if (mobileLayout.matches) mobileReview.scrollIntoView({block:"start"});
    else resultBody.querySelector(".column-name input")?.focus({preventScroll:true});
  }
}

function appendResult(row, file) {
  row.name = formatRecognizedName(row.name || "");
  rowImages.set(row,file);
  rows.push(row);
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
  if (!button.classList.contains("icon-button")) button.textContent = message;
  button.setAttribute("title", message);
  button.classList.add("copied");
  window.setTimeout(() => {
    if (!button.classList.contains("icon-button")) button.textContent = original;
    button.classList.remove("copied");
    button.setAttribute("title", button.getAttribute("aria-label") || original);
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
      tr.dataset.record = String(rowIndex);
      columns.forEach(([key]) => {
        const td = document.createElement("td");
        td.classList.add(`column-${key}`);
        const fieldWrap = document.createElement("div");
        fieldWrap.className = "field-wrap";

        const control = key === "rawText" ? document.createElement("textarea") : document.createElement("input");
        control.value = row[key] || "";
        const label = t("labels")[key] || t(key);
        control.setAttribute("aria-label", label);
        if (label) td.dataset.label = label;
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

        if (key === "rawText" && row.vision) {
          const source = document.createElement("small");
          source.textContent = t("visionTranscript");
          td.append(source);
        }
        if (key === "rawText" && row.layout?.length) td.append(renderOcrLayout(row));
        if (key === "filename") {
          const status = document.createElement("div");
          status.className = "row-status";
          updateRowStatus(status, row);
          td.append(status);
        }

        if (key !== "filename") {
          const copy = document.createElement("button");
          copy.type = "button";
          copy.className = "copy-field icon-button";
          copy.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
          copy.tabIndex = -1;
          copy.setAttribute("aria-label", t("copyTitle"));
          copy.title = t("copyTitle") + " (Alt+C)";
          control.addEventListener("keydown", event => {
            if (event.altKey && event.code === "KeyC") {
              event.preventDefault();
              copy.click();
            }
          });
          copy.addEventListener("click", () => copyToClipboard(rows[rowIndex][key], copy));
          fieldWrap.append(copy);
        }
        tr.appendChild(td);
      });

      const actionTd = document.createElement("td");
      actionTd.className = "column-actions";
      const photo = document.createElement("button");
      photo.type = "button";
      photo.textContent = t("viewOriginal");
      photo.addEventListener("click", () => showOriginal(rowImages.get(row)));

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

      const actions = document.createElement("div");
      actions.className = "row-actions";
      actions.append(photo, copyRow, swap, del);
      actionTd.append(actions);
      tr.appendChild(actionTd);
      resultBody.appendChild(tr);
    });
  }

  countBadge.textContent = t("count")(rows.length);
  updateMobileReview();
  updateControls();
}

function renderOcrLayout(row) {
  const details = document.createElement("details");
  details.className = "ocr-line-details";
  const caption = document.createElement("summary");
  caption.textContent = t("ocrLayout");
  const list = document.createElement("ul");
  for (const item of row.layout) {
    const line = document.createElement("li");
    const score = item.confidence == null ? "" : `${Math.round(item.confidence)}%`;
    const box = item.box ? `(${item.box.x0}, ${item.box.y0})–(${item.box.x1}, ${item.box.y1})` : "";
    line.textContent = [item.text,score,box].filter(Boolean).join(" · ");
    list.append(line);
  }
  details.append(caption,list);
  if (row.correctedText) {
    const label = document.createElement("label");
    label.textContent = t("correctedOcr");
    const text = document.createElement("textarea");
    text.readOnly = true;
    text.value = row.correctedText;
    label.append(text);
    details.append(label);
  }
  return details;
}

function updateRowStatus(element, row) {
  element.textContent = [t(row.status), row.reason && t(row.reason), row.review?.length && t("needsReview")]
    .filter(Boolean).join(" · ");
  element.classList.toggle("attention", row.status === "failed" || row.status === "localFallback" || Boolean(row.review?.length));
}

async function exportExcel() {
  if (scanning || exporting || !rows.length) return;
  exporting = true;
  updateControls();
  const records = rows.map(row => ({ ...row }));
  const date = new Date().toISOString().slice(0, 10);
  try {
    await downloadCamCardWorkbook(XLSX, records, `${t("filePrefix")}_${date}.xlsx`);
  } catch {
    window.alert(t("exportFailed"));
  } finally {
    exporting = false;
    updateControls();
  }
}

function showOriginal(file) {
  if (!file) return;
  originalUrl = URL.createObjectURL(file);
  originalImage.src = originalUrl;
  originalImage.alt = file.name;
  originalDialog.showModal();
}
originalDialog.addEventListener("close", () => {
  if (originalUrl) URL.revokeObjectURL(originalUrl);
  originalImage.removeAttribute("src");
});
mobilePhoto.addEventListener("click", () => showOriginal(shownPhoto));

function updateMobileReview() {
  activeRecord = Math.max(0, Math.min(activeRecord, rows.length - 1));
  mobileReview.hidden = !rows.length || !mobileLayout.matches;
  previous.disabled = activeRecord === 0;
  next.disabled = activeRecord >= rows.length - 1;
  document.getElementById("recordPosition").textContent = `${activeRecord + 1} / ${rows.length}`;
  resultBody.querySelectorAll("[data-record]").forEach((element, index) => {
    element.classList.toggle("active-record", index === activeRecord);
  });
  const photo = mobileLayout.matches ? rowImages.get(rows[activeRecord]) : undefined;
  if (photo !== shownPhoto) {
    if (mobilePhotoUrl) URL.revokeObjectURL(mobilePhotoUrl);
    mobilePhotoUrl = undefined;
    shownPhoto = photo;
    mobilePhotoImage.removeAttribute("src");
    if (photo) {
      mobilePhotoUrl = URL.createObjectURL(photo);
      mobilePhotoImage.src = mobilePhotoUrl;
    }
  }
  mobilePhoto.hidden = !photo;
  mobilePhoto.setAttribute("aria-label", t("viewOriginal"));
}
function moveRecord(delta) {
  activeRecord += delta;
  updateMobileReview();
  mobileReview.scrollIntoView({block:"start"});
}
previous.addEventListener("click", () => moveRecord(-1));
next.addEventListener("click", () => moveRecord(1));
mobileLayout.addEventListener("change", updateMobileReview);

const visual = window.visualViewport;
if (visual) {
  const updateKeyboardSpace = () => {
    const covered = Math.max(0, window.innerHeight - visual.height - visual.offsetTop);
    document.documentElement.classList.toggle("keyboard-open", mobileLayout.matches && covered > 100);
    if (covered > 100 && resultBody.contains(document.activeElement)) {
      document.activeElement.scrollIntoView({block:"nearest"});
    }
  };
  visual.addEventListener("resize", updateKeyboardSpace);
  visual.addEventListener("scroll", updateKeyboardSpace);
}

applyLanguage(currentUiLanguage);
