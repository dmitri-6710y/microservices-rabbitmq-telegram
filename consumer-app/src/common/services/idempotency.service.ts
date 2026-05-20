import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class IdempotencyService {
  private readonly logger = new Logger(IdempotencyService.name);
  private processedIds = new Map<string, number>(); // id => timestamp
  private readonly TTL_MS = 3600000; // 1 hour

  constructor() {
    setInterval(() => this.cleanup(), 60000);
  }

  hasProcessed(id: string): boolean {
    return this.processedIds.has(id);
  }

  markProcessed(id: string): void {
    this.processedIds.set(id, Date.now());
    this.logger.debug(`Message ${id} marked as processed`);
  }

  private cleanup(): void {
    const now = Date.now();
    let deletedCount = 0;
    for (const [id, timestamp] of this.processedIds.entries()) {
      if (now - timestamp > this.TTL_MS) {
        this.processedIds.delete(id);
        deletedCount++;
      }
    }
    if (deletedCount > 0) {
      this.logger.debug(`Cleaned up ${deletedCount} expired ids`);
    }
  }
}