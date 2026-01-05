import { InjectionToken } from '@angular/core';
import type { MicroProps } from '../main';

export const MICRO_PROPS = new InjectionToken<MicroProps>('MICRO_PROPS', {
  providedIn: 'root',
  factory: () => ({})
});
