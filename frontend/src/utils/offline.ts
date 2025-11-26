// Offline-first strategy utilities
export class OfflineStorage {
  private storage: Storage;

  constructor() {
    this.storage = typeof window !== 'undefined' ? localStorage : ({} as Storage);
  }

  setItem(key: string, value: any): void {
    try {
      this.storage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Failed to save to offline storage:', error);
    }
  }

  getItem<T>(key: string): T | null {
    try {
      const item = this.storage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Failed to read from offline storage:', error);
      return null;
    }
  }

  removeItem(key: string): void {
    try {
      this.storage.removeItem(key);
    } catch (error) {
      console.error('Failed to remove from offline storage:', error);
    }
  }

  clear(): void {
    try {
      this.storage.clear();
    } catch (error) {
      console.error('Failed to clear offline storage:', error);
    }
  }
}

export const offlineStorage = new OfflineStorage();

// Queue for offline requests
export class OfflineQueue {
  private queue: Array<{
    id: string;
    method: string;
    url: string;
    data?: any;
    timestamp: number;
  }> = [];

  constructor() {
    this.loadQueue();
  }

  private loadQueue(): void {
    const saved = offlineStorage.getItem<typeof this.queue>('offline_queue');
    if (saved) {
      this.queue = saved;
    }
  }

  private saveQueue(): void {
    offlineStorage.setItem('offline_queue', this.queue);
  }

  add(method: string, url: string, data?: any): string {
    const id = `${Date.now()}-${Math.random()}`;
    this.queue.push({
      id,
      method,
      url,
      data,
      timestamp: Date.now(),
    });
    this.saveQueue();
    return id;
  }

  getAll(): typeof this.queue {
    return [...this.queue];
  }

  remove(id: string): void {
    this.queue = this.queue.filter((item) => item.id !== id);
    this.saveQueue();
  }

  clear(): void {
    this.queue = [];
    this.saveQueue();
  }
}

export const offlineQueue = new OfflineQueue();

