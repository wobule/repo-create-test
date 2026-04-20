# LineChat

一個 Line 風格的即時通訊 Web App MVP。

## 功能

- 帳號註冊 / 登入 (JWT)
- 好友列表、搜尋使用者、加好友
- 1 對 1 即時聊天 (Socket.IO)
- 群組聊天 (建立群組並邀請好友)
- 傳送文字、圖片、貼圖 (內建 8 款)
- 好友在線 / 離線狀態

## 技術棧

| Layer | Stack |
|---|---|
| 前端 | React 18 + TypeScript + Vite + Tailwind CSS + Zustand + React Router |
| 後端 | Node.js + Express + Socket.IO + TypeScript |
| DB | SQLite (better-sqlite3) |
| 認證 | JWT + bcrypt |
| 上傳 | Multer (圖片,最大 10MB) |

## 專案結構

```
.
├── server/          # Express + Socket.IO + SQLite
├── client/          # React + Vite
└── package.json     # monorepo scripts
```

## 📱 在 iPhone 上 Demo (無需電腦)

本專案已內建 `.devcontainer` 設定,可直接用 **GitHub Codespaces** 跑。

1. 在 iPhone 用 Safari 打開本 repo 的 GitHub 頁面
2. 點右上角 **Code** 按鈕 → 切到 **Codespaces** 分頁
3. 點 **Create codespace on `claude/messaging-app-development-I32Fm`**
4. 等 1–2 分鐘讓容器啟動 + `npm run install:all` 自動跑完
5. 首次 attach 時 `npm run dev` 會自動執行
6. 下方 **PORTS** 分頁會出現 `5173 LineChat Web`,點「地球」圖示或網址就會開啟 App
7. iPhone 上註冊一個帳號,再開一個無痕視窗註冊第二個 → 加好友 → 開聊!

> 💡 Codespaces 免費額度每月 60 小時,用完會自動停機;不用時記得到 GitHub 把 codespace 停掉。

> 💡 想讓另一支手機也能連上,把 `5173` 這個 port 的 visibility 改成 **Public** (PORTS 分頁 → 右鍵 → Port Visibility → Public),把網址傳給對方即可跨裝置聊天。

UI 已針對手機優化:選擇好友後只顯示聊天視窗,點左上角 `‹` 回到列表。

---

## 🖥️ 在電腦上本地開發

### 1. 安裝依賴

```bash
npm run install:all
```

等同於:

```bash
npm install
npm --prefix server install
npm --prefix client install
```

### 2. 啟動開發模式

```bash
npm run dev
```

這會同時啟動:

- Server: <http://localhost:4000>
- Client: <http://localhost:5173>

也可分別啟動:

```bash
npm run dev:server
npm run dev:client
```

### 3. 試用

1. 開瀏覽器連 <http://localhost:5173>,註冊帳號 `alice`。
2. 開另一個無痕視窗或瀏覽器,註冊 `bob`。
3. 在 alice 側點「+ 加好友」,搜尋 `bob` 並加入。
4. 切到「好友」分頁點 bob → 進入 1v1 聊天。
5. 輸入文字、點 😀 傳貼圖、點 🖼️ 傳圖片 — bob 視窗會即時收到。
6. 任一側點「+ 建立群組」,命名並選成員 → 群組聊天。
7. 重新整理頁面 → 歷史訊息仍在 (存在 `server/data.db`)。

## 環境變數

| Name | Default | 說明 |
|---|---|---|
| `PORT` | `4000` | 後端埠 |
| `JWT_SECRET` | `dev-secret-change-me` | **上線務必改** |

## 產出

```bash
npm run build
```

會分別編譯 `server/dist` 與 `client/dist`。

## 資料存放

- DB:`server/data.db` (SQLite,可直接刪除重置)
- 上傳圖片:`server/uploads/`

這兩個路徑皆已在 `.gitignore` 內。

## 未實作 (未來可擴充)

- 已讀分隔線 / 已讀人數
- 語音 / 視訊通話 (WebRTC)
- 推播通知 / PWA
- 端對端加密
