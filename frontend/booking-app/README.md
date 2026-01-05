# booking-app (Vue)

訂票子域採用 Vue 3 + Vite，Pinia 管理狀態，並以 Vue Router 控制艙等/航段頁面。

## 功能

- 會員查詢後的跨航段搜尋
- 與 Booking Service（Node.js）之 REST + MQTT 整合
- 訂位草稿暫存與 rollback 機制

## Qiankun 介接

```ts
let app;

export async function mount(props) {
  app = createApp(App);
  app.use(createRouter(props.baseRoute));
  app.provide('eventBus', props.eventBus);
  app.mount(props.container ? props.container.querySelector('#app') : '#app');
}

export async function unmount() {
  app.unmount();
  app = null;
}
```

## 樣式與隔離

- Scoped SCSS + CSS Modules
- 針對 `body` 類型變動由 shell-portal 透過 CustomEvent 通知

## 待辦

- [ ] scaffold Vue 專案與 `package.json`
- [ ] 與 MQTT 主題 `booking/created` 整合
- [ ] 補上 Contract Tests（Pact）
