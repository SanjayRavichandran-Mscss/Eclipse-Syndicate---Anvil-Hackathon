// CRDT Engine - Core conflict-free replicated data type logic
class CRDTEngine {
  constructor(peerId, peerName) {
    this.peerId = peerId;
    this.peerName = peerName;
    this.tasks = new Map();        // Map of tasks with version vectors
    this.logs = [];                // Activity log
    this.versionVectors = new Map(); // Per-task version tracking
    this.listeners = new Set();     // UI update listeners
    this.isOnline = navigator.onLine;
    
    // Load from IndexedDB
    this.loadFromStorage();
  }

  // Generate unique ID with peer info
  generateId() {
    return `${this.peerId}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  }

  // Add UI update listener
  addListener(callback) {
    this.listeners.add(callback);
  }

  // Remove listener
  removeListener(callback) {
    this.listeners.delete(callback);
  }

  // Notify all listeners of state change
  notifyListeners() {
    this.listeners.forEach(callback => callback(this.getAllTasks(), this.logs));
    this.saveToStorage();
  }

  // Create a new task (CRDT insert)
// frontend/src/crdt/CRDTEngine.js - Update the createTask method

createTask(title, description, assigneeId, assigneeName, assigneeDesignation) {
  const taskId = this.generateId();
  const now = Date.now();
  
  const task = {
    id: taskId,
    title,
    description: description || '',
    status: 'todo',
    assigneeId,
    assigneeName,
    assigneeDesignation,
    createdBy: this.peerId,
    createdByName: this.peerName,  // ✅ Store creator name
    createdAt: now,
    updatedBy: this.peerId,
    updatedByName: this.peerName,
    updatedAt: now,
    version: 1,
    tombstones: []
  };
  
  this.versionVectors.set(taskId, new Map([[this.peerId, 1]]));
  this.tasks.set(taskId, task);
  
  // ✅ Add log with correct creator name
  this.addLog('CREATE', taskId, title, null, null, this.peerId, this.peerName);
  
  this.notifyListeners();
  this.saveToStorage();
  return task;
}

// frontend/src/crdt/CRDTEngine.js - Update addLog method

addLog(action, taskId, detail, oldValue, newValue, peerId = null, peerName = null) {
  const logEntry = {
    id: this.generateId(),
    timestamp: new Date().toISOString(),
    time: new Date().toLocaleTimeString(),
    date: new Date().toLocaleDateString(),
    action,
    taskId,
    detail,
    oldValue,
    newValue,
    userId: peerId || this.peerId,
    userName: peerName || this.peerName,  // ✅ Use passed name or current user
    peerId: peerId || this.peerId,
    peerName: peerName || this.peerName
  };
  
  this.logs.unshift(logEntry);
  if (this.logs.length > 100) this.logs.pop();
  this.saveLogsToStorage();
}
  // Update task field (cell-level CRDT update)
  updateTaskField(taskId, field, value, updatedBy, updatedByName) {
    const task = this.tasks.get(taskId);
    if (!task || task.deleted) return null;
    
    const oldValue = task[field];
    const now = Date.now();
    
    // CRDT merge logic: concurrent updates to different fields are preserved
    // Concurrent updates to same field use Last-Writer-Wins with version vector
    const currentVersion = this.versionVectors.get(taskId) || new Map();
    const peerVersion = currentVersion.get(this.peerId) || 0;
    
    // Update version vector
    currentVersion.set(this.peerId, peerVersion + 1);
    this.versionVectors.set(taskId, currentVersion);
    
    // Store field history for conflict resolution
    if (!task.fieldHistory) task.fieldHistory = {};
    if (!task.fieldHistory[field]) task.fieldHistory[field] = [];
    
    task.fieldHistory[field].push({
      value: oldValue,
      by: task.updatedBy,
      byName: task.updatedByName,
      at: task.updatedAt,
      version: peerVersion
    });
    
    // Keep last 5 history entries
    if (task.fieldHistory[field].length > 5) task.fieldHistory[field].shift();
    
    // Update the field
    task[field] = value;
    task.updatedBy = updatedBy;
    task.updatedByName = updatedByName;
    task.updatedAt = now;
    task.version = peerVersion + 1;
    
    this.tasks.set(taskId, task);
    
    // Add log entry
    this.addLog('UPDATE', taskId, field, oldValue, value);
    
    this.notifyListeners();
    return task;
  }

  // Delete task (CRUD with tombstone)
  deleteTask(taskId, deletedBy, deletedByName) {
    const task = this.tasks.get(taskId);
    if (!task) return false;
    
    const now = Date.now();
    
    // Store tombstone (preserve data for sync recovery)
    if (!task.tombstones) task.tombstones = [];
    task.tombstones.push({
      deletedBy,
      deletedByName,
      deletedAt: now,
      version: task.version
    });
    
    task.deleted = true;
    task.deletedBy = deletedBy;
    task.deletedByName = deletedByName;
    task.deletedAt = now;
    task.updatedBy = deletedBy;
    task.updatedByName = deletedByName;
    task.updatedAt = now;
    
    this.tasks.set(taskId, task);
    
    // Add log entry
    this.addLog('DELETE', taskId, task.title, null, null);
    
    this.notifyListeners();
    return true;
  }

  // Merge remote task (CRDT merge function - commutative, associative, idempotent)
  mergeRemoteTask(remoteTask, remotePeerId) {
    const localTask = this.tasks.get(remoteTask.id);
    
    // If task doesn't exist locally, just add it
    if (!localTask) {
      // Check if this is a tombstone (deleted task)
      if (remoteTask.deleted) {
        // Add as deleted task with tombstone
        this.tasks.set(remoteTask.id, remoteTask);
      } else {
        this.tasks.set(remoteTask.id, remoteTask);
      }
      
      // Update version vector
      const versionVec = new Map();
      versionVec.set(remotePeerId, remoteTask.version);
      this.versionVectors.set(remoteTask.id, versionVec);
      
      this.addLog('SYNC_ADD', remoteTask.id, remoteTask.title, null, null, remotePeerId);
      this.notifyListeners();
      return;
    }
    
    // Compare version vectors to determine merge strategy
    const localVersion = this.versionVectors.get(remoteTask.id) || new Map();
    const remoteVersion = remoteTask.version || 1;
    const localPeerVersion = localVersion.get(this.peerId) || 0;
    
    // If remote has higher version, it wins
    if (remoteVersion > localPeerVersion) {
      // Cell-level merge: preserve local changes on different fields
      const mergedTask = { ...remoteTask };
      
      // For each field, if local has newer changes and field hasn't been updated remotely
      const fieldsToCheck = ['title', 'description', 'status', 'assigneeId'];
      for (const field of fieldsToCheck) {
        if (localTask[field] !== remoteTask[field]) {
          const localFieldVersion = localTask.fieldHistory?.[field]?.slice(-1)[0]?.version || 0;
          const remoteFieldVersion = remoteTask.fieldHistory?.[field]?.slice(-1)[0]?.version || 0;
          
          // Keep the newer version of each field independently
          if (localFieldVersion > remoteFieldVersion && localTask.updatedAt > remoteTask.updatedAt) {
            mergedTask[field] = localTask[field];
            this.addLog('MERGE_KEPT', remoteTask.id, field, remoteTask[field], localTask[field], remotePeerId);
          } else {
            this.addLog('MERGE_UPDATED', remoteTask.id, field, localTask[field], remoteTask[field], remotePeerId);
          }
        }
      }
      
      mergedTask.updatedAt = Math.max(localTask.updatedAt, remoteTask.updatedAt);
      mergedTask.version = remoteVersion;
      
      // Merge field history
      mergedTask.fieldHistory = {
        ...localTask.fieldHistory,
        ...remoteTask.fieldHistory
      };
      
      this.tasks.set(remoteTask.id, mergedTask);
      
      // Update version vector
      localVersion.set(remotePeerId, remoteVersion);
      this.versionVectors.set(remoteTask.id, localVersion);
      
      this.addLog('SYNC_MERGE', remoteTask.id, remoteTask.title, null, null, remotePeerId);
    }
    
    this.notifyListeners();
  }

  // Get all non-deleted tasks
  getAllTasks() {
    const allTasks = [];
    for (const [id, task] of this.tasks) {
      if (!task.deleted) {
        allTasks.push({ ...task });
      }
    }
    // Sort by creation time (newest first)
    return allTasks.sort((a, b) => b.createdAt - a.createdAt);
  }

  // Get tasks by assignee
  getTasksByAssignee(assigneeId) {
    return this.getAllTasks().filter(task => task.assigneeId === assigneeId);
  }

  // Add activity log
  addLog(action, taskId, detail, oldValue, newValue, peerId = null) {
    const logEntry = {
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      time: new Date().toLocaleTimeString(),
      date: new Date().toLocaleDateString(),
      action,
      taskId,
      detail,
      oldValue,
      newValue,
      peer: peerId || this.peerId,
      peerName: peerId ? `Peer ${peerId}` : this.peerName,
      userId: this.peerId,
      userName: this.peerName
    };
    
    this.logs.unshift(logEntry); // Add to beginning (newest first)
    
    // Keep only last 100 logs
    if (this.logs.length > 100) this.logs.pop();
    
    // Save to storage
    this.saveLogsToStorage();
  }

  // Get all logs
  getLogs() {
    return this.logs;
  }

  // Export full state for sync
  exportState() {
    return {
      tasks: Array.from(this.tasks.entries()),
      versionVectors: Array.from(this.versionVectors.entries()),
      peerId: this.peerId,
      peerName: this.peerName,
      timestamp: Date.now()
    };
  }

  // Import remote state (CRDT merge)
  importState(remoteState) {
    console.log(`[CRDT] Importing state from ${remoteState.peerId}`);
    
    for (const [taskId, remoteTask] of remoteState.tasks) {
      this.mergeRemoteTask(remoteTask, remoteState.peerId);
    }
    
    this.notifyListeners();
  }

  // Save to IndexedDB
  async saveToStorage() {
    try {
      const db = await this.openDB();
      const tx = db.transaction(['tasks', 'logs'], 'readwrite');
      
      // Save tasks
      const taskStore = tx.objectStore('tasks');
      await taskStore.clear();
      for (const [id, task] of this.tasks) {
        await taskStore.put({ id, task });
      }
      
      // Save version vectors
      const versionStore = tx.objectStore('versionVectors');
      await versionStore.clear();
      for (const [id, vec] of this.versionVectors) {
        await versionStore.put({ id, vector: Array.from(vec.entries()) });
      }
      
      await tx.done;
    } catch (err) {
      console.error('Failed to save to storage:', err);
    }
  }

  // Save logs to IndexedDB
  async saveLogsToStorage() {
    try {
      const db = await this.openDB();
      const tx = db.transaction(['logs'], 'readwrite');
      const logStore = tx.objectStore('logs');
      await logStore.clear();
      await logStore.put({ id: 'current', logs: this.logs });
      await tx.done;
    } catch (err) {
      console.error('Failed to save logs:', err);
    }
  }

  // Load from IndexedDB
  async loadFromStorage() {
    try {
      const db = await this.openDB();
      
      // Load tasks
      const tasks = await db.getAll('tasks');
      for (const item of tasks) {
        this.tasks.set(item.id, item.task);
      }
      
      // Load version vectors
      const vectors = await db.getAll('versionVectors');
      for (const item of vectors) {
        const vec = new Map();
        for (const [key, val] of item.vector) {
          vec.set(key, val);
        }
        this.versionVectors.set(item.id, vec);
      }
      
      // Load logs
      const logsData = await db.get('logs', 'current');
      if (logsData?.logs) {
        this.logs = logsData.logs;
      }
      
      console.log(`[CRDT] Loaded ${this.tasks.size} tasks from storage`);
    } catch (err) {
      console.log('No existing storage, starting fresh');
    }
  }

  // Open IndexedDB
  openDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('CRDTTaskDB', 1);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        if (!db.objectStoreNames.contains('tasks')) {
          db.createObjectStore('tasks', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('versionVectors')) {
          db.createObjectStore('versionVectors', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('logs')) {
          db.createObjectStore('logs', { keyPath: 'id' });
        }
      };
    });
  }

  // Set online status
  setOnlineStatus(isOnline) {
    this.isOnline = isOnline;
    this.addLog('STATUS', null, isOnline ? 'Connected to network' : 'Disconnected from network', null, null);
    this.notifyListeners();
  }
}

export default CRDTEngine;