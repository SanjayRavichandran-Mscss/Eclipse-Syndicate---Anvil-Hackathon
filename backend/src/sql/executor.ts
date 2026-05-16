// SQL Executor with FK Tombstone policy
import { Peer } from '../core/peer';

export class SQLExecutor {
  private peer: Peer;

  constructor(peer: Peer) {
    this.peer = peer;
  }

  execute(sql: string): any {
    const upperSql = sql.toUpperCase().trim();
    
    if (upperSql.includes('CREATE TABLE')) {
      return this.handleCreateTable(sql);
    } else if (upperSql.includes('INSERT INTO employees')) {
      return this.handleInsertEmployee(sql);
    } else if (upperSql.includes('INSERT INTO tasks')) {
      return this.handleInsertTask(sql);
    } else if (upperSql.includes('UPDATE tasks')) {
      return this.handleUpdateTask(sql);
    } else if (upperSql.includes('DELETE FROM tasks')) {
      return this.handleDeleteTask(sql);
    } else if (upperSql.includes('SELECT')) {
      return this.handleSelect(sql);
    }
    
    return null;
  }

  private handleCreateTable(sql: string): void {
    console.log(`[Executor] Creating table: ${sql}`);
  }

  private handleInsertEmployee(sql: string): void {
    // INSERT INTO employees (id, name, designation) VALUES ('EMP001', 'Alice', 'Manager')
    const match = sql.match(/INSERT INTO employees\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)/i);
    if (match) {
      const columns = match[1].split(',').map(c => c.trim());
      const values = match[2].split(',').map(v => v.trim().replace(/'/g, ''));
      
      const data: any = {};
      columns.forEach((col, idx) => {
        data[col] = values[idx];
      });
      
      this.peer.createEmployee(data.id, data.name, data.designation);
    }
  }

  private handleInsertTask(sql: string): void {
    // INSERT INTO tasks (id, title, description, assigneeId) VALUES ('T001', 'Task', 'Desc', 'EMP001')
    const match = sql.match(/INSERT INTO tasks\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)/i);
    if (match) {
      const columns = match[1].split(',').map(c => c.trim());
      const values = match[2].split(',').map(v => v.trim().replace(/'/g, ''));
      
      const data: any = {};
      columns.forEach((col, idx) => {
        data[col] = values[idx];
      });
      
      this.peer.createTask(data.id, data.title, data.description, data.assigneeId);
    }
  }

  private handleUpdateTask(sql: string): void {
    // UPDATE tasks SET title = 'New Title' WHERE id = 'T001'
    const match = sql.match(/UPDATE tasks\s+SET\s+(\w+)\s*=\s*'([^']+)'\s+WHERE\s+id\s*=\s*'([^']+)'/i);
    if (match) {
      const field = match[1];
      const value = match[2];
      const taskId = match[3];
      this.peer.updateTaskField(taskId, field, value);
    }
  }

  private handleDeleteTask(sql: string): void {
    // DELETE FROM tasks WHERE id = 'T001'
    const match = sql.match(/DELETE FROM tasks\s+WHERE\s+id\s*=\s*'([^']+)'/i);
    if (match) {
      const taskId = match[1];
      this.peer.deleteTask(taskId);
    }
  }

  private handleSelect(sql: string): any[] {
    if (sql.toUpperCase().includes('FROM employees')) {
      return this.peer.getAllEmployees();
    } else if (sql.toUpperCase().includes('FROM tasks')) {
      // Check if filtering by assignee
      const assigneeMatch = sql.match(/assigneeId\s*=\s*'([^']+)'/i);
      if (assigneeMatch) {
        return this.peer.getTasksByAssignee(assigneeMatch[1]);
      }
      return this.peer.getAllTasks();
    }
    return [];
  }
}