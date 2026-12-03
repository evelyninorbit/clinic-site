# 家醫科診所網站（栖木家醫診所・虛構）

沿用「雜貨品牌形象網站設計」fig 的版型與 Style Guide，改成家醫科診所網站，並加上讓診所自己發文的後台。
Next.js 16（App Router）＋ TypeScript ＋ Tailwind CSS v4 ＋ PostgreSQL（Drizzle ORM）。

> 診所名稱、電話、地址都是虛構的示意資料；範例文章的內文是「示意內容」，正式上線前要由診所提供或醫師審閱。

## 第一次啟動

需要開兩個終端機視窗：一個跑資料庫，一個跑網站。

**視窗 1：啟動資料庫**（保持開著）

```bash
npm install
npm run db:start
```

第一次會花一點時間建立資料庫檔案（存在 `.postgres-data/`）。看到「PostgreSQL 已啟動」就好了。
這是用 npm 套件 `embedded-postgres` 跑起來的真正 PostgreSQL，不用另外安裝 Postgres.app 或 Docker。

**視窗 2：設定並啟動網站**

```bash
cp .env.example .env.local
```

打開 `.env.local` 修改：
- `SESSION_SECRET`：在終端機執行 `openssl rand -base64 32`，把產生的字串貼上
- `ADMIN_EMAIL`、`ADMIN_PASSWORD`：後台登入用的帳號密碼（密碼至少 8 字元）

```bash
npm run db:setup   # 建立資料表＋建立管理員帳號＋匯入 10 篇範例文章
npm run dev
```

- 網站：http://localhost:3000
- 後台：http://localhost:3000/admin

之後每次開發只要：視窗 1 `npm run db:start`，視窗 2 `npm run dev`。

## 指令

| 指令 | 用途 |
| --- | --- |
| `npm run db:start` | 啟動本機資料庫（Ctrl + C 關閉） |
| `npm run db:setup` | 套用 migration＋建立管理員＋匯入範例文章（第一次用） |
| `npm run db:seed` | 重設管理員密碼為 `.env.local` 的值；資料庫沒有文章時才匯入範例文章 |
| `npm run db:generate` | 改了 `src/db/schema.ts` 之後，產生新的 migration SQL |
| `npm run db:migrate` | 把 migration 套用到資料庫 |
| `npm run db:studio` | 開啟 Drizzle Studio，在瀏覽器裡直接看資料表內容 |
| `npm run build` | 正式版 build（**資料庫要先啟動**，因為 build 時會讀文章預先產生頁面） |
| `npm run build:vercel` | 部署用：先套用 migration＋初始資料，再 build（Vercel 會自動執行，見 `vercel.json`） |

## 頁面

| 網址 | 內容 |
| --- | --- |
| `/` | 輪播、關於我們、最新消息、服務項目、門診資訊 |
| `/services` | 主要服務 4 項＋更多門診與檢查 8 項 |
| `/articles` | 所有已發布文章（新到舊） |
| `/articles/[slug]` | 單篇文章、相關服務、相關文章 |
| `/search?q=` | 搜尋文章與服務 |
| `/admin/login` | 後台登入 |
| `/admin` | 文章列表（含草稿）、刪除 |
| `/admin/posts/new`、`/admin/posts/[id]` | 新增／編輯文章 |

## API

| 方法與網址 | 說明 | 需要登入 |
| --- | --- | --- |
| `GET /api/posts?limit=3` | 已發布文章列表（JSON），給網站以外的程式使用 | 否 |
| `GET /api/posts/[slug]` | 單篇已發布文章；草稿或不存在回 404 | 否 |
| `POST /api/admin/uploads` | 上傳圖片（multipart，欄位 `file`，上限 4 MB），回傳 `{ url }` | 是 |
| `GET /uploads/年/月/檔名` | 讀取上傳的圖片（只有本機；部署後圖片直接由 Vercel Blob 提供） | 否 |

文章的新增、修改、刪除用的是 Server Actions（`src/app/admin/actions.ts`），不是 REST API，
因為這些操作只會從自己的後台表單發出，Server Action 不用自己寫 fetch，也能直接拿到驗證錯誤。

## 架構：一篇文章從後台到網站

```
後台表單 PostEditor（Client Component）
  │ 選圖片 → fetch POST /api/admin/uploads → 存到 uploads/（本機）或 Vercel Blob（部署），回傳圖片網址
  │ 按儲存 → 整份表單打包成 JSON → Server Action savePost
  ▼
savePost（src/app/admin/actions.ts）
  │ 1. requireAdmin()：確認已登入
  │ 2. zod 驗證（src/lib/validation.ts）
  │ 3. 寫入資料庫 posts 表（Drizzle）
  │ 4. updateTag("posts")：讓前台的文章快取失效
  ▼
前台頁面 → getPosts() / getPostBySlug()（src/lib/posts.ts）
  'use cache: remote' + cacheTag("posts")：平常讀快取，快取失效後才重新查資料庫
```

## 資料夾重點

```
src/
  db/schema.ts          資料表定義（posts、users）
  db/index.ts           資料庫連線
  lib/posts.ts          前台讀文章（只讀已發布、有快取）
  lib/admin-posts.ts    後台讀文章（含草稿、不快取、先檢查登入）
  lib/session.ts        登入 cookie（JWT）的簽發、驗證、刪除
  lib/dal.ts            getAdmin / requireAdmin：權限檢查
  lib/validation.ts     表單驗證規則（zod）
  lib/storage.ts        上傳圖片的存取（本機存 uploads/，部署存 Vercel Blob）
  lib/upload-limits.ts  圖片大小上限（前後端共用）
  proxy.ts              沒登入就把 /admin 導向登入頁（第一道關卡）
  app/(site)/           網站前台（有 Header、Footer）
  app/admin/            後台
  app/api/              API（Route Handlers）
  components/admin/     後台元件（登入表單、文章編輯器、圖片上傳）
drizzle/                migration SQL（要 commit）
scripts/                資料庫啟動、初始資料
vercel.json             部署設定（build 指令、伺服器地區）
```

## 安全性做了什麼

- 密碼只存 bcrypt 雜湊；登入失敗不透露是帳號錯還是密碼錯
- 登入 cookie：httpOnly（JavaScript 讀不到）、SameSite=Lax、正式環境限 https
- 每個後台頁面、Server Action、上傳 API 都各自檢查登入，不只靠隱藏按鈕或 proxy
- 上傳只收 JPG／PNG／WebP，檢查檔案開頭的位元組而不只看副檔名，4 MB 上限，檔名改成隨機 UUID
- 文章圖片網址只接受網站自己的圖片（`/uploads`、`/images`、自己的 Vercel Blob），不能填任意外部網址
- 讀取上傳圖片時嚴格檢查路徑格式，擋掉 `../` 這類讀取其他檔案的請求
- 所有輸入在伺服器端用 zod 再驗證一次

## 部署到 Vercel（免費方案）

使用三個免費服務，全部在 Vercel 的後台就能建立，只需要一個 GitHub 帳號和一個 Vercel 帳號：

| 服務 | 用途 | 免費額度（2026-12 查詢） |
| --- | --- | --- |
| Vercel Hobby | 執行 Next.js 網站 | 每月 100 GB 流量、100 萬次函式呼叫、4 小時 CPU、圖片最佳化 5,000 次 |
| Neon（從 Vercel 建立） | PostgreSQL 資料庫 | 每個專案 1 GB 儲存、每月 100 CU-hours 運算；閒置 5 分鐘自動休眠 |
| Vercel Blob | 存後台上傳的圖片 | 1 GB 儲存、每月 2,000 次上傳類操作、10 GB 傳輸 |

> Vercel 的服務條款規定 Hobby 方案只能用於個人或非商業用途。這個專案是練習用的虛構診所沒有問題；如果之後真的給診所正式營運使用，要改用付費方案或其他平台。

專案裡已經準備好的設定：
- `vercel.json`：build 指令改成 `npm run build:vercel`（先建資料表、匯入初始資料再 build），伺服器地區設在新加坡 `sin1`，跟資料庫同一區，查詢比較快
- `src/lib/storage.ts`：有 `BLOB_READ_WRITE_TOKEN` 就把圖片存到 Vercel Blob，沒有就存本機 `uploads/`
- `src/lib/posts.ts`：前台快取用 `'use cache: remote'`，Vercel 上多台伺服器共用同一份快取

### 步驟

1. **上傳到 GitHub**：在 GitHub 建立一個新的 repository（可以設成 Private），然後在專案資料夾執行
   ```bash
   git init
   git add .
   git commit -m "first commit"
   git branch -M main
   git remote add origin https://github.com/你的帳號/clinic-site.git
   git push -u origin main
   ```
   `.env.local`、`uploads/`、`.postgres-data/` 都在 `.gitignore` 裡，不會被上傳。
2. **匯入 Vercel**：用 GitHub 帳號登入 Vercel → Add New → Project → 選剛剛的 repository。
   在 Environment Variables 加入三個變數（值不要跟本機一樣，尤其是密碼）：
   - `SESSION_SECRET`：`openssl rand -base64 32` 產生的字串
   - `ADMIN_EMAIL`：後台登入帳號
   - `ADMIN_PASSWORD`：後台密碼（至少 8 字元）

   按 Deploy。**這次會失敗是正常的**，因為還沒有資料庫。
3. **建立資料庫**：專案頁面 → Storage → Create Database → 選 Neon → 地區選 Singapore → 建立後連接（Connect）到這個專案。
   Vercel 會自動加上 `DATABASE_URL`、`DATABASE_URL_UNPOOLED` 等環境變數。
4. **建立圖片儲存**：Storage → Create → Blob → **存取權限選 Public**（網站訪客要看得到圖片）→ 連接到這個專案。
   Vercel 會自動加上 `BLOB_READ_WRITE_TOKEN`。
5. **重新部署**：Deployments → 最新一筆右邊的「⋯」→ Redeploy。build 記錄裡看到「✓ 管理員帳號」「✓ 匯入 10 篇範例文章」就代表資料庫設定成功。
6. **測試**：打開 Vercel 給的網址（`https://專案名稱.vercel.app`），到 `/admin` 登入，發一篇有圖片的文章，確認前台看得到。
7. （建議）確認可以登入後，把 `ADMIN_PASSWORD` 從 Vercel 的環境變數刪掉，密碼就不會一直留在設定裡；之後的部署會沿用資料庫裡的帳號。

之後只要 `git push` 到 main，Vercel 就會自動重新部署。

> Vercel 後台的按鈕名稱可能會跟上面寫的略有不同，找意思相近的選項即可。

### 免費方案要注意的地方

- **第一次開網頁比較慢**：Neon 閒置 5 分鐘會休眠，之後第一個請求要等資料庫醒來（通常不到一秒）。
- **額度用完會暫停**：Vercel Hobby 超過額度不會扣錢，但該功能會暫停到 30 天後才恢復。練習用的流量不太可能碰到。
- **圖片上限 4 MB**：Vercel 的伺服器函式一次最多接收 4.5 MB 的請求，所以上傳上限從 5 MB 改成 4 MB。

## 還沒有做的事

- **刪文章不會刪圖片**：被刪除文章用過的圖片還留在 `uploads/` 或 Vercel Blob，之後可以加清理功能
- **草稿預覽**：目前草稿只能在後台編輯，還不能先看前台的樣子
- **改密碼**：沒有後台介面，目前是改環境變數的 `ADMIN_PASSWORD` 後重新執行 `db:seed`（部署時重新部署一次）
- **手機版**：目前只做了桌機版面

## 圖片（網站固定版面用的）

`public/images/` 裡目前都是**佔位圖**，圖上標了用途和建議尺寸。換正式照片時用同樣的檔名覆蓋即可，不用改程式。
後台上傳的文章圖片存在 `uploads/`（部署後存在 Vercel Blob），不在 `public/` 裡。

| 資料夾 | 用途 | 建議尺寸 |
| --- | --- | --- |
| `hero/home-1~4.jpg` | 首頁輪播 | 2880×1840 |
| `hero/services.jpg`、`hero/articles.jpg` | 分頁 Hero | 2880×960 |
| `about.jpg` | 關於我們 | 1000×1000 |
| `services/*.jpg` | 服務卡（會被裁成正方形、直式、橫式） | 1200×1200，主體置中 |
| `posts/*.jpg` | 範例文章封面 | 2880×1600，主體置中 |
| `placeholders/content-1~3.jpg` | 範例文章內圖 | 1600×1000 |
