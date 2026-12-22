/**
 * Storage Sync Service
 * Synchronizes auth state across browser tabs using storage events
 */

type StorageSyncCallback = (data: any) => void;

class StorageSync {
  private callbacks: Map<string, Set<StorageSyncCallback>> = new Map();

  /**
   * Initialize storage sync listener
   */
  init() {
    window.addEventListener('storage', (event) => {
      if (!event.key || !event.newValue) return;

      const callbacks = this.callbacks.get(event.key);
      if (callbacks) {
        try {
          const data = JSON.parse(event.newValue);
          callbacks.forEach((callback) => callback(data));
        } catch (err) {
          console.error('Error parsing storage event:', err);
        }
      }
    });
  }

  /**
   * Subscribe to storage changes
   */
  subscribe(key: string, callback: StorageSyncCallback): () => void {
    if (!this.callbacks.has(key)) {
      this.callbacks.set(key, new Set());
    }

    this.callbacks.get(key)!.add(callback);

    // Return unsubscribe function
    return () => {
      this.callbacks.get(key)?.delete(callback);
    };
  }

  /**
   * Set value in both localStorage and sessionStorage
   */
  setAuth(key: string, value: any) {
    const stringValue = JSON.stringify(value);
    localStorage.setItem(key, stringValue);
    // Also update in-memory to trigger immediate update
    window.dispatchEvent(
      new StorageEvent('storage', {
        key,
        newValue: stringValue,
        oldValue: localStorage.getItem(key),
        url: window.location.href,
      })
    );
  }

  /**
   * Get value from localStorage
   */
  getAuth(key: string): any {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  }

  /**
   * Remove value from localStorage
   */
  removeAuth(key: string) {
    localStorage.removeItem(key);
    // Trigger event to notify other tabs
    window.dispatchEvent(
      new StorageEvent('storage', {
        key,
        newValue: null,
        oldValue: localStorage.getItem(key),
        url: window.location.href,
      })
    );
  }
}

export const storageSync = new StorageSync();
