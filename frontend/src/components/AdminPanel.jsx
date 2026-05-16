import { useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3001';

function AdminPanel({ employees, tasks, onTaskUpdate, currentUserId }) {
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateTaskForEmployee = async () => {
    if (!selectedEmployee || !newTaskTitle.trim()) return;
    
    setLoading(true);
    const taskId = `TASK${Date.now()}`;
    
    try {
      await axios.post(`${API_URL}/api/tasks`, {
        id: taskId,
        title: newTaskTitle,
        description: newTaskDesc,
        assigneeId: selectedEmployee,
        createdBy: currentUserId
      });
      await onTaskUpdate();
      setNewTaskTitle('');
      setNewTaskDesc('');
      setSelectedEmployee('');
    } catch (err) {
      console.error('Failed to create task:', err);
    } finally {
      setLoading(false);
    }
  };

  const getEmployeeInitials = (name) => name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';

  return (
    <div style={{
      background: '#fff',
      borderRadius: '18px',
      border: '1.5px solid #f0f0f0',
      marginBottom: '24px',
      overflow: 'hidden',
      boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
      animation: 'fadeSlideUp 0.5s ease both',
    }}>
      {/* Header */}
      <div style={{
        padding: '18px 24px',
        borderBottom: '1.5px solid #f0f0f0',
        background: '#fff',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '28px', height: '28px', borderRadius: '8px',
            background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '14px',
          }}>
            👑
          </div>
          <h2 style={{
            fontSize: '16px',
            fontWeight: '800',
            color: '#111',
            letterSpacing: '-0.02em',
            margin: 0,
          }}>Admin Panel</h2>
          <span style={{
            marginLeft: 'auto',
            padding: '4px 10px',
            borderRadius: '100px',
            background: '#111',
            color: '#fff',
            fontSize: '10px',
            fontWeight: '800',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}>
            Admin Only
          </span>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '24px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '20px',
        }}>
          
          {/* Create Task Card */}
          <div style={{
            border: '1.5px solid #f0f0f0',
            borderRadius: '16px',
            padding: '20px',
            background: '#fafafa',
            transition: 'box-shadow 0.2s',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '16px',
            }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '10px',
                background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '14px',
              }}>
                ✨
              </div>
              <h3 style={{
                fontSize: '14px',
                fontWeight: '700',
                color: '#111',
                margin: 0,
              }}>Assign New Task</h3>
            </div>

            {/* Employee Select */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{
                fontSize: '11px',
                fontWeight: '700',
                color: '#9ca3af',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '6px',
                display: 'block',
              }}>
                Assignee
              </label>
              <select
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: '1.5px solid #e5e7eb',
                  borderRadius: '10px',
                  background: '#fff',
                  fontSize: '13px',
                  fontWeight: '500',
                  color: '#111',
                  fontFamily: "'DM Sans', sans-serif",
                  cursor: 'pointer',
                  outline: 'none',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
                onFocus={e => { e.target.style.borderColor = '#111'; e.target.style.boxShadow = '0 0 0 3px rgba(17,17,17,0.08)'; }}
                onBlur={e => { e.target.style.borderColor = '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
              >
                <option value="">Select Employee</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} · {emp.designation}
                  </option>
                ))}
              </select>
            </div>

            {/* Title Input */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{
                fontSize: '11px',
                fontWeight: '700',
                color: '#9ca3af',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '6px',
                display: 'block',
              }}>
                Task Title
              </label>
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="e.g., Update documentation"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: '1.5px solid #e5e7eb',
                  borderRadius: '10px',
                  background: '#fff',
                  fontSize: '13px',
                  fontWeight: '500',
                  color: '#111',
                  fontFamily: "'DM Sans', sans-serif",
                  outline: 'none',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
                onFocus={e => { e.target.style.borderColor = '#111'; e.target.style.boxShadow = '0 0 0 3px rgba(17,17,17,0.08)'; }}
                onBlur={e => { e.target.style.borderColor = '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Description Textarea */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{
                fontSize: '11px',
                fontWeight: '700',
                color: '#9ca3af',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '6px',
                display: 'block',
              }}>
                Description
              </label>
              <textarea
                value={newTaskDesc}
                onChange={(e) => setNewTaskDesc(e.target.value)}
                placeholder="Additional details..."
                rows="2"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: '1.5px solid #e5e7eb',
                  borderRadius: '10px',
                  background: '#fff',
                  fontSize: '13px',
                  fontWeight: '500',
                  color: '#111',
                  fontFamily: "'DM Sans', sans-serif",
                  outline: 'none',
                  resize: 'vertical',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
                onFocus={e => { e.target.style.borderColor = '#111'; e.target.style.boxShadow = '0 0 0 3px rgba(17,17,17,0.08)'; }}
                onBlur={e => { e.target.style.borderColor = '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Submit Button */}
            <button
              onClick={handleCreateTaskForEmployee}
              disabled={loading || !selectedEmployee || !newTaskTitle}
              style={{
                width: '100%',
                padding: '11px',
                background: '#111',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: '700',
                fontFamily: "'DM Sans', sans-serif",
                cursor: loading || !selectedEmployee || !newTaskTitle ? 'not-allowed' : 'pointer',
                opacity: loading || !selectedEmployee || !newTaskTitle ? 0.5 : 1,
                transition: 'transform 0.2s, box-shadow 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
              onMouseEnter={e => {
                if (!loading && selectedEmployee && newTaskTitle) {
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                }
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              {loading ? 'Creating...' : 'Create Task'}
            </button>
          </div>

          {/* Employee List Card */}
          <div style={{
            border: '1.5px solid #f0f0f0',
            borderRadius: '16px',
            padding: '20px',
            background: '#fafafa',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '32px', height: '32px', borderRadius: '10px',
                  background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '14px',
                }}>
                  👥
                </div>
                <h3 style={{
                  fontSize: '14px',
                  fontWeight: '700',
                  color: '#111',
                  margin: 0,
                }}>Team Members</h3>
              </div>
              <span style={{
                padding: '3px 8px',
                borderRadius: '100px',
                background: '#e5e7eb',
                fontSize: '11px',
                fontWeight: '700',
                color: '#374151',
              }}>
                {employees.length}
              </span>
            </div>

            <div style={{
              maxHeight: '320px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}>
              {employees.map((emp, i) => (
                <div
                  key={emp.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px',
                    background: '#fff',
                    borderRadius: '12px',
                    border: '1px solid #f0f0f0',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    animation: `fadeSlideUp 0.4s ease ${i * 0.03}s both`,
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateX(4px)';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateX(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {/* Avatar */}
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: '#111',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: '700',
                    flexShrink: 0,
                  }}>
                    {getEmployeeInitials(emp.name)}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: '13px',
                      fontWeight: '700',
                      color: '#111',
                      marginBottom: '2px',
                    }}>
                      {emp.name}
                    </div>
                    <div style={{
                      fontSize: '11px',
                      color: '#9ca3af',
                      fontWeight: '500',
                    }}>
                      {emp.designation}
                    </div>
                  </div>

                  {/* Task count badge */}
                  <div style={{
                    padding: '2px 8px',
                    borderRadius: '100px',
                    background: '#f3f4f6',
                    fontSize: '11px',
                    fontWeight: '700',
                    color: '#374151',
                  }}>
                    {tasks?.filter(t => t.assigneeId === emp.id).length || 0} tasks
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Keyframes animation */}
      <style>{`
        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

export default AdminPanel;