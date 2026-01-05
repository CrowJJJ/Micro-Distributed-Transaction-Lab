# accounting-app (Angular)

會計子域選擇 Angular 17 + Standalone Components，NgRx 作為狀態管理，以便對接 .NET 會計微服務的 2PC 交易狀態。

## 功能概述

- 整合 Accounting Service `/api/transactions` API
- 實時顯示 2PC 流程狀態 (Prepare → Commit → Rollback)
- 事件溯源時間軸與異常告警

## Lifecycle 實作

```ts
export const bootstrap = async (props: MicroAppProps) => {
  const platform = await platformBrowserDynamic([{ provide: EVENT_BUS, useValue: props.eventBus }]);
  return platform.bootstrapModule(AppModule);
};

export const mount = bootstrap;
export const unmount = async () => {
  const appRoot = document.querySelector('accounting-root');
  appRoot?.remove();
};
```

## 風格與無障礙

- Angular CDK Theming + shell token，搭配 `prefers-color-scheme`
- 以 `@angular/cdk/a11y` 提供鍵盤導覽

## 待辦

- [ ] scaffold Angular 專案與 `package.json`
- [ ] 加入 NgRx Entity 管理交易集合
- [ ] 連結 Event Sourcing Stream (SSE / MQTT)
