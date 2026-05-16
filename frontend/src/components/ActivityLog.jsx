// frontend/src/components/ActivityLog.jsx
import { useRef, useEffect, useState } from 'react';

const ACTION_CONFIG = {
  CREATE:     { label: 'Created',  bg: '#f0fdf4', border: '#22c55e', dot: '#22c55e', textColor: '#15803d', icon: (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  )},
  UPDATE:     { label: 'Updated',  bg: '#eff6ff', border: '#3b82f6', dot: '#3b82f6', textColor: '#1d4ed8', icon: (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  )},
  DELETE:     { label: 'Deleted',  bg: '#fef2f2', border: '#ef4444', dot: '#ef4444', textColor: '#dc2626', icon: (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"/>
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
      <line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>
    </svg>
  )},
  SYNC_ADD:   { label: 'Synced',   bg: '#faf5ff', border: '#a855f7', dot: '#a855f7', textColor: '#7e22ce', icon: (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10"/>
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
    </svg>
  )},
  SYNC_MERGE: { label: 'Merged',   bg: '#faf5ff', border: '#a855f7', dot: '#a855f7', textColor: '#7e22ce', icon: (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>
      <path d="M6 9v3a3 3 0 0 0 3 3h6"/>
    </svg>
  )},
  STATUS:     { label: 'Status',   bg: '#f9fafb', border: '#6b7280', dot: '#6b7280', textColor: '#374151', icon: (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12 6 12 12 16 14"/>
    </svg>
  )},
};

const DEFAULT_CONFIG = { label: 'Event', bg: '#f9fafb', border: '#d1d5db', dot: '#9ca3af', textColor: '#6b7280', icon: '·' };

// Copy button component
function CopyButton({ text, label = "Copy ID" }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <button
      onClick={handleCopy}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '3px',
        padding: '2px 6px',
        background: copied ? '#f0fdf4' : '#f9fafb',
        border: `1px solid ${copied ? '#22c55e' : '#e5e7eb'}`,
        borderRadius: '6px',
        fontSize: '9px',
        fontWeight: '600',
        color: copied ? '#15803d' : '#6b7280',
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        fontFamily: "'DM Sans', sans-serif",
        letterSpacing: '0.02em',
      }}
      onMouseEnter={e => {
        if (!copied) {
          e.currentTarget.style.background = '#f3f4f6';
          e.currentTarget.style.borderColor = '#d1d5db';
        }
      }}
      onMouseLeave={e => {
        if (!copied) {
          e.currentTarget.style.background = '#f9fafb';
          e.currentTarget.style.borderColor = '#e5e7eb';
        }
      }}
      title={label}
    >
      {copied ? (
        <>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          <span style={{ fontSize: '9px' }}>Copied!</span>
        </>
      ) : (
        <>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg>
          <span style={{ fontSize: '9px' }}>Copy</span>
        </>
      )}
    </button>
  );
}

// Helper to extract IDs from log text
function extractIdFromText(text) {
  // Match TASK followed by numbers: TASK1234567890
  const taskIdMatch = text.match(/TASK\d+/i);
  if (taskIdMatch) return taskIdMatch[0];
  
  // Match employee/user IDs: EMP001, USER123, etc.
  const userIdMatch = text.match(/(?:EMP|USER|EMP_|USER_)[A-Za-z0-9]+/i);
  if (userIdMatch) return userIdMatch[0];
  
  // Match any alphanumeric ID pattern (like UUIDs or similar)
  const uuidMatch = text.match(/[A-Za-z0-9]{8,}-[A-Za-z0-9]{4,}-[A-Za-z0-9]{4,}-[A-Za-z0-9]{4,}-[A-Za-z0-9]{12,}/);
  if (uuidMatch) return uuidMatch[0];
  
  return null;
}

function getActionText(log) {
  switch (log.action) {
    case 'CREATE':     return { primary: `"${log.detail}"`, secondary: 'Task created', primaryId: extractIdFromText(log.detail) };
    case 'UPDATE':     return { primary: `${log.detail}`, secondary: `"${log.oldValue}" → "${log.newValue}"`, primaryId: extractIdFromText(log.detail) };
    case 'DELETE':     return { primary: `"${log.detail}"`, secondary: 'Task removed', primaryId: extractIdFromText(log.detail) };
    case 'SYNC_ADD':   return { primary: `"${log.detail}"`, secondary: `from ${log.peerName || 'peer'}`, primaryId: extractIdFromText(log.detail) };
    case 'SYNC_MERGE': return { primary: `"${log.detail}"`, secondary: `merged from ${log.peerName || 'peer'}`, primaryId: extractIdFromText(log.detail) };
    case 'STATUS':     return { primary: log.detail, secondary: null, primaryId: extractIdFromText(log.detail) };
    default:           return { primary: log.detail, secondary: null, primaryId: null };
  }
}

function LogEntry({ log, index, currentUser, isNew }) {
  const cfg = ACTION_CONFIG[log.action] || DEFAULT_CONFIG;
  const isCurrentUser = log.userId === currentUser?.id || log.userName === currentUser?.name;
  const { primary, secondary, primaryId } = getActionText(log);

  return (
    <div style={{
      display: 'flex',
      gap: '10px',
      padding: '11px 12px',
      borderRadius: '12px',
      background: isNew ? cfg.bg : 'transparent',
      border: `1.5px solid ${isNew ? cfg.border + '40' : 'transparent'}`,
      transition: 'all 0.2s ease',
      position: 'relative',
      animation: `logIn 0.35s cubic-bezier(0.16,1,0.3,1) both`,
      animationDelay: `${index * 0.03}s`,
      cursor: 'default',
    }}
    onMouseEnter={e => { 
      e.currentTarget.style.background = '#fafafa'; 
      e.currentTarget.style.borderColor = '#f0f0f0'; 
      e.currentTarget.style.transform = 'translateX(2px)';
    }}
    onMouseLeave={e => { 
      e.currentTarget.style.background = isNew ? cfg.bg : 'transparent'; 
      e.currentTarget.style.borderColor = isNew ? cfg.border + '40' : 'transparent';
      e.currentTarget.style.transform = 'translateX(0)';
    }}
    >
      {/* Icon box */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, paddingTop: '2px' }}>
        <div style={{
          width: '28px', height: '28px', borderRadius: '9px',
          background: cfg.bg, border: `1.5px solid ${cfg.border}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: cfg.textColor, flexShrink: 0,
          transition: 'transform 0.2s',
        }}>
          {cfg.icon}
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Action label + badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px', flexWrap: 'wrap' }}>
          <span style={{
            fontSize: '10px', fontWeight: '800',
            color: cfg.textColor,
            textTransform: 'uppercase', letterSpacing: '0.07em',
            background: `${cfg.border}10`,
            padding: '2px 7px',
            borderRadius: '100px',
          }}>
            {cfg.label}
          </span>
          {isCurrentUser && (
            <span style={{
              padding: '1px 7px', borderRadius: '100px',
              background: '#111', color: '#fff',
              fontSize: '9px', fontWeight: '800', letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}>
              you
            </span>
          )}
          {log.peer && log.peer !== log.userId && (
            <span style={{
              padding: '1px 7px', borderRadius: '100px',
              background: '#faf5ff', color: '#7e22ce',
              fontSize: '9px', fontWeight: '700',
              border: '1px solid #e9d5ff',
            }}>
              peer
            </span>
          )}
        </div>

        {/* Primary text with copy button */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px', 
          flexWrap: 'wrap',
          marginBottom: '3px',
        }}>
          <p style={{
            fontSize: '13px', 
            fontWeight: '700', 
            color: '#111',
            margin: 0,
            lineHeight: '1.4',
            wordBreak: 'break-word',
          }}>
            {primary}
          </p>
          {primaryId && (
            <CopyButton text={primaryId} label="Copy ID to clipboard" />
          )}
        </div>

        {/* Secondary text */}
        {secondary && (
          <p style={{
            fontSize: '11px', color: '#9ca3af', fontWeight: '500',
            margin: '0 0 6px',
            lineHeight: '1.4',
          }}>
            {secondary}
          </p>
        )}

        {/* Timestamp */}
        <div style={{
          fontSize: '10px', color: '#c4c4c4',
          fontFamily: "'DM Sans', monospace", fontWeight: '600',
          letterSpacing: '0.02em',
        }}>
          {log.time} · {log.date}
        </div>
      </div>
    </div>
  );
}

function ActivityLog({ logs, isOnline, pendingCount, currentUser }) {
  const logContainerRef = useRef(null);
  const [filter, setFilter] = useState('all');
  const [newIds, setNewIds] = useState(new Set());
  const prevLogIds = useRef(new Set());

  // Auto-scroll to top on new logs + track new entries
  useEffect(() => {
    if (logContainerRef.current && logs.length > 0) {
      logContainerRef.current.scrollTop = 0;
    }
    const currentIds = new Set(logs.map((l, i) => l.id || i));
    const freshIds = new Set([...currentIds].filter(id => !prevLogIds.current.has(id)));
    if (freshIds.size > 0) {
      setNewIds(freshIds);
      setTimeout(() => setNewIds(new Set()), 2000);
    }
    prevLogIds.current = currentIds;
  }, [logs]);

  const FILTERS = [
    { key: 'all',    label: 'All Events', icon: '📋' },
    { key: 'CREATE', label: 'Created', icon: '✨' },
    { key: 'UPDATE', label: 'Updated', icon: '✏️' },
    { key: 'DELETE', label: 'Deleted', icon: '🗑️' },
    { key: 'SYNC_ADD',   label: 'Sync', icon: '🔄' },
    { key: 'SYNC_MERGE', label: 'Merge', icon: '🔀' },
  ];

  const filteredLogs = filter === 'all' ? logs : logs.filter(l => l.action === filter);

  const actionCounts = logs.reduce((acc, l) => {
    acc[l.action] = (acc[l.action] || 0) + 1;
    return acc;
  }, {});

  return (
    <>
      <style>{`
        @keyframes logIn {
          from { 
            opacity: 0; 
            transform: translateY(-8px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        .log-scroll::-webkit-scrollbar { 
          width: 4px; 
        }
        .log-scroll::-webkit-scrollbar-track { 
          background: transparent; 
        }
        .log-scroll::-webkit-scrollbar-thumb { 
          background: #e5e7eb; 
          border-radius: 100px; 
        }
        .log-scroll::-webkit-scrollbar-thumb:hover { 
          background: #d1d5db; 
        }
      `}</style>

      <div style={{ 
        fontFamily: "'DM Sans', sans-serif", 
        display: 'flex', 
        flexDirection: 'column', 
        height: '100%',
        background: '#fff',
      }}>

        {/* ── Filter pills ── */}
        <div style={{
          display: 'flex', 
          gap: '8px', 
          overflowX: 'auto',
          padding: '14px 16px', 
          borderBottom: '1.5px solid #f0f0f0',
          scrollbarWidth: 'thin',
          background: '#fff',
        }}>
          {FILTERS.map(f => {
            const isActive = filter === f.key;
            const count = f.key === 'all' ? logs.length : (actionCounts[f.key] || 0);
            const cfg = ACTION_CONFIG[f.key];
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                style={{
                  padding: '6px 14px', 
                  borderRadius: '100px',
                  border: `1.5px solid ${isActive ? (cfg?.border || '#111') : '#e5e7eb'}`,
                  background: isActive ? (cfg?.bg || '#111') : '#fff',
                  color: isActive ? (cfg?.textColor || '#fff') : '#6b7280',
                  fontSize: '11px', 
                  fontWeight: '800',
                  textTransform: 'uppercase', 
                  letterSpacing: '0.05em',
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '6px',
                  fontFamily: "'DM Sans', sans-serif",
                  cursor: 'pointer',
                  transition: 'all 0.18s ease',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = '#f9fafb';
                    e.currentTarget.style.borderColor = '#d1d5db';
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = '#fff';
                    e.currentTarget.style.borderColor = '#e5e7eb';
                  }
                }}
              >
                <span style={{ fontSize: '12px' }}>{f.icon}</span>
                {f.label}
                {count > 0 && (
                  <span style={{
                    padding: '1px 6px', 
                    borderRadius: '100px',
                    background: isActive ? (cfg?.border + '30' || 'rgba(255,255,255,0.2)') : '#f3f4f6',
                    color: isActive ? (cfg?.textColor || '#fff') : '#9ca3af',
                    fontSize: '9px', 
                    fontWeight: '900',
                    marginLeft: '2px',
                  }}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── Log entries ── */}
        <div
          ref={logContainerRef}
          className="log-scroll"
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '12px',
            minHeight: '320px',
            maxHeight: '420px',
          }}
        >
          {filteredLogs.length === 0 ? (
            <div style={{
              display: 'flex', 
              flexDirection: 'column',
              alignItems: 'center', 
              justifyContent: 'center',
              padding: '60px 20px', 
              gap: '12px',
              animation: 'logIn 0.3s ease both',
            }}>
              <div style={{
                width: '56px', height: '56px', borderRadius: '16px',
                background: '#f9fafb', border: '2px solid #f0f0f0',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '24px',
              }}>
                📋
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ 
                  fontSize: '14px', 
                  fontWeight: '700', 
                  color: '#374151', 
                  margin: '0 0 6px',
                  fontFamily: "'DM Sans', sans-serif",
                }}>
                  No activity yet
                </p>
                <p style={{ 
                  fontSize: '12px', 
                  color: '#9ca3af', 
                  margin: 0, 
                  lineHeight: '1.6',
                  maxWidth: '200px',
                }}>
                  {filter === 'all'
                    ? 'Create a task to see logs appear here'
                    : `No "${filter.toLowerCase()}" events yet`}
                </p>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {filteredLogs.map((log, index) => (
                <LogEntry
                  key={log.id || index}
                  log={log}
                  index={index}
                  currentUser={currentUser}
                  isNew={newIds.has(log.id || index)}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <div style={{
          padding: '12px 16px',
          borderTop: '1.5px solid #f0f0f0',
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          background: '#fafafa',
          borderRadius: '0 0 18px 18px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '7px', 
              height: '7px', 
              borderRadius: '50%',
              background: isOnline ? '#22c55e' : '#ef4444',
              animation: isOnline ? 'pulse 2s infinite' : 'none',
              boxShadow: isOnline ? '0 0 0 3px rgba(34,197,94,0.15)' : '0 0 0 3px rgba(239,68,68,0.15)',
            }} />
            <span style={{ 
              fontSize: '10px', 
              fontWeight: '800', 
              color: '#9ca3af', 
              textTransform: 'uppercase', 
              letterSpacing: '0.08em' 
            }}>
              {isOnline ? 'Live' : 'Offline'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {!isOnline && pendingCount > 0 && (
              <span style={{
                padding: '3px 10px', 
                borderRadius: '100px',
                background: '#fefce8', 
                color: '#854d0e',
                border: '1px solid #fde68a',
                fontSize: '10px', 
                fontWeight: '800',
                letterSpacing: '0.04em',
                animation: 'pulse 1.5s infinite',
              }}>
                {pendingCount} pending
              </span>
            )}
            <span style={{
              fontSize: '10px', 
              fontWeight: '700', 
              color: '#c4c4c4',
              fontFamily: "'DM Sans', monospace",
            }}>
              {filteredLogs.length} / {logs.length} events
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

export default ActivityLog;