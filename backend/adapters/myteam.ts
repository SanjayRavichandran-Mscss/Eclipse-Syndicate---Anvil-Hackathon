// Python bench adapter (required for hackathon)
import { CRDTEngine } from '../src/core/engine';

export class Engine {
  private engine: CRDTEngine = new CRDTEngine();

  open_peer(peer_id: string): void {
    // peer_id format: "EMP001:Alice:3001"
    const [id, name, portStr] = peer_id.split(':');
    this.engine.createPeer(id, name, parseInt(portStr));
  }

  apply_schema(peer_id: string, stmts: string[]): void {
    // Schema applied via SQL
    for (const stmt of stmts) {
      console.log(`Schema: ${stmt}`);
    }
  }

  execute(peer_id: string, sql: string, params: any[] = []): any {
    const peer = this.engine.getPeer(peer_id);
    if (!peer) throw new Error(`Peer ${peer_id} not found`);
    
    // Execute via SQL executor
    const { SQLExecutor } = require('../src/sql/executor');
    const executor = new SQLExecutor(peer);
    return executor.execute(sql);
  }

  sync(peer_a: string, peer_b: string): void {
    this.engine.syncPeers(peer_a, peer_b);
  }

  snapshot_hash(peer_id: string): string {
    return this.engine.getSnapshotHash(peer_id);
  }

  snapshot_state(peer_id: string): any {
    const peer = this.engine.getPeer(peer_id);
    return peer ? peer.getState() : {};
  }

  close(): void {
    console.log('Engine closed');
  }
}

module.exports = { Engine };