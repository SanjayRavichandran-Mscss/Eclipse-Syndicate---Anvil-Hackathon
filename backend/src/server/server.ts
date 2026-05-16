import express from 'express';
import cors from 'cors';
import { Peer } from '../core/peer';
import { login, register, verifyToken, getAllEmployees } from '../auth/auth';
import * as fs from 'fs';
import * as path from 'path';

export function createServer(employeeId: string, employeeName: string, port: number, role: string = 'employee') {
  const app = express();
  app.use(cors());
  app.use(express.json());
  
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  
  const peer = new Peer(employeeId, employeeName, port, role);
  const filePath = path.join(dataDir, `${employeeId}.bin`);
  
  if (fs.existsSync(filePath)) {
    const savedData = fs.readFileSync(filePath);
    peer.importSnapshot(new Uint8Array(savedData));
  }
  
  const saveToDisk = () => {
    const snapshot = peer.exportSnapshot();
    fs.writeFileSync(filePath, Buffer.from(snapshot));
  };
  
  // ========== AUTH ROUTES ==========
  
  app.post('/api/auth/register', async (req, res) => {
    const { name, email, password, designation } = req.body;
    const result = await register(name, email, password, designation);
    res.json(result);
  });
  
  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const result = await login(email, password);
    res.json(result);
  });
  
  app.get('/api/auth/verify', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      res.json({ valid: false });
      return;
    }
    const decoded = verifyToken(token);
    res.json({ valid: !!decoded, user: decoded });
  });
  
  // ========== EMPLOYEE ROUTES ==========
  
  app.get('/api/employees', (req, res) => {
    const employees = getAllEmployees();
    res.json({ employees });
  });
  
  // ========== TASK ROUTES ==========
  
  app.post('/api/tasks', (req, res) => {
    const { id, title, description, assigneeId, createdBy } = req.body;
    peer.createTask(id, title, description, assigneeId, createdBy);
    saveToDisk();
    res.json({ success: true });
  });
  
  app.get('/api/tasks', (req, res) => {
    const tasks = peer.getAllTasks();
    res.json({ tasks });
  });
  
  app.get('/api/tasks/assignee/:assigneeId', (req, res) => {
    const tasks = peer.getTasksByAssignee(req.params.assigneeId);
    res.json({ tasks });
  });
  
  app.put('/api/tasks/:taskId', (req, res) => {
    const { field, value, updatedBy } = req.body;
    peer.updateTaskField(req.params.taskId, field, value, updatedBy);
    saveToDisk();
    res.json({ success: true });
  });
  
  app.delete('/api/tasks/:taskId', (req, res) => {
    const { deletedBy } = req.body;
    peer.deleteTask(req.params.taskId, deletedBy);
    saveToDisk();
    res.json({ success: true });
  });
  
  // ========== SYNC ROUTES ==========
  
  app.get('/api/hash', (req, res) => {
    res.json({ hash: peer.getHash() });
  });
  
  app.post('/api/sync', async (req, res) => {
    const { targetUrl } = req.body;
    try {
      const targetRes = await fetch(`${targetUrl}/api/export`);
      const targetData = await targetRes.arrayBuffer();
      peer.importSnapshot(new Uint8Array(targetData));
      
      const currentSnapshot = peer.exportSnapshot();
      await fetch(`${targetUrl}/api/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: Buffer.from(currentSnapshot)
      });
      
      saveToDisk();
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });
  
  app.get('/api/export', (req, res) => {
    const snapshot = peer.exportSnapshot();
    res.setHeader('Content-Type', 'application/octet-stream');
    res.send(Buffer.from(snapshot));
  });
  
  app.post('/api/import', (req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      const data = Buffer.concat(chunks);
      peer.importSnapshot(new Uint8Array(data));
      saveToDisk();
      res.json({ success: true });
    });
  });
  
  app.get('/api/health', (req, res) => {
    res.json({ status: 'healthy', port, employeeId, role });
  });
  
  app.listen(port, '0.0.0.0', () => {
    console.log(`\n🚀 Server running on port ${port}`);
    console.log(`📍 Employee: ${employeeName} (${employeeId})`);
    console.log(`📍 Role: ${role}`);
    console.log(`📍 http://localhost:${port}\n`);
  });
  
  return app;
}