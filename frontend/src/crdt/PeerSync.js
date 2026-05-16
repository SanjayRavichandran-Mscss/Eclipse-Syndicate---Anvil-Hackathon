// PeerSync - Handles peer-to-peer synchronization
class PeerSync {
  constructor(engine, apiUrl) {
    this.engine = engine;
    this.apiUrl = apiUrl;
    this.syncing = false;
    this.lastSyncTime = null;
  }

  // Sync with another peer
  async syncWithPeer(peerUrl) {
    if (this.syncing) {
      console.log('[PeerSync] Already syncing, skipping...');
      return false;
    }
    
    this.syncing = true;
    console.log(`[PeerSync] Starting sync with ${peerUrl}`);
    
    try {
      // Export local state
      const localState = this.engine.exportState();
      
      // Get remote state
      const response = await fetch(`${peerUrl}/api/crdt/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: localState, peerId: this.engine.peerId })
      });
      
      const remoteData = await response.json();
      
      if (remoteData.state) {
        // Merge remote state into local
        this.engine.importState(remoteData.state);
      }
      
      this.lastSyncTime = Date.now();
      console.log('[PeerSync] Sync completed successfully');
      return true;
      
    } catch (err) {
      console.error('[PeerSync] Sync failed:', err);
      return false;
    } finally {
      this.syncing = false;
    }
  }

  // Broadcast local changes to all connected peers
  broadcast(changes) {
    // In a real implementation, this would send to WebSocket connections
    console.log(`[PeerSync] Broadcasting ${changes.length} changes`);
  }

  // Get last sync time
  getLastSyncTime() {
    return this.lastSyncTime;
  }
}

export default PeerSync;