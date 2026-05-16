// adapters/myteam.ts
import { CRDTEngine } from '../src/core/engine';

export class Engine {
  private engine: CRDTEngine = new CRDTEngine();

  open_peer(peer_id: string): void {
    this.engine.openPeer(peer_id);
  }

  apply_schema(peer_id: string, stmts: string[]): void {
    for (const stmt of stmts) {
      console.log(`[Adapter] Schema: ${stmt}`);
    }
  }

  execute(peer_id: string, sql: string, params: any[] = []): any {
    return this.engine.execute(peer_id, sql, params);
  }

  sync(peer_a: string, peer_b: string): void {
    this.engine.sync(peer_a, peer_b);
  }

  snapshot_hash(peer_id: string): string {
    return this.engine.snapshotHash(peer_id);
  }

  snapshot_state(peer_id: string): any {
    const peer = this.engine.getPeer(peer_id);
    return peer ? peer.getState() : {};
  }

  close(): void {
    console.log('[Adapter] Closed');
  }
}

module.exports = { Engine };