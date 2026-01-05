# 專案完成度總覽

| 模組 | 完成度 | 說明 |
|------|--------|------|
| 前端 Shell Portal | 70% | 具備 React + Qiankun + MicroApp 架構、事件匯流排與 MQTT Bridge，尚缺與子應用實際資料串接與錯誤 fallback。 |
| member-app (React) | 60% | 完成 Qiankun lifecycle、Zustand state、API 客戶端；尚未串接真實認證與 MQTT 即時同步。 |
| booking-app (Vue) | 55% | 有 Pinia store、路由與列表 UI，但尚未串接 API Gateway / 2PC 流程、缺乏表單與狀態管理。 |
| accounting-app (Angular) | 50% | Standalone component + NgRx 架構雛形，需接入實際交易 API 及事件溯源即時更新。 |
| API Gateway (Go) | 65% | Gin + MQTT 協調與 2PC Prepare API 已就緒，但缺少完整 commit/rollback 流程與狀態查詢。 |
| Member Service (Python) | 70% | REST + MQTT 流程可用，需加上持久化與認證。 |
| Booking Service (Node) | 60% | API + MQTT 發佈完成，但仍為 in-memory storage，缺乏資料庫與交易鎖。 |
| Accounting Service (.NET) | 75% | DDD 四層架構、交易聚合與 Handler 具備，尚需 Event Sourcing/Outbox 及對外 API。 |
| Docs (MQTT/2PC/Actor) | 80% | 設計文件齊全，仍需觀測性、部署流程補充。 |

## TODO List

1. **一鍵啟動**
   - [ ] `backend/infrastructure` 擴充 docker-compose 或 Taskfile，整合 Mosquitto、DB、API Gateway 與各語言服務。
   - [ ] 提供 `frontend/.env.example`、後端 `.env.example`，記錄 MQTT、API_BASE、PORT 等變數。

2. **端到端 2PC Demo**
   - [ ] 在 API Gateway 實作 commit/rollback 流程與狀態查詢 API。
   - [ ] 前端 accounting-app 串接 `/api/transactions` 並顯示完整狀態機。
   - [ ] 撰寫 Postman / Thunder Client collection，示範交易流程。

3. **觀測性與錯誤處理**
   - [ ] 為每個服務加入結構化日誌 (Zap/Serilog 等) 與 Trace ID。
   - [ ] 實作 Prometheus 指標（API Gateway 作為入口）。
   - [ ] shell-portal MQTT bridge 新增連線失敗提示與重試策略。

4. **安全與治理**
   - [ ] Gateway 加入 JWT/OAuth 驗證範例。
   - [ ] MQTT Broker 設定 ACL + TLS。
   - [ ] 服務間通訊加入 service token。

5. **CI/CD 與部署**
   - [ ] 建立 GitHub Actions（安裝依賴、`pnpm -r build`、`dotnet test`、`go test`、`pytest`）。
   - [ ] 撰寫容器化/Helm 指南，描述如何於 K8s 或雲端部署。

6. **資料持久化與韌性**
   - [ ] Booking/Member Service 接上資料庫（PostgreSQL / Mongo）與 migrations。
   - [ ] Accounting Service 建立 Event Store + Outbox，提供重播 API。
   - [ ] Actor Gateway PoC（Rust/Scala）實作並與 MQTT 整合。

> 更新日期：2026-01-05
