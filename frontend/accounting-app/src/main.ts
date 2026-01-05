import { ApplicationRef } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { AppComponent } from './app/app.component';
import { MICRO_PROPS } from './app/micro-props.token';

export interface MicroProps {
  baseUrl?: string;
  eventBus?: unknown;
}

declare global {
  interface Window {
    __POWERED_BY_QIANKUN__?: boolean;
  }
}

let appRef: ApplicationRef | null = null;

async function mountApp(props?: MicroProps) {
  appRef = await bootstrapApplication(AppComponent, {
    providers: [
      provideHttpClient(withFetch()),
      provideAnimations(),
      { provide: MICRO_PROPS, useValue: props ?? {} }
    ]
  });
}

export async function bootstrap() {
  console.info('[accounting-app] bootstrap');
}

export async function mount(props: MicroProps) {
  await mountApp(props);
}

export async function unmount() {
  await appRef?.destroy();
  const host = document.querySelector('accounting-root');
  if (host) {
    host.innerHTML = '';
  }
  appRef = null;
}

if (!window.__POWERED_BY_QIANKUN__) {
  mountApp();
}
