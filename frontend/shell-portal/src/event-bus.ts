import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export type BusTopic = 'auth' | 'transaction' | 'theme';

interface BusPayload<T = unknown> {
  topic: BusTopic;
  data: T;
}

class EventBus {
  private stream = new BehaviorSubject<BusPayload | null>(null);

  publish<T>(topic: BusTopic, data: T) {
    this.stream.next({ topic, data });
  }

  select<T = unknown>(topic: BusTopic): Observable<T> {
    return this.stream.pipe(
      map((event) => (event?.topic === topic ? (event.data as T) : undefined)),
      map((payload) => payload as T)
    );
  }
}

export const eventBus = new EventBus();
export type PortalEventBus = EventBus;
