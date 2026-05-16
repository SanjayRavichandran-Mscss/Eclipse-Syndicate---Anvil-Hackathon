import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import TaskModal from './TaskModal';
import ActivityLog from './ActivityLog';
import SyncStatus from './SyncStatus';
import CRDTEngine from '../crdt/CRDTEngine';
import OfflineQueue from '../crdt/OfflineQueue';
import PeerSync from '../crdt/PeerSync';

const API_URL = 'http://localhost:3001';

// ── Stat Card ──────────────────────────────────────────────────
function StatCard({ value, label, accent, icon, delay }) {
  return (
    <div style={{
      background: '#fff',
      borderRadius: '16px',
      padding: '22px 24px',
      border: '1.5px solid #f0f0f0',
      boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      animation: `fadeSlideUp 0.5s cubic-bezier(0.16,1,0.3,1) ${delay} both`,
      transition: 'box-shadow 0.2s, transform 0.2s',
      cursor: 'default',
    }}
    onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
    onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.04)'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{
          width: '38px', height: '38px', borderRadius: '10px',
          background: accent === '#111' ? '#111' : `${accent}18`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: accent === '#111' ? '#fff' : accent,
          fontSize: '18px',
        }}>
          {icon}
        </div>
        <div style={{
          fontSize: '11px', fontWeight: '700', color: '#d1d5db',
          textTransform: 'uppercase', letterSpacing: '0.08em',
        }}>
          {label}
        </div>
      </div>
      <div style={{
        fontSize: '36px', fontWeight: '800', color: '#111',
        letterSpacing: '-0.03em', lineHeight: 1,
        fontFamily: "'DM Serif Display', serif",
      }}>
        {value}
      </div>
    </div>
  );
}

// ── Task Status Badge ──────────────────────────────────────────
const STATUS_CONFIG = {
  todo:        { label: 'To Do',       bg: '#f3f4f6', color: '#374151', dot: '#9ca3af' },
  in_progress: { label: 'In Progress', bg: '#fefce8', color: '#854d0e', dot: '#eab308' },
  review:      { label: 'Review',      bg: '#faf5ff', color: '#6b21a8', dot: '#a855f7' },
  done:        { label: 'Done',        bg: '#f0fdf4', color: '#166534', dot: '#22c55e' },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.todo;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '5px',
      padding: '4px 10px', borderRadius: '100px',
      background: cfg.bg, color: cfg.color,
      fontSize: '12px', fontWeight: '700',
    }}>
      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: cfg.dot, flexShrink: 0 }} />
      {cfg.label}
    </span>
  );
}

// ── Task Card ──────────────────────────────────────────────────
function TaskCard({ task, isAdmin, userId, onDelete, onUpdate, delay }) {
  const isMyTask = task.assigneeId === userId;
  const canEdit = isAdmin || isMyTask;

  return (
    <div style={{
      background: '#fff',
      borderRadius: '16px',
      border: '1.5px solid #f0f0f0',
      boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
      padding: '22px',
      display: 'flex',
      flexDirection: 'column',
      gap: '14px',
      transition: 'box-shadow 0.2s, transform 0.2s, border-color 0.2s',
      animation: `fadeSlideUp 0.5s cubic-bezier(0.16,1,0.3,1) ${delay} both`,
      position: 'relative',
      overflow: 'hidden',
    }}
    onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 10px 32px rgba(0,0,0,0.09)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = '#d1d5db'; }}
    onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = '#f0f0f0'; }}
    >
      {/* Left accent bar */}
      <div style={{
        position: 'absolute', top: 0, left: 0,
        width: '3px', height: '100%',
        background: STATUS_CONFIG[task.status]?.dot || '#9ca3af',
        borderRadius: '16px 0 0 16px',
      }} />

      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <StatusBadge status={task.status} />
          {isMyTask && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '4px',
              padding: '4px 10px', borderRadius: '100px',
              background: '#111', color: '#fff',
              fontSize: '11px', fontWeight: '700', letterSpacing: '0.04em',
            }}>
              ✦ Mine
            </span>
          )}
        </div>
        {canEdit && (
          <button
            onClick={() => onDelete(task.id)}
            title="Delete task"
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#d1d5db', padding: '4px', borderRadius: '8px',
              transition: 'color 0.2s, background 0.2s', flexShrink: 0,
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.background = '#fef2f2'; }}
            onMouseLeave={e => { e.currentTarget.style.color = '#d1d5db'; e.currentTarget.style.background = 'none'; }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6M14 11v6"/>
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
            </svg>
          </button>
        )}
      </div>

      {/* Title & description */}
      <div>
        <h3 style={{
          fontSize: '16px', fontWeight: '700', color: '#111',
          marginBottom: '6px', lineHeight: '1.4',
          fontFamily: "'DM Sans', sans-serif",
        }}>
          {task.title}
        </h3>
        {task.description && (
          <p style={{
            fontSize: '13.5px', color: '#6b7280', lineHeight: '1.6',
            display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            {task.description}
          </p>
        )}
      </div>

      {/* Assignee + creator row */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        padding: '12px 14px',
        background: '#fafafa', borderRadius: '10px',
        border: '1px solid #f0f0f0',
      }}>
        <div>
          <div style={{ fontSize: '10px', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '2px' }}>Assignee</div>
          <div style={{ fontSize: '13px', fontWeight: '700', color: '#111' }}>{task.assigneeName}</div>
          <div style={{ fontSize: '11px', color: '#9ca3af' }}>{task.assigneeDesignation}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '10px', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '2px' }}>Created by</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#374151' }}>{task.createdByName}</div>
          <div style={{ fontSize: '11px', color: '#9ca3af' }}>{new Date(task.createdAt).toLocaleDateString()}</div>
        </div>
      </div>

      {/* Status selector */}
      {canEdit && (
        <select
          value={task.status}
          onChange={e => onUpdate(task.id, 'status', e.target.value)}
          style={{
            width: '100%', padding: '10px 14px',
            border: '1.5px solid #e5e7eb', borderRadius: '10px',
            background: '#fff', fontSize: '13px', fontWeight: '600',
            color: '#111', fontFamily: "'DM Sans', sans-serif",
            cursor: 'pointer', outline: 'none',
            transition: 'border-color 0.2s, box-shadow 0.2s',
            appearance: 'none',
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 14px center',
            paddingRight: '36px',
          }}
          onFocus={e => { e.target.style.borderColor = '#111'; e.target.style.boxShadow = '0 0 0 3px rgba(17,17,17,0.08)'; }}
          onBlur={e => { e.target.style.borderColor = '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
        >
          <option value="todo">📋  To Do</option>
          <option value="in_progress">🔄  In Progress</option>
          <option value="review">👀  Review</option>
          <option value="done">✅  Done</option>
        </select>
      )}

      <div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '500' }}>
        Updated {new Date(task.updatedAt).toLocaleString()}
      </div>
    </div>
  );
}

// ── Empty State ────────────────────────────────────────────────
function EmptyState({ onCreateTask }) {
  return (
    <div style={{
      gridColumn: '1 / -1',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '64px 32px',
      background: '#fff', borderRadius: '20px',
      border: '2px dashed #e5e7eb',
      animation: 'fadeSlideUp 0.5s ease both',
    }}>
      <div style={{
        width: '72px', height: '72px', borderRadius: '20px',
        background: '#f9fafb', border: '2px solid #e5e7eb',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '20px', fontSize: '28px',
      }}>
        📋
      </div>
      <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#111', marginBottom: '8px', fontFamily: "'DM Serif Display', serif" }}>
        No tasks yet
      </h3>
      <p style={{ fontSize: '14px', color: '#9ca3af', textAlign: 'center', maxWidth: '280px', lineHeight: '1.6', marginBottom: '24px' }}>
        Create your first CRDT-synced task and it'll propagate to all nodes instantly.
      </p>
      <button
        onClick={onCreateTask}
        style={{
          padding: '12px 24px', background: '#111', color: '#fff',
          border: 'none', borderRadius: '12px', fontSize: '14px',
          fontWeight: '700', cursor: 'pointer',
          fontFamily: "'DM Sans', sans-serif",
          display: 'flex', alignItems: 'center', gap: '8px',
          transition: 'transform 0.2s, box-shadow 0.2s',
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.2)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Create First Task
      </button>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────
function Dashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [logs, setLogs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState('checking');
  const [pendingSync, setPendingSync] = useState(0);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [filterStatus, setFilterStatus] = useState('all');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [crdtEngine] = useState(() => new CRDTEngine(user.id, user.name));
  const [offlineQueue] = useState(() => new OfflineQueue(crdtEngine, API_URL));
  const [peerSync] = useState(() => new PeerSync(crdtEngine, API_URL));

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&family=DM+Serif+Display:ital@0;1&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }, []);

  const loadDataFromBackend = useCallback(async () => {
    setLoading(true);
    try {
      const tasksRes = await axios.get(`${API_URL}/api/tasks`);
      const backendTasks = tasksRes.data.tasks || [];
      const employeesRes = await axios.get(`${API_URL}/api/employees`);
      setEmployees(employeesRes.data.employees || []);

      for (const task of backendTasks) crdtEngine.mergeRemoteTask(task, 'backend');

      const allCrdtTasks = crdtEngine.getAllTasks();
      setAllTasks(allCrdtTasks);
      setTasks(allCrdtTasks.filter(t => t.assigneeId === user.id));
      setLogs(crdtEngine.getLogs());
    } catch {
      const allCrdtTasks = crdtEngine.getAllTasks();
      setAllTasks(allCrdtTasks);
      setTasks(allCrdtTasks.filter(t => t.assigneeId === user.id));
    } finally {
      setLoading(false);
    }
  }, [crdtEngine, user.id]);

  useEffect(() => { if (user?.id) loadDataFromBackend(); }, [user?.id, loadDataFromBackend]);

  useEffect(() => {
    const handleCRDTUpdate = (updatedTasks, updatedLogs) => {
      setAllTasks(updatedTasks);
      setTasks(updatedTasks.filter(t => t.assigneeId === user.id));
      setLogs(updatedLogs);
    };
    crdtEngine.addListener(handleCRDTUpdate);
    crdtEngine.setOnlineStatus(isOnline);
    return () => crdtEngine.removeListener(handleCRDTUpdate);
  }, [crdtEngine, isOnline, user.id]);

  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true); crdtEngine.setOnlineStatus(true); setSyncStatus('syncing');
      setTimeout(async () => {
        const pending = await offlineQueue.syncAll();
        setPendingSync(pending);
        setSyncStatus(pending === 0 ? 'synced' : 'partial');
        await loadDataFromBackend();
      }, 1000);
    };
    const handleOffline = () => {
      setIsOnline(false); crdtEngine.setOnlineStatus(false); setSyncStatus('offline');
      setPendingSync(offlineQueue.getPendingCount());
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => { window.removeEventListener('online', handleOnline); window.removeEventListener('offline', handleOffline); };
  }, [crdtEngine, offlineQueue, loadDataFromBackend]);

  useEffect(() => {
    const iv = setInterval(() => setPendingSync(offlineQueue.getPendingCount()), 1000);
    return () => clearInterval(iv);
  }, [offlineQueue]);

  const handleManualSync = async () => {
    setSyncStatus('syncing');
    const ok = await peerSync.syncWithPeer(API_URL);
    setSyncStatus(ok ? 'synced' : 'error');
    if (ok) await loadDataFromBackend();
  };

  const handleCreateTask = async (title, description) => {
    const taskId = `TASK${Date.now()}`;
    try {
      const res = await axios.post(`${API_URL}/api/tasks`, { id: taskId, title, description, assigneeId: user.id, createdBy: user.id });
      if (res.data.success) {
        if (isOnline) crdtEngine.createTask(title, description, user.id, user.name, user.designation);
        else { offlineQueue.addOperation({ type: 'CREATE_TASK', data: { title, description, assigneeId: user.id, assigneeName: user.name, assigneeDesignation: user.designation } }); setPendingSync(offlineQueue.getPendingCount()); }
        await loadDataFromBackend();
      }
    } catch {
      offlineQueue.addOperation({ type: 'CREATE_TASK', data: { title, description, assigneeId: user.id, assigneeName: user.name, assigneeDesignation: user.designation } });
      setPendingSync(offlineQueue.getPendingCount());
    }
  };

  const handleUpdateTask = async (taskId, field, value) => {
    try {
      await axios.put(`${API_URL}/api/tasks/${taskId}`, { field, value, updatedBy: user.id });
      if (isOnline) crdtEngine.updateTaskField(taskId, field, value, user.id, user.name);
      else { offlineQueue.addOperation({ type: 'UPDATE_TASK', data: { taskId, field, value, updatedBy: user.id, updatedByName: user.name } }); setPendingSync(offlineQueue.getPendingCount()); }
      await loadDataFromBackend();
    } catch {
      offlineQueue.addOperation({ type: 'UPDATE_TASK', data: { taskId, field, value, updatedBy: user.id, updatedByName: user.name } });
      setPendingSync(offlineQueue.getPendingCount());
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await axios.delete(`${API_URL}/api/tasks/${taskId}`, { data: { deletedBy: user.id } });
      if (isOnline) crdtEngine.deleteTask(taskId, user.id, user.name);
      else { offlineQueue.addOperation({ type: 'DELETE_TASK', data: { taskId, deletedBy: user.id, deletedByName: user.name } }); setPendingSync(offlineQueue.getPendingCount()); }
      await loadDataFromBackend();
    } catch {
      offlineQueue.addOperation({ type: 'DELETE_TASK', data: { taskId, deletedBy: user.id, deletedByName: user.name } });
      setPendingSync(offlineQueue.getPendingCount());
    }
  };

  const displayTasks = filterStatus === 'all' ? tasks : tasks.filter(t => t.status === filterStatus);
  const getCount = (s) => tasks.filter(t => t.status === s).length;

  const avatarInitials = (name) => name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';

  return (
    <>
      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
        * { box-sizing: border-box; }
        body { margin: 0; }
        .filter-pill { transition: all 0.18s ease; cursor: pointer; }
        .filter-pill:hover { background: #f3f4f6 !important; }
        .filter-pill.active { background: #111 !important; color: #fff !important; }
        .icon-btn { transition: all 0.18s ease; }
        .icon-btn:hover { background: #f3f4f6 !important; }
        @media (max-width: 768px) {
          .dash-grid { grid-template-columns: 1fr !important; }
          .stat-grid { grid-template-columns: 1fr 1fr !important; }
          .sidebar-overlay { display: block !important; }
        }
      `}</style>

      <div style={{ minHeight: '100vh', background: '#f7f7f6', fontFamily: "'DM Sans', sans-serif" }}>

        {/* ── HEADER ── */}
        <header style={{
          position: 'sticky', top: 0, zIndex: 50,
          background: 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1.5px solid #f0f0f0',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        }}>
          <div style={{
            maxWidth: '1400px', margin: '0 auto',
            padding: '0 24px',
            height: '64px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px',
          }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '36px', height: '36px', borderRadius: '10px',
                background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <svg width="20" height="20" viewBox="0 0 28 28" fill="none">
                  <rect x="4" y="4" width="8" height="8" rx="2" fill="#fff"/>
                  <rect x="16" y="4" width="8" height="8" rx="2" fill="#fff" opacity="0.4"/>
                  <rect x="4" y="16" width="8" height="8" rx="2" fill="#fff" opacity="0.4"/>
                  <rect x="16" y="16" width="8" height="8" rx="2" fill="#fff"/>
                </svg>
              </div>
              <div>
                <div style={{ fontSize: '17px', fontWeight: '800', color: '#111', letterSpacing: '-0.02em', lineHeight: 1 }}>
                  TaskFlow
                </div>
                <div style={{ fontSize: '10px', color: '#9ca3af', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  CRDT · Offline-First
                </div>
              </div>
            </div>

            {/* Center: sync status */}
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
              <SyncStatus
                status={syncStatus}
                isOnline={isOnline}
                pendingCount={pendingSync}
                onSync={handleManualSync}
              />
            </div>

            {/* Right: user + logout */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ textAlign: 'right', display: 'none' }} className="user-text">
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#111' }}>{user?.name}</div>
                <div style={{ fontSize: '11px', color: '#9ca3af' }}>{user?.designation}</div>
              </div>

              {/* Avatar */}
              <div style={{
                width: '38px', height: '38px', borderRadius: '50%',
                background: '#111', color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '13px', fontWeight: '800', flexShrink: 0,
                border: '2px solid #f0f0f0',
                cursor: 'default',
              }}
              title={`${user?.name} — ${user?.role}`}
              >
                {avatarInitials(user?.name)}
              </div>

              {/* Role badge */}
              {isAdmin && (
                <span style={{
                  padding: '4px 10px', borderRadius: '100px',
                  background: '#111', color: '#fff',
                  fontSize: '10px', fontWeight: '800', letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                }}>
                  Admin
                </span>
              )}

              <button
                onClick={onLogout}
                style={{
                  padding: '8px 16px', borderRadius: '10px',
                  background: 'none', border: '1.5px solid #e5e7eb',
                  fontSize: '13px', fontWeight: '700', color: '#374151',
                  cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
                  transition: 'all 0.18s',
                  display: 'flex', alignItems: 'center', gap: '6px',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.borderColor = '#fecaca'; e.currentTarget.style.color = '#dc2626'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.color = '#374151'; }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* ── MAIN ── */}
        <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '28px 24px' }}>

          {/* Page title + create button */}
          <div style={{
            display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: '16px', marginBottom: '28px',
            animation: 'fadeSlideUp 0.4s ease both',
          }}>
            <div>
              <div style={{
                fontSize: '11px', fontWeight: '700', color: '#9ca3af',
                textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px',
              }}>
                {isAdmin ? 'Administrator View' : 'My Workspace'}
              </div>
              <h1 style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: '30px', fontWeight: '400', color: '#111',
                letterSpacing: '-0.02em', margin: 0, lineHeight: 1.2,
              }}>
                {isAdmin ? 'All Tasks' : `Hello, ${user?.name?.split(' ')[0]} 👋`}
              </h1>
              <p style={{ fontSize: '14px', color: '#9ca3af', margin: '6px 0 0', fontWeight: '400' }}>
                {tasks.length} task{tasks.length !== 1 ? 's' : ''} · {getCount('done')} completed
              </p>
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              style={{
                padding: '13px 22px', background: '#111', color: '#fff',
                border: 'none', borderRadius: '12px', fontSize: '15px',
                fontWeight: '700', cursor: 'pointer',
                fontFamily: "'DM Sans', sans-serif",
                display: 'flex', alignItems: 'center', gap: '8px',
                boxShadow: '0 4px 14px rgba(0,0,0,0.18)',
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 28px rgba(0,0,0,0.25)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(0,0,0,0.18)'; }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              New Task
            </button>
          </div>

          {/* ── STATS ── */}
          <div className="stat-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '16px',
            marginBottom: '28px',
          }}>
            <StatCard value={tasks.length}          label="Total Tasks"     icon="📋" delay="0.05s" />
            <StatCard value={getCount('done')}       label="Completed"    accent="#22c55e"  icon="✅" delay="0.1s"  />
            <StatCard value={getCount('in_progress')}label="In Progress"  accent="#eab308"  icon="🔄" delay="0.15s" />
            <StatCard value={getCount('todo')}       label="To Do"        accent="#6366f1"  icon="🎯" delay="0.2s"  />
          </div>

          {/* ── TWO-COLUMN LAYOUT ── */}
          <div className="dash-grid" style={{
            display: 'grid',
            gridTemplateColumns: '1fr 360px',
            gap: '24px',
            alignItems: 'start',
          }}>

            {/* ── TASKS COLUMN ── */}
            <div>
              {/* Filter pills */}
              <div style={{
                display: 'flex', gap: '8px', flexWrap: 'wrap',
                marginBottom: '20px',
                animation: 'fadeSlideUp 0.4s ease 0.15s both',
              }}>
                {[
                  { key: 'all',        label: 'All',         count: tasks.length },
                  { key: 'todo',       label: '📋 To Do',    count: getCount('todo') },
                  { key: 'in_progress',label: '🔄 In Progress', count: getCount('in_progress') },
                  { key: 'review',     label: '👀 Review',   count: getCount('review') },
                  { key: 'done',       label: '✅ Done',     count: getCount('done') },
                ].map(f => (
                  <button
                    key={f.key}
                    className={`filter-pill ${filterStatus === f.key ? 'active' : ''}`}
                    onClick={() => setFilterStatus(f.key)}
                    style={{
                      padding: '7px 14px', borderRadius: '100px',
                      border: '1.5px solid #e5e7eb',
                      background: filterStatus === f.key ? '#111' : '#fff',
                      color: filterStatus === f.key ? '#fff' : '#374151',
                      fontSize: '13px', fontWeight: '700',
                      fontFamily: "'DM Sans', sans-serif",
                      cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: '6px',
                    }}
                  >
                    {f.label}
                    <span style={{
                      padding: '1px 7px', borderRadius: '100px',
                      background: filterStatus === f.key ? 'rgba(255,255,255,0.2)' : '#f3f4f6',
                      fontSize: '11px', fontWeight: '800',
                      color: filterStatus === f.key ? '#fff' : '#9ca3af',
                    }}>
                      {f.count}
                    </span>
                  </button>
                ))}
              </div>

              {/* Task grid */}
              {loading ? (
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  justifyContent: 'center', padding: '80px 0', gap: '16px',
                }}>
                  <div style={{
                    width: '36px', height: '36px',
                    border: '3px solid #f0f0f0',
                    borderTop: '3px solid #111',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                  }} />
                  <span style={{ fontSize: '14px', color: '#9ca3af', fontWeight: '600' }}>
                    Loading tasks from all nodes...
                  </span>
                </div>
              ) : (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                  gap: '16px',
                }}>
                  {displayTasks.length === 0
                    ? <EmptyState onCreateTask={() => setIsModalOpen(true)} />
                    : displayTasks.map((task, i) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          isAdmin={isAdmin}
                          userId={user.id}
                          onDelete={handleDeleteTask}
                          onUpdate={handleUpdateTask}
                          delay={`${i * 0.05}s`}
                        />
                      ))
                  }
                </div>
              )}
            </div>

            {/* ── SIDEBAR ── */}
            <div style={{
              display: 'flex', flexDirection: 'column', gap: '16px',
              position: 'sticky', top: '80px',
              animation: 'fadeSlideUp 0.5s ease 0.2s both',
            }}>
              {/* User card */}
              <div style={{
                background: '#111', borderRadius: '18px',
                padding: '24px', color: '#fff',
                position: 'relative', overflow: 'hidden',
              }}>
                {/* BG decoration */}
                <div style={{
                  position: 'absolute', bottom: '-30px', right: '-30px',
                  width: '130px', height: '130px', borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%)',
                }} />
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px',
                }}>
                  <div style={{
                    width: '48px', height: '48px', borderRadius: '14px',
                    background: 'rgba(255,255,255,0.12)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '18px', fontWeight: '800', color: '#fff', flexShrink: 0,
                  }}>
                    {avatarInitials(user?.name)}
                  </div>
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: '800', color: '#fff' }}>{user?.name}</div>
                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>{user?.designation}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {[
                    { val: tasks.length, lbl: 'Tasks' },
                    { val: getCount('done'), lbl: 'Done' },
                    { val: pendingSync, lbl: 'Pending' },
                  ].map(({ val, lbl }) => (
                    <div key={lbl} style={{
                      flex: 1, padding: '10px 8px',
                      background: 'rgba(255,255,255,0.08)', borderRadius: '10px',
                      textAlign: 'center',
                    }}>
                      <div style={{ fontSize: '20px', fontWeight: '800', color: '#fff' }}>{val}</div>
                      <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{lbl}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Activity Log */}
              <div style={{
                background: '#fff', borderRadius: '18px',
                border: '1.5px solid #f0f0f0',
                overflow: 'hidden',
                boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
              }}>
                <div style={{
                  padding: '18px 20px 14px',
                  borderBottom: '1.5px solid #f0f0f0',
                  display: 'flex', alignItems: 'center', gap: '8px',
                }}>
                  <div style={{
                    width: '8px', height: '8px', borderRadius: '50%',
                    background: isOnline ? '#22c55e' : '#ef4444',
                    boxShadow: isOnline ? '0 0 0 3px rgba(34,197,94,0.2)' : '0 0 0 3px rgba(239,68,68,0.2)',
                    animation: isOnline ? 'pulse 2s infinite' : 'none',
                  }} />
                  <span style={{ fontSize: '13px', fontWeight: '700', color: '#111' }}>Activity Log</span>
                  <span style={{ fontSize: '11px', color: '#9ca3af', marginLeft: 'auto', fontWeight: '600' }}>
                    {isOnline ? 'Live' : 'Offline'}
                  </span>
                </div>
                <div style={{ padding: '8px' }}>
                  <ActivityLog logs={logs} isOnline={isOnline} pendingCount={pendingSync} />
                </div>
              </div>

              {/* CRDT Info card */}
              <div style={{
                background: '#fff', borderRadius: '18px',
                border: '1.5px solid #f0f0f0',
                padding: '18px 20px',
                boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
              }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '14px' }}>
                  CRDT Engine Status
                </div>
                {[
                  { label: 'Node ID', value: user.id?.slice(0, 8) + '...' },
                  { label: 'Strategy', value: 'LWW-Register' },
                  { label: 'Offline Queue', value: `${pendingSync} ops` },
                  { label: 'Network', value: isOnline ? '🟢 Online' : '🔴 Offline' },
                ].map(({ label, value }) => (
                  <div key={label} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '9px 0',
                    borderBottom: '1px solid #f9fafb',
                  }}>
                    <span style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>{label}</span>
                    <span style={{ fontSize: '12px', color: '#111', fontWeight: '700', fontFamily: 'monospace' }}>{value}</span>
                  </div>
                ))}
                <button
                  onClick={handleManualSync}
                  style={{
                    width: '100%', marginTop: '14px',
                    padding: '10px', borderRadius: '10px',
                    background: '#f9fafb', border: '1.5px solid #e5e7eb',
                    fontSize: '13px', fontWeight: '700', color: '#111',
                    cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    transition: 'all 0.18s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#111'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#111'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#f9fafb'; e.currentTarget.style.color = '#111'; e.currentTarget.style.borderColor = '#e5e7eb'; }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="23 4 23 10 17 10"/>
                    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
                  </svg>
                  Force Sync
                </button>
              </div>
            </div>

          </div>
        </main>
      </div>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTask}
      />
    </>
  );
}

export default Dashboard;