# shell-portal

React 18 + Vite 打造的微前端基座，內建 Qiankun 與 single-spa runtime，負責：

- 動態註冊/卸載 React、Vue、Angular 子應用
- 統一維護 Router 與 Auth 狀態
- 封裝跨應用事件匯流排與 MQTT WebSocket Bridge

## 核心實作

1. `src/micro-apps.ts` 描述 `registerMicroApps` 清單，並掛載擴充 lifecycle hook（`beforeLoad`, `afterMount`, `afterUnmount`）。
2. `src/sandbox/legacy.ts` 提供 fallback 沙箱，當瀏覽器不支援 `Proxy` 時改用 Snapshot Sandbox。
3. `src/event-bus.ts` 以 RxJS `Subject` 暴露 `publish()` / `select()` API，供子應用透過 `window.__MICRO_APP_BUS__` 存取。
4. `src/mqtt/bridge.ts` 與 API Gateway 的 `/ws/mqtt` 通道握手，將 MQTT 訊息再分發給不同子應用。

## 待辦事項

- [ ] 建立實際 Vite 腳手架並提交 `package.json`
- [ ] 與 API Gateway 的 OAuth2 provider 串接
- [ ] 加入 Lighthouse 自動化檢查
