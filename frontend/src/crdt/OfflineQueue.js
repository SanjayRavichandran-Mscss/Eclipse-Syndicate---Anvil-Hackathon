// Offline Queue - Stores operations when offline, syncs when online
class OfflineQueue {
  constructor(engine, apiUrl) {
    this.engine = engine;
    this.apiUrl = apiUrl;
    this.queue = [];
    this.isSyncing = false;
    this.loadFromStorage();
  }

  // Add operation to queue
  addOperation(operation) {
    const queuedOp = {
      id: `op_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      ...operation,
      queuedAt: Date.now(),
      retryCount: 0
    };
    
    this.queue.push(queuedOp);
    this.saveToStorage();
    
    console.log(`[OfflineQueue] Added operation: ${operation.type}`);
    return queuedOp;
  }

  // Sync all pending operations when online
  async syncAll() {
    if (this.isSyncing) return;
    if (this.queue.length === 0) return;
    
    this.isSyncing = true;
    console.log(`[OfflineQueue] Syncing ${this.queue.length} pending operations...`);
    
    for (const op of this.queue) {
      try {
        await this.executeOperation(op);
        op.synced = true;
        op.syncedAt = Date.now();
        console.log(`[OfflineQueue] Synced: ${op.type}`);
      } catch (err) {
        op.retryCount++;
        console.error(`[OfflineQueue] Failed to sync ${op.type}:`, err);
      }
    }
    
    // Remove synced operations
    this.queue = this.queue.filter(op => !op.synced);
    this.saveToStorage();
    this.isSyncing = false;
    
    return this.queue.length;
  }

  // Execute a queued operation
  async executeOperation(op) {
    switch (op.type) {
      case 'CREATE_TASK':
        const newTask = this.engine.createTask(
          op.data.title,
          op.data.description,
          op.data.assigneeId,
          op.data.assigneeName,
          op.data.assigneeDesignation
        );
        return newTask;
        
      case 'UPDATE_TASK':
        return this.engine.updateTaskField(
          op.data.taskId,
          op.data.field,
          op.data.value,
          op.data.updatedBy,
          op.data.updatedByName
        );
        
      case 'DELETE_TASK':
        return this.engine.deleteTask(
          op.data.taskId,
          op.data.deletedBy,
          op.data.deletedByName
        );
        
      default:
        throw new Error(`Unknown operation type: ${op.type}`);
    }
  }

  // Save queue to localStorage
  saveToStorage() {
    localStorage.setItem('offline_queue', JSON.stringify(this.queue));
  }

  // Load queue from localStorage
  loadFromStorage() {
    const saved = localStorage.getItem('offline_queue');
    if (saved) {
      try {
        this.queue = JSON.parse(saved);
        console.log(`[OfflineQueue] Loaded ${this.queue.length} pending operations`);
      } catch (err) {
        console.error('Failed to load offline queue:', err);
      }
    }
  }

  // Get pending count
  getPendingCount() {
    return this.queue.length;
  }
}

export default OfflineQueue;