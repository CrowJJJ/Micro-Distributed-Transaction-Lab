# Micro-Distributed-Transaction-Lab

🚀 微服務分散式交易實驗室｜高效能、強一致、事件驅動

本專案為**中正資工碩士研究《基於 MQTT 協定之服務微型化交易實踐》**的核心實踐，聚焦於：

- **分散式數據強一致性**：2PC 協調跨語言微服務，維持 ACID
- **極致通訊效能**：MQTT 事件驅動，比傳統 HTTP 低延遲 90 倍以上
- **Polyglot + DDD**：Go、Python、Node.js、.NET Core 共存並以戰略/戰術設計界定界線
- **Micro Frontends**：React、Vue、Angular 子應用共享同一基座仍保有自治

> 先完成前端基座與子應用接入，再逐步擴展後端分散式交易場景。

## 快速開始

- **環境需求**：Node.js ≥ 18、pnpm ≥ 8、Go 1.21、Python 3.11、.NET 8、Docker（可選，用於一次啟動 Mosquitto/DB）。
- **安裝依賴**：

```bash
pnpm install                # 安裝所有微前端依賴
dotnet restore backend/services/accounting-service/AccountingService.sln
pip install -r backend/services/member-service/requirements.txt
npm install --prefix backend/services/booking-service
go mod download -C backend/services/api-gateway
```

- **啟動順序（推薦）**：
	1. `pnpm dev:member`、`pnpm dev:booking`、`pnpm dev:accounting`（三個子應用獨立跑在 4173/4174/4175）
	2. `pnpm dev:shell`（基座於 5173，自動載入子應用）
	3. `go run ./cmd`（API Gateway，負責 2PC 與 HTTP↔MQTT）
	4. `python backend/services/member-service/app.py`
	5. `npm run dev --prefix backend/services/booking-service`
	6. `dotnet run --project backend/services/accounting-service/src/AccountingService.Api`
	7. `docker compose up` 於 `backend/infrastructure`（啟動 Mosquitto / PostgreSQL，如需事件溯源）

- **環境變數重點**：

| 變數 | 服務 | 預設 | 說明 |
|------|------|------|------|
| `MQTT_BROKER` | API Gateway / Member / Booking | `mqtt://localhost:1883` | MQTT 連線字串 |
| `VITE_MQTT_WS` | shell-portal | `ws://localhost:15675/ws` | WebSocket Bridge，若未啟動可暫時移除 |
| `API_BASE` | 各前端子應用 | `http://localhost:8080` | 透過 Qiankun props 注入 |

> 建議在 `frontend/.env`、各後端服務 `.env` 中管理變數，並提供 `.env.example` 方便協作者。

## 前端｜Micro Frontends

前端工作區位於 [frontend/README.md](frontend/README.md)，基座採 **MicroApp + Qiankun + single-spa** 管理生命週期，優先落實以下能力：

### 生命週期管理

- `registerMicroApps` 以 `bootstrap → mount → unmount` 保證資源釋放，詳見 [frontend/shell-portal/README.md](frontend/shell-portal/README.md)。
- `prefetch` 策略與 lazy mount 避免首頁阻塞，並允許依負載調整載入優先序。
- 每個子應用公開 `init()`，供基座在 `beforeMount` 注入 API Gateway base URL、MQTT token 等設定。

### JS／樣式隔離

- Qiankun Proxy Sandbox + SystemJS Loader 確保全域變數不外洩。
- shell-portal 會為每個子應用注入 `data-app`，React/Vue 使用 CSS Modules，Angular 使用 Shadow DOM，避免樣式互相污染。
- 以 RxJS event bus 管理跨應用狀態，並在 `afterUnmount` 清理監聽器，維持沙箱純淨。

### 多框架並存

| 子應用 | 技術 | 範疇 | 亮點 |
|--------|------|------|------|
| member-app | React 18 + Zustand | 會員 | 與 Member Service MQTT 主題 `member/registered` 即時同步 ([frontend/member-app/README.md](frontend/member-app/README.md)) |
| booking-app | Vue 3 + Pinia | 訂票 | 透過 event bus 觸發 2PC，並監看 `booking/created` ([frontend/booking-app/README.md](frontend/booking-app/README.md)) |
| accounting-app | Angular 17 + NgRx | 會計 | 顯示 2PC 狀態機與事件溯源 ([frontend/accounting-app/README.md](frontend/accounting-app/README.md)) |

## 後端｜Polyglot 微服務與 DDD

| 服務 | 語言 | 位置 | 功能 |
|------|------|------|------|
| API Gateway | Go + Gin | [backend/services/api-gateway](backend/services/api-gateway) | MQTT 協調者、REST ↔ MQTT 轉換器 ([internal/handler/transaction.go](backend/services/api-gateway/internal/handler/transaction.go)) |
| Member Service | Python + Flask | [backend/services/member-service](backend/services/member-service) | 會員註冊、MQTT 事件 `member/registered` |
| Booking Service | Node.js + Express | [backend/services/booking-service](backend/services/booking-service) | 訂單草稿、`booking/*` 主題發佈 |
| Accounting Service | .NET 8 | [backend/services/accounting-service](backend/services/accounting-service) | DDD 聚合根、2PC 資料層 |

### 戰略設計（獨立資料庫）

- 每個微服務擁有自己的存儲與 schema；例如會計域透過 [backend/services/accounting-service/src/AccountingService.Infrastructure/Persistence/AccountingDbContext.cs](backend/services/accounting-service/src/AccountingService.Infrastructure/Persistence/AccountingDbContext.cs) 管理 EF Core Migrations。
- API Gateway 僅作協調與前置檢查，所有狀態寫入由各服務自行處理，符合 Bounded Context 概念。

### 戰術設計（四層式）

- **聚合根**：交易聚合定義於 [backend/services/accounting-service/src/AccountingService.Domain/Entities/Transaction.cs](backend/services/accounting-service/src/AccountingService.Domain/Entities/Transaction.cs)，負責狀態機 (Preparing → Prepared → Committed/RolledBack)。
- **倉儲模式**：介面 [backend/services/accounting-service/src/AccountingService.Domain/Repositories/ITransactionRepository.cs](backend/services/accounting-service/src/AccountingService.Domain/Repositories/ITransactionRepository.cs) 配合 Infrastructure 實作，將資料庫細節隔離。
- **應用層**：MediatR handlers 如 [backend/services/accounting-service/src/AccountingService.Application/Handlers/PrepareTransactionHandler.cs](backend/services/accounting-service/src/AccountingService.Application/Handlers/PrepareTransactionHandler.cs) 組織用戶案例，維持無狀態協調。
- **基礎層**：Infrastructure 將 EF Core、MQTT、Outbox 等技術細節封裝，其他層僅透過介面互動。

## 分散式交易與訊息中介

### MQTT 93x 效能優勢

[backend/docs/MQTT-vs-HTTP.md](backend/docs/MQTT-vs-HTTP.md) 的實測顯示：$0.5\text{ms}$ 平均延遲、20{,}000 msg/s 吞吐量，較 HTTP/REST 快 **90 倍** 並節省 8 倍記憶體。所有微服務都透過 MQTT Broker 接收事件，僅在必要時退回 HTTP。

### 2PC + Event Sourcing

- 流程說明詳載於 [backend/docs/2PC-Protocol.md](backend/docs/2PC-Protocol.md)：API Gateway 先發送 `accounting/prepare`，各服務鎖定資源並回覆 READY/ABORT。
- Accounting Service 於 `Transaction` 聚合中記錄所有狀態轉換，充當輕量事件溯源；`CommitTransactionHandler` 會在成功後透過 MQTT 發佈 `accounting/commit`，並將事件追加至資料庫以供稽核。
- Event Store 可透過 Outbox 模式同步至前端 accounting-app，提供即時時間軸。

### Actor Model 協作層

- [backend/docs/Actor-Model.md](backend/docs/Actor-Model.md) 描述 Rust (Actix) 與 Scala (Akka Typed) 雙語系 Actor Gateway 設計，強化 MQTT 事件的隔離性與自我修復能力。
- Actor 透過 Supervision Tree 實踐 "Let It Crash"，在高併發交易時保證訊息順序與背壓控制。

## 驗證與觀測

- **Health Checks**：
	- Gateway: `GET http://localhost:8080/health`
	- Member Service: `GET http://localhost:5001/health`
	- Booking Service: `GET http://localhost:5002/health`
	- Accounting API: `GET http://localhost:5003/health`
- **2PC 走查**：透過 `POST /api/transactions/start` 觸發，使用 MQTT Explorer 觀察 `accounting/prepare|commit|rollback` 主題；前端 accounting-app 會即時顯示狀態。
- **MQTT vs HTTP 效能**：執行 [backend/docs/MQTT-vs-HTTP.md](backend/docs/MQTT-vs-HTTP.md) 中的 JMeter 腳本，可重現 $0.5\text{ms}$ 延遲與 20{,}000 msg/s 吞吐量。

## 快速導覽

- 前端基座與微前端：見 [frontend/README.md](frontend/README.md)
- MQTT 效能研究：見 [backend/docs/MQTT-vs-HTTP.md](backend/docs/MQTT-vs-HTTP.md)
- 二階段提交詳細流程：見 [backend/docs/2PC-Protocol.md](backend/docs/2PC-Protocol.md)
- Actor Model 設計：見 [backend/docs/Actor-Model.md](backend/docs/Actor-Model.md)

> 歡迎依需求擴充對應子服務與前端子應用，或在 frontend/ 目錄建立實際程式碼後提交。
