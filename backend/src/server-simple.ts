import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';

const app = express();
app.use(cors());
app.use(express.json());

// Data file path
const DATA_FILE = path.join(__dirname, '../data.json');

// ============================================
// LOAD DATA FROM FILE
// ============================================

let employees = [];
let tasks = [];
let nextEmployeeId = 1;
let nextTaskId = 1;

// Load data from file on startup
function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      employees = data.employees || [];
      tasks = data.tasks || [];
      nextEmployeeId = data.nextEmployeeId || employees.length + 1;
      nextTaskId = data.nextTaskId || tasks.length + 1;
      console.log(`📂 Loaded ${tasks.length} tasks and ${employees.length} employees from file`);
    } else {
      // Initialize with default data
      employees = [
        { id: 'ADMIN001', name: 'Administrator', email: 'admin@gmail.com', password: '12345678', designation: 'System Administrator', role: 'admin' }
      ];
      tasks = [];
      nextEmployeeId = 2;
      nextTaskId = 1;
      saveData();
      console.log('📂 Created new data file with defaults');
    }
  } catch (err) {
    console.error('Failed to load data:', err);
  }
}

// Save data to file
function saveData() {
  try {
    const data = {
      employees,
      tasks,
      nextEmployeeId,
      nextTaskId,
      lastSaved: new Date().toISOString()
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    console.log(`💾 Saved ${tasks.length} tasks and ${employees.length} employees to file`);
  } catch (err) {
    console.error('Failed to save data:', err);
  }
}

// Load data on startup
loadData();

// ============================================
// AUTO-SAVE MIDDLEWARE
// ============================================

function autoSave(req, res, next) {
  const originalJson = res.json;
  res.json = function(data) {
    saveData();
    return originalJson.call(this, data);
  };
  next();
}

// ============================================
// AUTH ROUTES
// ============================================

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = employees.find(e => e.email === email && e.password === password);
  
  if (user) {
    const { password, ...userWithoutPassword } = user;
    res.json({ success: true, user: userWithoutPassword });
  } else {
    res.json({ success: false, message: 'Invalid email or password' });
  }
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, designation } = req.body;
  
  const existingUser = employees.find(e => e.email === email);
  if (existingUser) {
    res.json({ success: false, message: 'User already exists' });
    return;
  }
  
  const newUser = {
    id: `EMP${String(nextEmployeeId).padStart(3, '0')}`,
    name,
    email,
    password,
    designation,
    role: 'employee',
    createdAt: Date.now()
  };
  
  employees.push(newUser);
  nextEmployeeId++;
  saveData();
  
  const { password: _, ...userWithoutPassword } = newUser;
  res.json({ success: true, user: userWithoutPassword });
});

// ============================================
// EMPLOYEE ROUTES
// ============================================

app.get('/api/employees', (req, res) => {
  const employeesList = employees.map(({ password, ...rest }) => rest);
  res.json({ employees: employeesList });
});

// ============================================
// TASK ROUTES WITH AUTO-SAVE
// ============================================

// Get all tasks
app.get('/api/tasks', (req, res) => {
  // Enrich tasks with assignee details
  const enrichedTasks = tasks.map(task => {
    const assignee = employees.find(e => e.id === task.assigneeId);
    return {
      ...task,
      assigneeName: assignee?.name || 'Unknown',
      assigneeDesignation: assignee?.designation || ''
    };
  });
  res.json({ tasks: enrichedTasks });
});

// Get tasks by assignee
app.get('/api/tasks/assignee/:assigneeId', (req, res) => {
  const userTasks = tasks.filter(t => t.assigneeId === req.params.assigneeId);
  const enrichedTasks = userTasks.map(task => {
    const assignee = employees.find(e => e.id === task.assigneeId);
    return {
      ...task,
      assigneeName: assignee?.name || 'Unknown',
      assigneeDesignation: assignee?.designation || ''
    };
  });
  res.json({ tasks: enrichedTasks });
});

// CREATE task - WITH PERSISTENCE
app.post('/api/tasks', (req, res) => {
  const { id, title, description, assigneeId, createdBy } = req.body;
  
  if (!title || !assigneeId) {
    res.json({ success: false, message: 'Title and assignee are required' });
    return;
  }
  
  const assignee = employees.find(e => e.id === assigneeId);
  const creator = employees.find(e => e.id === createdBy);
  
  const newTask = {
    id: id || `TASK${String(nextTaskId).padStart(4, '0')}`,
    title,
    description: description || '',
    status: 'todo',
    assigneeId,
    assigneeName: assignee?.name || 'Unknown',
    assigneeDesignation: assignee?.designation || '',
    createdBy,
    createdByName: creator?.name || 'Unknown',
    createdAt: Date.now(),
    updatedBy: createdBy,
    updatedByName: creator?.name || 'Unknown',
    updatedAt: Date.now()
  };
  
  tasks.push(newTask);
  nextTaskId++;
  
  // SAVE TO FILE IMMEDIATELY
  saveData();
  
  console.log(`✅ Task created: ${title} (${newTask.id})`);
  
  res.json({ success: true, task: newTask });
});

// UPDATE task - WITH PERSISTENCE
app.put('/api/tasks/:taskId', (req, res) => {
  const { field, value, updatedBy } = req.body;
  const taskIndex = tasks.findIndex(t => t.id === req.params.taskId);
  
  if (taskIndex !== -1) {
    const updater = employees.find(e => e.id === updatedBy);
    
    tasks[taskIndex] = {
      ...tasks[taskIndex],
      [field]: value,
      updatedBy,
      updatedByName: updater?.name || 'Unknown',
      updatedAt: Date.now()
    };
    
    // SAVE TO FILE IMMEDIATELY
    saveData();
    
    console.log(`✅ Task updated: ${tasks[taskIndex].id} - ${field} → ${value}`);
    res.json({ success: true, task: tasks[taskIndex] });
  } else {
    res.status(404).json({ success: false, message: 'Task not found' });
  }
});

// DELETE task - WITH PERSISTENCE
app.delete('/api/tasks/:taskId', (req, res) => {
  const { deletedBy } = req.body;
  const taskIndex = tasks.findIndex(t => t.id === req.params.taskId);
  
  if (taskIndex !== -1) {
    const deletedTask = tasks[taskIndex];
    tasks.splice(taskIndex, 1);
    
    // SAVE TO FILE IMMEDIATELY
    saveData();
    
    console.log(`✅ Task deleted: ${deletedTask.title} (${deletedTask.id})`);
    res.json({ success: true, message: 'Task deleted successfully' });
  } else {
    res.status(404).json({ success: false, message: 'Task not found' });
  }
});

// ============================================
// SYNC & HASH ROUTES
// ============================================

app.get('/api/hash', (req, res) => {
  const crypto = require('crypto');
  const dataForHash = {
    tasks: tasks.map(({ id, title, description, status, assigneeId, updatedAt }) => ({
      id, title, description, status, assigneeId, updatedAt
    }))
  };
  const hash = crypto.createHash('sha256').update(JSON.stringify(dataForHash)).digest('hex');
  res.json({ hash });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    port: 3001, 
    tasksCount: tasks.length, 
    employeesCount: employees.length,
    dataFile: DATA_FILE
  });
});

// ============================================
// START SERVER
// ============================================

const PORT = 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Backend server running!`);
  console.log(`📍 http://localhost:${PORT}`);
  console.log(`📁 Data file: ${DATA_FILE}`);
  console.log(`📊 Current state: ${tasks.length} tasks, ${employees.length} employees`);
  console.log(`\n✅ Ready to accept requests\n`);
});

// Auto-save on exit
process.on('SIGINT', () => {
  saveData();
  console.log('\n👋 Server shutting down, data saved');
  process.exit(0);
});