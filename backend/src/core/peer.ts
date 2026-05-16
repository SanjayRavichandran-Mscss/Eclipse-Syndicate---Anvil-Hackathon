import { LoroDoc, LoroMap } from "loro-crdt";
import { Task } from "./types";

export class Peer {
  public doc: LoroDoc;
  public peerId: string;
  public employeeName: string;
  public port: number;
  private peerIdNum: number;

  constructor(employeeId: string, employeeName: string, port: number, role: string = 'employee') {
    this.peerId = employeeId;
    this.employeeName = employeeName;
    this.port = port;
    this.doc = new LoroDoc();
    
    this.peerIdNum = this.hashStringToNumber(employeeId);
    this.doc.setPeerId(this.peerIdNum);
    
    this.doc.getMap("tasks");
    this.doc.getMap("tombstones");
    
    console.log(`[${this.peerId}] Peer initialized for ${employeeName} (${role})`);
  }

  private hashStringToNumber(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }

  createTask(taskId: string, title: string, description: string, assigneeId: string, createdBy: string): void {
    const tasks = this.doc.getMap("tasks");
    const taskMap = tasks.setContainer(taskId, new LoroMap()) as LoroMap;
    
    taskMap.set("id", taskId);
    taskMap.set("title", title);
    taskMap.set("description", description);
    taskMap.set("status", "todo");
    taskMap.set("assigneeId", assigneeId);
    taskMap.set("createdBy", createdBy);
    taskMap.set("createdAt", Date.now());
    taskMap.set("updatedBy", createdBy);
    taskMap.set("updatedAt", Date.now());
    taskMap.set("_exists", true);
    
    console.log(`[${this.peerId}] Created task: ${title} for ${assigneeId}`);
  }

  updateTaskField(taskId: string, field: string, value: any, updatedBy: string): void {
    const tasks = this.doc.getMap("tasks");
    const task = tasks.get(taskId) as LoroMap;
    if (!task) return;
    
    task.set(field, value);
    task.set("updatedBy", updatedBy);
    task.set("updatedAt", Date.now());
    
    console.log(`[${this.peerId}] Updated task ${taskId}.${field} = ${value}`);
  }

  deleteTask(taskId: string, deletedBy: string): void {
    const tasks = this.doc.getMap("tasks");
    const task = tasks.get(taskId) as LoroMap;
    if (!task) return;
    
    const taskData: any = {};
    const data = task.toJSON();
    for (const [key, val] of Object.entries(data)) {
      if (!key.startsWith("_")) taskData[key] = val;
    }
    
    const tombstones = this.doc.getMap("tombstones");
    const tombstone = tombstones.setContainer(taskId, new LoroMap()) as LoroMap;
    tombstone.set("id", taskId);
    tombstone.set("originalData", JSON.stringify(taskData));
    tombstone.set("deletedBy", deletedBy);
    tombstone.set("deletedAt", Date.now());
    tombstone.set("isTombstone", true);
    
    task.set("_exists", false);
    task.set("_deleted_by", deletedBy);
    task.set("_deleted_at", Date.now());
    
    console.log(`[${this.peerId}] Deleted task: ${taskId}`);
  }

  getAllTasks(): Task[] {
    const tasks = this.doc.getMap("tasks");
    const result: Task[] = [];
    const data = tasks.toJSON();
    
    for (const [id, task] of Object.entries(data as Record<string, any>)) {
      if (task._exists === false) continue;
      
      result.push({
        id: task.id || id,
        title: task.title,
        description: task.description || "",
        status: task.status || "todo",
        assigneeId: task.assigneeId,
        createdBy: task.createdBy,
        createdAt: task.createdAt,
        updatedBy: task.updatedBy,
        updatedAt: task.updatedAt
      });
    }
    return result;
  }

  getTasksByAssignee(assigneeId: string): Task[] {
    return this.getAllTasks().filter(task => task.assigneeId === assigneeId);
  }

  exportSnapshot(): Uint8Array {
    return this.doc.export({ mode: "snapshot" });
  }

  importSnapshot(data: Uint8Array): void {
    this.doc.import(data);
    console.log(`[${this.peerId}] Snapshot imported`);
  }

  getHash(): string {
    const crypto = require('crypto');
    const bytes = this.exportSnapshot();
    return crypto.createHash('sha256').update(Buffer.from(bytes)).digest('hex');
  }

  getState(): any {
    return this.doc.toJSON();
  }
}