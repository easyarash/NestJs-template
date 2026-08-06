import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Subject } from 'rxjs';

export interface SseEvent<T = unknown> {
  type: string;
  data: T;
}

/**
 * Generic Subject-based SSE broadcaster keyed by an arbitrary job/user id.
 * Extend this per feature (e.g. AutoPlanSseService, ImportSseService) or use
 * directly for simple cases. Each key gets its own Subject so clients only
 * receive events for the job they're subscribed to.
 */
@Injectable()
export class SseBaseService<T = unknown> implements OnModuleDestroy {
  private readonly logger = new Logger(SseBaseService.name);
  private readonly streams = new Map<string, Subject<SseEvent<T>>>();

  private getOrCreate(key: string): Subject<SseEvent<T>> {
    let subject = this.streams.get(key);
    if (!subject) {
      subject = new Subject<SseEvent<T>>();
      this.streams.set(key, subject);
    }
    return subject;
  }

  subscribe(key: string) {
    return this.getOrCreate(key).asObservable();
  }

  emit(key: string, event: SseEvent<T>) {
    this.getOrCreate(key).next(event);
  }

  /** Call when a job finishes so subscribers close cleanly and the map doesn't leak. */
  complete(key: string) {
    const subject = this.streams.get(key);
    if (subject) {
      subject.complete();
      this.streams.delete(key);
    }
  }

  error(key: string, err: unknown) {
    const subject = this.streams.get(key);
    if (subject) {
      subject.error(err);
      this.streams.delete(key);
    }
  }

  onModuleDestroy() {
    this.streams.forEach((subject) => subject.complete());
    this.streams.clear();
    this.logger.log('All SSE streams closed on shutdown');
  }
}
