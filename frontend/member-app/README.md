# member-app (React)

會員子域使用 React 18 + Vite，並以 Zustand 管理狀態。

## 功能

- OAuth2 / OpenID Connect 登入流程
- 忠誠度點數查詢與加值
- 推播事件：訂閱 `member/registered`、`transaction/committed`

## micro-app 接入點

```ts
export async function bootstrap(props) {
  // 預留：初始化 SSO SDK
}

export async function mount(props) {
  const root = createRoot(props.container.querySelector('#app'));
  root.render(<App baseUrl={props.baseUrl} eventBus={props.eventBus} />);
}

export async function unmount() {
  root.unmount();
}
```

## 樣式策略

- CSS Modules + Tailwind (Just-In-Time)
- Design Token 僅透過 `import { useToken } from '@shell/theme'` 注入

## 待辦

- [ ] scaffold Vite 專案與 `package.json`
- [ ] 串接 Member Service (`/api/members`)
- [ ] 新增 E2E 測試 (Playwright)
