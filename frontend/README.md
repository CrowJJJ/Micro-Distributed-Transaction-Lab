# Micro Frontend Workspace

本資料夾負責展示微前端基座與三個子域應用（會員、訂票、會計）的協作方式。基座採用 **MicroApp + Qiankun + single-spa** 組合，兼具細膩的生命週期管理與彈性的沙箱隔離能力，讓不同框架的團隊可以以最小摩擦共存。

## 架構重點

| 元件 | 技術 | 角色 |
|------|------|------|
| shell-portal | React 18 + Qiankun | 微前端基座、路由守門人、全域事件匯流排 |
| member-app | React 18 + Zustand | 會員域，處理登入、會員資料、忠誠度計畫 |
| booking-app | Vue 3 + Pinia | 訂票域，處理航段/艙等查詢與預訂流程 |
| accounting-app | Angular 17 + NgRx | 會計域，對應分散式交易儀表板與核帳流程 |

> **優先順序**：依照需求，請先完成 shell-portal，再逐步接入 React/Vue/Angular 子應用。

## 生命週期管理

- 使用 `registerMicroApps` 描述 `bootstrap → mount → unmount` 三段流程，確保服務切換時能正確釋放資源。
- 透過 `prefetch: 'all'` 與 `defer: true` 策略，避免首屏阻塞；低頻子應用採 lazy load。
- 所有子應用需導出 `init()`，以便在 `beforeMount` 注入跨域依賴（例如 API Gateway base URL）。

## JS 沙箱隔離

1. **Proxy Sandbox**：Qiankun 內建 `ProxySandbox`，避免全域變數滲出。
2. **Scoped Module Loader**：以 SystemJS 包裝各子應用 bundle，禁止 `window` 污染。
3. **事件清理約定**：`window.addEventListener` 必須在 `beforeUnmount` 手動移除，確保完全釋放。

## 樣式隔離

- shell-portal 對所有子應用注入自動化的 `data-app="{name}"`，搭配 PostCSS 自動前綴。
- React 與 Vue 採 CSS Modules，Angular 使用 ViewEncapsulation.ShadowDom，避免樣式衝突。
- 全域 Design Token 只透過 CSS Variables 暴露（`--color-brand-primary` 等），其餘樣式於子應用私有管理。

## 資料通信

- **跨應用事件匯流排**：shell-portal 以 RxJS `BehaviorSubject` 實作核心事件（`auth`, `transaction`, `theme`）。
- **MQTT Bridge**：member-app 與 booking-app 透過 WebSocket Gateway 接入 Mosquitto，取得服務端推播。
- **共享狀態最小化**：除了認證與交易摘要，其餘資料由各子域自行管理，避免違反 Bounded Context。

## 專案結構（建議）

```
frontend/
├── shell-portal/        # React + Qiankun 基座
├── member-app/          # React 會員域微前端
├── booking-app/         # Vue 訂票域微前端
└── accounting-app/      # Angular 會計域微前端
```

各資料夾請保留 `package.json`, `src/`, `vite.config.ts`（或 Angular CLI 設定）等標準結構。若使用 PNPM Workspace，可在 `frontend/package.json` 內以 `"packages": ["shell-portal", "*/app"]` 描述。

## 開發流程

1. **安裝依賴**：在 `frontend/` 根目錄執行 `pnpm install`（或 `npm install`），以建立 workspace 鏈結。
2. **啟動基座**：`pnpm --filter shell-portal dev`，確保 Qiankun 容器於 `http://localhost:5173` 啟動。
3. **啟動子應用**：於各資料夾分別執行 `pnpm dev`，並確認 `manifest.json` 中的 `entry` URL 與基座相符。
4. **整合驗證**：打開基座 URL，檢查 lifecycle logs、sandbox 狀態以及跨框架資料流。

> 若需更多細節，請參考各子資料夾的 README 以及根目錄的技術決策紀錄 (ADR)。
