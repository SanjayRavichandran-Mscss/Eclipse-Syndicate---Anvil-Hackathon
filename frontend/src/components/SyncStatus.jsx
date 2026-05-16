function SyncStatus({ status, isOnline, pendingCount, onSync }) {
  const getStatusConfig = () => {
    if (!isOnline) {
      return {
        icon: '📡',
        text: 'Offline Mode',
        bg: '#fef2f2',
        color: '#dc2626',
        dot: '#ef4444',
        buttonText: 'Waiting for network...',
        buttonDisabled: true
      };
    }
    
    switch (status) {
      case 'syncing':
        return {
          icon: '🔄',
          text: 'Syncing...',
          bg: '#eff6ff',
          color: '#2563eb',
          dot: '#3b82f6',
          buttonText: 'Syncing...',
          buttonDisabled: true
        };
      case 'synced':
        return {
          icon: '✅',
          text: 'All Peers Converged',
          bg: '#f0fdf4',
          color: '#166534',
          dot: '#22c55e',
          buttonText: 'Sync Now',
          buttonDisabled: false
        };
      case 'partial':
        return {
          icon: '⚠️',
          text: `${pendingCount} Pending Changes`,
          bg: '#fefce8',
          color: '#854d0e',
          dot: '#eab308',
          buttonText: 'Sync Now',
          buttonDisabled: false
        };
      case 'error':
        return {
          icon: '❌',
          text: 'Sync Failed',
          bg: '#fef2f2',
          color: '#dc2626',
          dot: '#ef4444',
          buttonText: 'Retry Sync',
          buttonDisabled: false
        };
      default:
        return {
          icon: '🟢',
          text: 'Connected',
          bg: '#f0fdf4',
          color: '#166534',
          dot: '#22c55e',
          buttonText: 'Sync Now',
          buttonDisabled: false
        };
    }
  };
  
  const config = getStatusConfig();
  
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    }}>
      {/* Status Badge */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '6px 14px',
        borderRadius: '100px',
        border: `1.5px solid ${config.bg}`,
        background: config.bg,
        transition: 'all 0.2s ease',
      }}>
        <span style={{ fontSize: '14px' }}>{config.icon}</span>
        <span style={{
          fontSize: '12px',
          fontWeight: '700',
          color: config.color,
          letterSpacing: '-0.01em',
        }}>
          {config.text}
        </span>
        {pendingCount > 0 && (
          <span style={{
            marginLeft: '2px',
            background: config.dot,
            color: '#fff',
            padding: '2px 7px',
            borderRadius: '100px',
            fontSize: '10px',
            fontWeight: '800',
            letterSpacing: '0.02em',
          }}>
            {pendingCount}
          </span>
        )}
        {/* Pulsing dot for live connection */}
        {isOnline && status === 'synced' && (
          <span style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: config.dot,
            animation: 'pulse 2s infinite',
            marginLeft: '2px',
          }} />
        )}
      </div>
      
      {/* Sync Button */}
      <button
        onClick={onSync}
        disabled={config.buttonDisabled || !isOnline}
        style={{
          padding: '6px 16px',
          borderRadius: '100px',
          fontSize: '12px',
          fontWeight: '700',
          fontFamily: "'DM Sans', sans-serif",
          border: '1.5px solid',
          cursor: (config.buttonDisabled || !isOnline) ? 'not-allowed' : 'pointer',
          transition: 'all 0.18s ease',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          ...((config.buttonDisabled || !isOnline) ? {
            background: '#f9fafb',
            color: '#d1d5db',
            borderColor: '#f0f0f0',
          } : {
            background: '#fff',
            color: '#111',
            borderColor: '#e5e7eb',
          })
        }}
        onMouseEnter={e => {
          if (!config.buttonDisabled && isOnline) {
            e.currentTarget.style.background = '#111';
            e.currentTarget.style.color = '#fff';
            e.currentTarget.style.borderColor = '#111';
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
          }
        }}
        onMouseLeave={e => {
          if (!config.buttonDisabled && isOnline) {
            e.currentTarget.style.background = '#fff';
            e.currentTarget.style.color = '#111';
            e.currentTarget.style.borderColor = '#e5e7eb';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }
        }}
      >
        <svg 
          width="12" 
          height="12" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round"
          style={{
            animation: status === 'syncing' ? 'spin 1s linear infinite' : 'none'
          }}
        >
          <polyline points="23 4 23 10 17 10"/>
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
        </svg>
        {config.buttonText}
      </button>

      {/* Keyframes animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.4;
            transform: scale(0.8);
          }
        }
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}

export default SyncStatus;