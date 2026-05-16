// Multi-peer engine manager
import { Peer } from './peer';
import * as fs from 'fs';
import * as path from 'path';

export class CRDTEngine {
  private peers: Map<string, Peer> = new Map();
  private dataDir: string;

  constructor(dataDir: string = './data') {
    this.dataDir = dataDir;
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }

  createPeer(employeeId: string, employeeName: string, port: number): Peer {
    if (this.peers.has(employeeId)) {
      return this.peers.get(employeeId)!;
    }
    
    const peer = new Peer(employeeId, employeeName, port);
    
    // Load existing data
    const filePath = path.join(this.dataDir, `${employeeId}.bin`);
    if (fs.existsSync(filePath)) {
      const savedData = fs.readFileSync(filePath);
      peer.importSnapshot(new Uint8Array(savedData));
      console.log(`[Engine] Loaded ${employeeId} from disk`);
    }
    
    this.peers.set(employeeId, peer);
    this.savePeer(employeeId, peer);
    
    return peer;
  }

  getPeer(employeeId: string): Peer | undefined {
    return this.peers.get(employeeId);
  }

  getAllPeers(): Peer[] {
    return Array.from(this.peers.values());
  }

  getAllEmployeeIds(): string[] {
    return Array.from(this.peers.keys());
  }

  savePeer(employeeId: string, peer: Peer): void {
    const filePath = path.join(this.dataDir, `${employeeId}.bin`);
    const snapshot = peer.exportSnapshot();
    fs.writeFileSync(filePath, Buffer.from(snapshot));
  }

  syncPeers(employeeIdA: string, employeeIdB: string): void {
    const peerA = this.peers.get(employeeIdA);
    const peerB = this.peers.get(employeeIdB);
    
    if (!peerA || !peerB) {
      throw new Error(`Peer ${employeeIdA} or ${employeeIdB} not found`);
    }
    
    // Bidirectional sync
    const snapshotB = peerB.exportSnapshot();
    peerA.importSnapshot(snapshotB);
    const snapshotA = peerA.exportSnapshot();
    peerB.importSnapshot(snapshotA);
    
    this.savePeer(employeeIdA, peerA);
    this.savePeer(employeeIdB, peerB);
    
    console.log(`[Engine] Synced ${employeeIdA} ↔ ${employeeIdB}`);
  }

  getSnapshotHash(employeeId: string): string {
    const peer = this.peers.get(employeeId);
    if (!peer) return "0";
    return peer.getHash();
  }
}