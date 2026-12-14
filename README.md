# 免費名片辨識器 2.0

以 Tesseract.js 在瀏覽器辨識多張名片，校對後用 SheetJS 匯出 Excel。支援繁中、英文、韓文、日文與混合名片。原版預設的繁中＋英文＋韓文仍是預設選項，日文為主時可選日文＋英文，四語混排時可選四語。

原版 Git 快照是 `snapshot/ocr-1.0-pre-ai`（`ce27ab8`），升級分支是 `feat/ocr-2-ai`。前端仍可用 GitHub Pages 靜態託管。原本的檔名自然排序、欄位複製及姓名／公司互換均保留。匯出的 Excel 使用導入模板中的 `camcard_excel` 工作表與 24 欄順序。完整地址放入街道1，檔名、公司英文名字、同欄第三筆及之後的聯絡資訊放入備註。姓名欄優先使用 OCR 辨識到的韓文姓名。原始 OCR 全文可在網頁對照，Excel 不含全文。姓名、地址等無法可靠拆分的子欄位保留空白。

## AI 增強與資料流

AI 預設關閉。設定端點後，使用者可開啟開關並輸入管理員提供的存取碼。圖片、檔名、OCR 原文和代碼對照表保留在瀏覽器。瀏覽器會正規化文字，把能辨識的電話、Email、網址與數字片段換成代碼，再將處理後的文字送到 Cloudflare Worker。姓名、公司、地址文字，以及 OCR 破損而未被偵測出的個資仍可能傳送，這個處理方式仍涉及個資。**用真實名片啟用前需由專案擁有者確認這個資料流。**

Worker 使用 `AI.run()` 單次同步推論，未設定 AI Gateway、快取、上傳儲存或內容日誌。Durable Object 只儲存 UTC 日／分鐘計數，程式不寫入 OCR、聯絡值或存取碼。Cloudflare 標準推論的內容不會用來訓練模型，也不在推論後保留，官方條款列出安全及法律例外，營運中繼資料可能保留。瀏覽器仍會從原有 CDN 下載 OCR 程式、語言模型與 Excel 函式庫。 [Cloudflare 資料政策](https://developers.cloudflare.com/workers-ai/platform/data-usage/)

AI 回傳的欄位必須能與 OCR 的連續文字或已知代碼核對。可以調整空格和斷詞，也可以修正有原文支持的常見職稱 OCR 誤字，例如 `Managcr`。公司和品牌沿用原文拼寫及字詞間距。明確的韓文姓名、部門、職稱黏連先在本機拆分，例如 `해외영업팀과장김지수`。Email 和網址只校正可辨識的符號周圍空格，接著再遮罩。AI 可繼續處理複雜語意，每張名片仍最多呼叫一次，不會額外重試。任意改寫姓名、聯絡資訊或整段文字的結果會被拒絕或提示人工確認。待確認欄位保留既有本機候選值，缺少候選時留空。確認提示顯示於網頁，Excel 維持現有欄位結構。請在網頁比對原文後再匯出。

AI 請求無法使用時會直接保留本機欄位。連線、逾時、存取授權、額度／速率、文字長度和無效回應都有失敗提示。授權、額度和服務停用等整批適用的錯誤會停止該批後續 AI 請求。OCR 個別失敗仍會處理後續圖片。沒有自動重試或付費供應商備援。

## 模型評估

查核日期為 2026-12-10。多語能力是選型依據，實際欄位準確率需用同一批測試圖驗證。

| 方案 | 免費限制與速度 | JSON 與多語 | 資料與維運 |
| --- | --- | --- | --- |
| **Workers AI GPT-OSS 20B** | 帳號共用每日 10,000 Neurons，UTC 00:00 重置。模型定位為較低延遲，正式 Worker 延遲待實測 | 官方模型 API 定義 `response_format` 的 JSON Schema；仍需驗證回應與 OCR 證據。用中英韓日文字做測試 | 標準推論不訓練、零內容留存有安全及法律例外。Cloudflare 原生 binding，無需 AI API Key |
| Groq GPT-OSS 20B | Free 30 RPM、1,000 RPD、8,000 TPM、200,000 TPD；組織實際限制以控制台為準。適合低延遲推論，未測本站耗時 | 官方支援 strict JSON Schema。語料辨識仍取決於同一模型及 OCR 輸入 | 一般同步推論預設不保留，但可靠性／濫用調查可能保留最多 30 天；管理員可開啟 ZDR。需另管 API Key、資料控制與供應商額度；本案只採用有查到明確不訓練承諾的已選服務 |
| Workers AI Gemma 4 26B A4B | 與文字推論共用每日 10,000 Neurons；速度也受圖片尺寸與解析度影響，待實測 | 支援直接讀圖，可望利用版面及字形補回 OCR 漏字。尚未測出名片欄位準確率及 JSON 穩定度 | 仍可使用同一 Workers AI 資料政策；直接傳圖片會曝露圖上原始個資，需另外確認 |
| Gemini API 免費層 | 有免費模型及個別速率限制，未為本案測速 | 有多模態和結構化輸出 | 免費服務條款允許利用資料改善產品，並可能由人工檢閱，本案排除 |

[Workers AI 費率](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [GPT-OSS 20B 模型](https://developers.cloudflare.com/workers-ai/models/gpt-oss-20b/) · [Gemma 4 模型](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/) · [Groq 免費速率](https://console.groq.com/docs/rate-limits) · [Groq 結構化輸出](https://console.groq.com/docs/structured-outputs) · [Groq 資料控制](https://console.groq.com/docs/your-data) · [Gemini API 條款](https://ai.google.dev/gemini-api/terms)

### 預估用量

以每張 **1,200 輸入 token＋350 輸出 token** 的假設估算，GPT-OSS 約 **31.4 Neurons／張**（輸入每百萬 token 18,182，輸出每百萬 token 27,273）；100 張約 3,140 Neurons。Worker 限制每 UTC 日最多 100 次、每 UTC 分鐘最多 8 次，請求失敗也占用已預留的次數。每張最多 1,600 字元及 900 輸出 token；實際用量包含規則、JSON Schema、推理輸出等，部署後請用 Cloudflare 帳號的 Workers AI Analytics 驗證。

直接讀圖的 Gemma 4 輸入每百萬 token 9,091 Neurons、輸出 27,273 Neurons。以同樣 350 輸出 token、假設圖片加指示共 2,000 輸入 token，約 **27.7 Neurons／張**；5,000 輸入 token 時約 **55.0 Neurons／張**。這是情境試算，圖像 token 由解析度與模型編碼決定。對比文字基準時，應同時量測照片／壓縮圖的欄位準確率及總處理時間。

**維持 NT$0 的必要條件是帳號一直使用 Workers Free，且只用本案的免費方案。** Cloudflare 免費額度耗盡時會拒絕請求。若帳號切到 Paid，應先停用本 Worker；程式的請求次數限制不能取代帳號的方案上限。假設每日都可用滿本應用上限，30 天最多發起約 3,000 次 AI 請求。

## 桌面與手機校對

桌面版使用固定表頭與檔名、姓名欄。按 Tab 可在欄位間移動，使用 Alt+C 可複製目前欄位。手機版使用同一份資料逐筆校對，可點原始圖片放大，底列提供辨識與匯出操作。掃描時會收合上傳及進階設定，啟用 Vision 時傳輸告知與每批同意仍顯示在主操作區。姓名空格只在辨識進入結果表時校正，人工編輯與 OCR 原文保留原值。

## Staging 的日常名片辨識

在 [Beta 首頁](https://business-card-ai-staging.fionlin.workers.dev/) 選擇或拖入名片。啟用 **Gemma 4 Vision 直接讀圖**、輸入原有 AI 存取碼並同意這一批圖片傳輸後即可開始。AI 關閉時完全在裝置上辨識。Vision 失敗時逐張退回本機 OCR。成功時不執行 Tesseract，Vision 的辨識原文與欄位可在網頁校對。匯出維持 24 欄名片全能王格式，OCR 全文只留在畫面供核對。

瀏覽器重新編碼 JPEG、PNG 或 WebP，移除原檔名與照片中繼資料，長邊最高 2560 px；必要時使用高品質 JPEG。傳輸檔上限 4 MiB。圖片會附帶明確同意信號，Worker 驗證來源、存取碼、格式、大小和配額後，將完整可見卡面直接交給 Workers AI Gemma 4，設定 `store: false`。沒有雲端圖片或辨識內容儲存、AI Gateway、快取或內容日誌。Cloudflare 的標準無狀態推論仍有安全及法律例外，也可能留存營運中繼資料。 [Workers AI 資料政策](https://developers.cloudflare.com/workers-ai/platform/data-usage/)

「查詢 AI 用量」顯示當日 UTC 由模型回報並記帳的 Staging Neurons、筆數及剩餘 Staging 請求。不含未回報用量的失敗，或帳號中的其他服務。精確的帳號免費餘額需有帳號 Analytics 權限，網頁明確標示無法精確取得，沒有新增 Analytics 憑證。用量物件只保存數值。每分鐘 8 次、每日 100 次的 Staging 限制仍適用，批次遇到分鐘限制會等下一個窗口重試一次。帳號免費額度為每日 10,000 Neurons。 [Workers AI 定價](https://developers.cloudflare.com/workers-ai/platform/pricing/)

僅在同源 Staging 的 `ai-config.js` 設定 `globalThis.businessCardVision = true`，並保留既有 Worker endpoint 和存取碼。靜態站加入 `vision-client.js`，Worker 靜態資產將 `/api/*` 優先交由 Worker 處理。先前比較頁的圖片及程式不需要部署。原有 `/api/enhance` 為兼容舊文字介面保留，Vision 頁面不會呼叫這條路徑。

## 照片校正與版面

選取圖片後可在每張縮圖下開啟「照片校正」。可以旋轉、依序選四角矯正斜拍、加強對比及減輕陰影，或對雙欄名片嘗試分散區塊辨識。結果的「OCR 文字位置與信心」有座標及信心分數，並保留原始 OCR 與獨立的校正版。關鍵欄位由原圖與校正版比對，差異及低信心會標為待人工確認。這些操作在裝置上執行。

已用七張虛構名片比較實際 Tesseract、Workers AI、PaddleOCR 本機 CPU 與瀏覽器 WASM。[照片辨識實測](docs/recognition-benchmark.md)包含完整欄位正確率、漏字、空格、延遲與 Neurons 消耗。雲端讀圖只用於虛構資料的驗證。

## 測試與比較

`npm test`（Node.js 24+）測試代碼化與還原、未知值和錯誤 JSON、存取控制、Worker HTTP 回應、UTC 分鐘／每日限制、逾時及本機備援。

Chromium 使用五張 Pillow 產生的繁中、韓文、英文、日文和混排虛構名片。統計 27 個預期有值欄位，忽略大小寫與空白，保留文字和電話等內容差異。時間為單機一次批次的端到端觀測，已快取的 OCR 語言模型會影響時間：

| 路徑 | 欄位正確 | 批次時間 | OCR 整筆失敗 | 帳號 Neurons |
| --- | ---: | ---: | ---: | ---: |
| 原版，原預設語言 | 19/27（70.4%） | 4.71 s | 0/5 | 0 |
| 升級版本機，沿用預設語言 | 19/27（70.4%） | 3.89 s | 0/5 | 0 |
| 升級版本機＋模擬 AI 回應 | 24/27（88.9%） | 5.59 s | 0/5 | 0 |

模擬 AI 的回應由測試提供，用來驗證欄位合併和人工覆核，該分數不能代表實際模型效能。用日文＋英文單獨讀取日文樣本可辨識 `営業部／営業部長` 的原文，比原預設語言讀成 `當業部／當業部長` 更接近印刷文字。瀏覽器也驗證了手機 390 px、批次排序、保留 Excel 欄位與原文、損毀圖片獨立失敗，以及收到 429 後整批改回本機。Wrangler 的乾跑已通過。

公開 GPT-OSS Playground 的五張批次輸出未完成 JSON，縮小到單張後被公開介面的隱私過濾攔下。公開 Gemma 介面提供文字輸入，沒有圖片選擇器。圖像比較與帳號 Neurons 實際消耗仍待補測。

Workers Free 獨立測試站已使用真實 Workers AI 做端到端驗證。相同五張虛構名片以原預設 OCR 語言跑批次，24/27 欄正確（88.9%），耗時 16.44 秒。四張完成 AI 分析，一張日文名片的 AI 回應無效並退回本機。改選日文＋英文後單獨重測，AI 分析成功，該卡 6/6 欄正確。也確認了存取碼錯誤時的 401 和其他來源請求的 403。測試只使用虛構名片。

### 5.2.2 空格校正

使用八份人工編寫的虛構 OCR 文字，涵蓋韓文、繁中、英文、日文及混排，逐欄比對 38 個預期值。分別以舊版及同一 Beta 網址的新版本呼叫 Workers AI 一次，將備援結果也納入。這個測試只衡量欄位拆分、空格與文字核對，不能代表照片 OCR 的整體準確率。

| 方式 | 舊版 | 5.2.2 |
| --- | ---: | ---: |
| 本機欄位與空格規則 | 11/38 | 35/38 |
| 本機＋實際 Workers AI | 19/38 | 38/38 |

在 Beta 另用一張韓文虛構名片圖片完成本機 OCR 和 Excel 下載，確認姓名、部門和職稱拆開，原始 OCR 全文保留。圖片中的 Email 帳號被 OCR 誤讀，但仍正確整理分隔符號周圍的空格。空格校正不猜測原本的拼寫。

### 重跑瀏覽器基準

需要 Python、Pillow、Noto CJK 字型及 Playwright Chromium。從升級分支根目錄執行：

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
stage=$(mktemp -d)
mkdir "$stage/baseline"
git archive snapshot/ocr-1.0-pre-ai | tar -x -C "$stage/baseline"
ln -s "$PWD" "$stage/business-card-ai"
python tests/make-fixtures.py "$stage/fixtures" /usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc
python -m http.server 3100 --bind 127.0.0.1 --directory "$stage"
```

保留伺服器，在另一個終端執行 `node tests/benchmark.mjs http://127.0.0.1:3100 "$stage/fixtures"`（將 `$stage` 換成第一個終端建立的路徑）。可用 `CARD_AI_ENDPOINT` 與 `CARD_AI_ACCESS_CODE` 透過已核准的測試 Worker 跑真實 AI。Worker 的 `ALLOWED_ORIGIN` 必須與測試頁 origin 相同。不要把測試碼寫進設定檔、終端歷史或 Git。

## 測試部署

正式 GitHub Pages 可繼續指向既有分支。在獨立測試站部署（例如另一個 Cloudflare Pages 專案），避免調整現有 repository 的 Pages 來源。

1. 用 Cloudflare 帳號登入 `npx wrangler@4.172.1 login`。在控制台確認 Workers 方案為 **Free**。Workers AI 走原生 binding，無需建立 AI API Key。
2. 建立測試靜態站，只上傳 `index.html`、`styles.css`、`app.js`、`ai.js`、`ai-config.js`、`card-parser.js`、`card-spacing.js`、`image-dialog.js`、`ocr-image.js`、`ocr-layout.js`、`vision-client.js`、`excel-export.js` 與 `camcard-template.xlsx`。保持端點空白可先測本機功能。設定 `worker/wrangler.toml` 的 `ALLOWED_ORIGIN` 為測試站的確切 origin（例如 `https://your-staging.pages.dev`，沒有路徑和結尾斜線）。保持 `ENABLE_CLOUD_AI = "false"`。
3. 先執行 `npx wrangler@4.172.1 deploy --dry-run --config worker/wrangler.toml`，再移除 `--dry-run` 部署獨立的測試 Worker。
4. 生成高熵的隨機存取碼，例如用 `openssl rand -hex 32`，在 `npx wrangler@4.172.1 secret put AI_ACCESS_CODE --config worker/wrangler.toml` 的提示中貼上。只給核准的測試者。此碼是 Worker 的存取憑證，外洩時應旋轉。
5. 測試環境先使用虛構名片。將 `ENABLE_CLOUD_AI` 改成 `"true"` 後重新部署 Worker。把 `ai-config.js` 的端點改為實際 Worker HTTPS 位址（完整路徑為 `/api/enhance`），更新測試靜態站。瀏覽器重新載入後手動打開 AI 並輸入存取碼。比較啟用及關閉後的欄位、時間、失敗率與 Cloudflare Analytics。
6. 真實名片的雲端處理與正式部署需先由專案擁有者確認。停用方式為將 `ENABLE_CLOUD_AI` 改回 `"false"` 後重新部署；拿掉前端端點可將網站切回純本機模式。

### 設定值

| 名稱 | 位置 | 用途 |
| --- | --- | --- |
| `AI_ACCESS_CODE` | Worker secret | 最少 32 字元的高熵共享存取碼。瀏覽器頁面在記憶體使用，未寫入程式碼、Local Storage 或表格 |
| `ALLOWED_ORIGIN` | Worker vars | 單一核准網站 origin。伺服器另外檢查存取碼，CORS 只限定瀏覽器來源 |
| `ENABLE_CLOUD_AI` | Worker vars | 部署預設為 `false`，設定為 `true` 才受理通過驗證的 AI 請求 |
| `AI`／`AI_BUDGET` | Worker bindings | Workers AI 和 SQLite-backed Durable Object |
| `businessCardAiEndpoint` | `ai-config.js` | 可公開的 Worker HTTPS 端點。留白時網站為純本機模式 |

## 原版更新紀錄
### v2 改進
- 改善姓名與公司名稱判斷
- 新增姓名／公司互換按鈕


### v4 多語介面
- 下拉切換繁體中文、韓文、英文
- 網頁標題、按鈕、提示、表格欄名與 Excel 欄位同步切換
- 記住上次選擇的介面語言
- 保留一鍵複製、姓名／公司互換與小貓掌鼠標


### v4.1 檔名自然排序
- 上傳或拖曳圖片後，自動依檔名排序
- 數字檔名使用自然順序，例如 1、2、10
- 預覽、OCR 執行與 Excel 匯出順序一致


### v4.2 欄位排序與新增欄位
表格與 Excel 順序：
姓名、手機、電話、傳真、郵箱、公司、部門、職位、公司英文名字、網址、地址。

其他調整：
- 新增傳真欄位
- 新增公司英文名字欄位
- 檔名與原始辨識文字保留在最後


### v4.2.5
- 新增選填郵遞區號欄位
- 優先從地址同一行辨識郵遞區號
- 郵遞區號不會從原地址刪除
- 保留地址原始空格
- 檔名移回表格與 Excel 第一欄


### v4.2.7 姓名辨識優化
- 支援從「대표이사 신영철」類職稱姓名同行文字拆出姓名
- 支援中文、韓文姓名被 OCR 插入空格後重新合併
- 英文姓名自動移除逗號及 Ph.D.、MBA、CPA 等後綴
- 韓文姓名損壞時可使用英文姓名備援
- 地址內容與空格保持不變


### v4.2.8
- 自動擷取原始檔名最後底線後的數字並補成三位數
- 例如：掃描全能王 2026-7-31 14.23n_13.jpg → 013.jpg
- 表格、預覽、辨識進度與 Excel 使用新檔名
- 原始檔案本身不會被修改
- 介面新增日本語
- 語言切換改為台灣、韓國、美國、日本國旗圓形按鈕


### v4.2.9
- 郵遞區號統一只辨識 5 碼數字
- 保留開頭為 0 的郵遞區號，例如 06120
- 不是 5 碼的數字不會填入郵遞區號欄位
