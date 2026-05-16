import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:3001';

// Floating label input — same as Register
function FloatingInput({ label, type = 'text', value, onChange, placeholder, icon, required }) {
  const [focused, setFocused] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const hasValue = value && value.length > 0;
  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPass ? 'text' : 'password') : type;

  return (
    <div style={{ position: 'relative' }}>
      <div style={{
        position: 'relative',
        border: `1.5px solid ${focused ? '#111' : hasValue ? '#555' : '#d1d5db'}`,
        borderRadius: '12px',
        backgroundColor: '#fff',
        transition: 'all 0.2s ease',
        boxShadow: focused ? '0 0 0 3px rgba(17,17,17,0.08)' : 'none',
      }}>
        {/* Left icon */}
        <div style={{
          position: 'absolute',
          left: '14px',
          top: '50%',
          transform: 'translateY(-50%)',
          color: focused ? '#111' : '#9ca3af',
          transition: 'color 0.2s ease',
          pointerEvents: 'none',
          zIndex: 2,
          display: 'flex',
        }}>
          {icon}
        </div>

        {/* Floating label */}
        <label style={{
          position: 'absolute',
          left: '44px',
          top: focused || hasValue ? '8px' : '50%',
          transform: focused || hasValue ? 'translateY(0) scale(0.78)' : 'translateY(-50%)',
          transformOrigin: 'left center',
          fontSize: focused || hasValue ? '11px' : '15px',
          fontWeight: '600',
          color: focused ? '#111' : '#9ca3af',
          transition: 'all 0.2s cubic-bezier(0.4,0,0.2,1)',
          pointerEvents: 'none',
          letterSpacing: focused || hasValue ? '0.06em' : '0',
          textTransform: focused || hasValue ? 'uppercase' : 'none',
          zIndex: 2,
        }}>
          {label}
        </label>

        <input
          type={resolvedType}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          required={required}
          style={{
            width: '100%',
            padding: hasValue || focused ? '26px 44px 10px 44px' : '18px 44px 18px 44px',
            border: 'none',
            outline: 'none',
            background: 'transparent',
            fontSize: '15px',
            fontFamily: "'DM Sans', sans-serif",
            color: '#111',
            fontWeight: '500',
            borderRadius: '12px',
            boxSizing: 'border-box',
            transition: 'padding 0.2s ease',
          }}
        />

        {/* Password toggle */}
        {isPassword && hasValue && (
          <button
            type="button"
            onClick={() => setShowPass(p => !p)}
            style={{
              position: 'absolute',
              right: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#9ca3af',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              transition: 'color 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#111'}
            onMouseLeave={e => e.currentTarget.style.color = '#9ca3af'}
          >
            {showPass ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

// Dot grid + blobs background
function GridBackground() {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)',
        backgroundSize: '28px 28px',
        opacity: 0.5,
      }} />
      <div style={{
        position: 'absolute', top: '-80px', left: '-80px',
        width: '340px', height: '340px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,0,0,0.06) 0%, transparent 70%)',
      }} />
      <div style={{
        position: 'absolute', bottom: '-80px', right: '-80px',
        width: '400px', height: '400px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,0,0,0.05) 0%, transparent 70%)',
      }} />
    </div>
  );
}

function Badge({ text }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '5px',
      padding: '4px 10px', background: '#111', color: '#fff',
      borderRadius: '100px', fontSize: '11px', fontWeight: '700',
      letterSpacing: '0.08em', textTransform: 'uppercase',
    }}>
      <span style={{ fontSize: '8px' }}>●</span> {text}
    </span>
  );
}

// Animated node grid visualising CRDT sync
function CRDTVisual() {
  return (
    <div style={{ position: 'relative', width: '100%', marginTop: '40px' }}>
      <svg viewBox="0 0 280 180" style={{ width: '100%', opacity: 0.85 }}>
        <defs>
          <marker id="arrow" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
            <path d="M0,0 L0,6 L6,3 z" fill="rgba(255,255,255,0.3)" />
          </marker>
        </defs>

        {/* Connection lines */}
        {[
          [60,50,140,90], [220,50,140,90],
          [60,50,220,50], [60,130,140,90],
          [220,130,140,90], [60,130,220,130],
        ].map(([x1,y1,x2,y2], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke="rgba(255,255,255,0.12)" strokeWidth="1.5"
            strokeDasharray="4 4"
            markerEnd="url(#arrow)"
          />
        ))}

        {/* Nodes */}
        {[
          { cx: 60,  cy: 50,  label: 'Node A', tag: 'write', delay: '0s'    },
          { cx: 220, cy: 50,  label: 'Node B', tag: 'sync',  delay: '0.4s'  },
          { cx: 140, cy: 90,  label: 'Core',   tag: 'merge', delay: '0.8s'  },
          { cx: 60,  cy: 130, label: 'Node C', tag: 'read',  delay: '1.2s'  },
          { cx: 220, cy: 130, label: 'Node D', tag: 'sync',  delay: '1.6s'  },
        ].map(({ cx, cy, label, tag, delay }) => (
          <g key={label}>
            <circle cx={cx} cy={cy} r="22" fill="rgba(255,255,255,0.07)"
              stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
            <circle cx={cx} cy={cy} r="22" fill="none"
              stroke="rgba(255,255,255,0.35)" strokeWidth="1"
              strokeDasharray="4 100"
              style={{ animation: `spin ${3 + Math.random()}s linear infinite`, transformOrigin: `${cx}px ${cy}px`, animationDelay: delay }}
            />
            <text x={cx} y={cy - 5} textAnchor="middle" fill="rgba(255,255,255,0.9)"
              fontSize="9" fontWeight="700" fontFamily="DM Sans,sans-serif" letterSpacing="0.05em">
              {label}
            </text>
            <text x={cx} y={cy + 8} textAnchor="middle" fill="rgba(255,255,255,0.4)"
              fontSize="7.5" fontFamily="DM Sans,sans-serif">
              {tag}
            </text>
          </g>
        ))}

        {/* Pulse rings on core node */}
        <circle cx={140} cy={90} r="32" fill="none" stroke="rgba(255,255,255,0.08)"
          style={{ animation: 'pulseRing 2s ease-out infinite' }} />
        <circle cx={140} cy={90} r="42" fill="none" stroke="rgba(255,255,255,0.04)"
          style={{ animation: 'pulseRing 2s ease-out infinite 0.5s' }} />
      </svg>

      <div style={{
        textAlign: 'center',
        fontSize: '11px',
        color: 'rgba(255,255,255,0.3)',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        fontWeight: '600',
        marginTop: '8px',
      }}>
        Live CRDT Sync Topology
      </div>
    </div>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&family=DM+Serif+Display:ital@0;1&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    setTimeout(() => setMounted(true), 80);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, { email, password });
      if (response.data.success) {
        onLogin(response.data.user);
        navigate('/dashboard');
      } else {
        setError(response.data.message);
      }
    } catch {
      setError('Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulseRing {
          0%   { transform: scale(1); opacity: 1; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        .login-card {
          animation: fadeSlideUp 0.55s cubic-bezier(0.16,1,0.3,1) forwards;
        }
        .submit-btn {
          transition: all 0.2s ease;
          position: relative;
          overflow: hidden;
        }
        .submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 14px 36px rgba(0,0,0,0.28) !important;
        }
        .submit-btn:active:not(:disabled) { transform: translateY(0); }
        .demo-chip:hover { background: rgba(255,255,255,0.15) !important; cursor: pointer; }
        .register-link {
          color: #111; font-weight: 700;
          text-decoration: none;
          border-bottom: 2px solid #111;
          padding-bottom: 1px;
          transition: opacity 0.2s;
        }
        .register-link:hover { opacity: 0.55; }
        @media (max-width: 640px) {
          .login-outer { padding: 16px !important; }
          .login-card-inner { padding: 28px 20px !important; }
          .login-side { display: none !important; }
        }
        @media (min-width: 641px) and (max-width: 900px) {
          .login-side { display: none !important; }
          .login-card-inner { padding: 40px 36px !important; }
        }
      `}</style>

      <div className="login-outer" style={{
        minHeight: '100vh',
        backgroundColor: '#f5f5f4',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        fontFamily: "'DM Sans', sans-serif",
        position: 'relative',
      }}>
        <GridBackground />

        <div className="login-card" style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          width: '100%',
          maxWidth: '900px',
          borderRadius: '24px',
          overflow: 'hidden',
          boxShadow: '0 32px 80px rgba(0,0,0,0.14), 0 0 0 1px rgba(0,0,0,0.06)',
          opacity: mounted ? 1 : 0,
        }}>

          {/* ── LEFT DARK PANEL ── */}
          <div className="login-side" style={{
            width: '360px',
            flexShrink: 0,
            background: '#111',
            color: '#fff',
            padding: '48px 40px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
          }}>
            {/* Decorative blobs */}
            <div style={{
              position: 'absolute', bottom: '-60px', right: '-60px',
              width: '260px', height: '260px', borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 70%)',
            }} />
            <div style={{
              position: 'absolute', top: '40%', left: '-40px',
              width: '180px', height: '180px', borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 70%)',
            }} />
            {/* Right border line */}
            <div style={{
              position: 'absolute', top: 0, right: 0, width: '1px', height: '100%',
              background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.1) 30%, rgba(255,255,255,0.1) 70%, transparent)',
            }} />

            <div>
              {/* Logo */}
              <div style={{
                width: '52px', height: '52px', borderRadius: '14px',
                background: '#fff', display: 'flex', alignItems: 'center',
                justifyContent: 'center', marginBottom: '40px',
                boxShadow: '0 4px 16px rgba(255,255,255,0.1)',
              }}>
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                  <rect x="4" y="4" width="8" height="8" rx="2" fill="#111"/>
                  <rect x="16" y="4" width="8" height="8" rx="2" fill="#111" opacity="0.4"/>
                  <rect x="4" y="16" width="8" height="8" rx="2" fill="#111" opacity="0.4"/>
                  <rect x="16" y="16" width="8" height="8" rx="2" fill="#111"/>
                </svg>
              </div>

              <div style={{
                fontSize: '11px', fontWeight: '700', letterSpacing: '0.12em',
                textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: '12px',
              }}>
                CRDT Sync Platform
              </div>

              <h2 style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: '34px', fontWeight: '400', lineHeight: '1.2',
                marginBottom: '16px', color: '#fff',
              }}>
                Welcome<br />
                <em style={{ fontStyle: 'italic', color: 'rgba(255,255,255,0.7)' }}>back.</em>
              </h2>

              <p style={{
                fontSize: '14px', lineHeight: '1.75',
                color: 'rgba(255,255,255,0.45)', marginBottom: '8px', fontWeight: '400',
              }}>
                Your distributed workspace is syncing in real-time across all nodes — just sign in to continue.
              </p>

              {/* CRDT topology visual */}
              <CRDTVisual />
            </div>

            {/* Bottom stats */}
            <div style={{
              display: 'flex', gap: '24px',
              paddingTop: '28px',
              borderTop: '1px solid rgba(255,255,255,0.08)',
            }}>
              {[['∞', 'Conflict-free'], ['<1ms', 'Merge Time'], ['P2P', 'Architecture']].map(([val, lbl]) => (
                <div key={lbl}>
                  <div style={{ fontSize: '18px', fontWeight: '800', color: '#fff', letterSpacing: '-0.02em' }}>{val}</div>
                  <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '2px' }}>{lbl}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT WHITE PANEL ── */}
          <div className="login-card-inner" style={{
            flex: 1,
            background: '#ffffff',
            padding: '52px 48px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}>
            {/* Header */}
            <div style={{ marginBottom: '36px' }}>
              <Badge text="Sign In" />

              <h1 style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: '34px', fontWeight: '400',
                color: '#111', marginTop: '18px', marginBottom: '6px',
                letterSpacing: '-0.02em',
              }}>
                Sign in to TaskFlow
              </h1>
              <p style={{ fontSize: '15px', color: '#6b7280', fontWeight: '400', lineHeight: '1.5' }}>
                Decentralized task management, powered by CRDT.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

              <FloatingInput
                label="Email Address"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                icon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2"/>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                }
              />

              <FloatingInput
                label="Password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                icon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                }
              />

             

              {/* Error */}
              {error && (
                <div style={{
                  display: 'flex', alignItems: 'flex-start', gap: '10px',
                  padding: '14px 16px',
                  background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px',
                  animation: 'fadeSlideUp 0.3s ease',
                }}>
                  <svg style={{ flexShrink: 0, marginTop: '1px' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="15" y1="9" x2="9" y2="15"/>
                    <line x1="9" y1="9" x2="15" y2="15"/>
                  </svg>
                  <span style={{ fontSize: '14px', color: '#dc2626', fontWeight: '500', lineHeight: '1.5' }}>{error}</span>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="submit-btn"
                style={{
                  width: '100%',
                  padding: '17px 24px',
                  background: loading ? '#6b7280' : '#111',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: '700',
                  fontFamily: "'DM Sans', sans-serif",
                  cursor: loading ? 'not-allowed' : 'pointer',
                  letterSpacing: '0.01em',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                  marginTop: '4px',
                }}
              >
                {loading ? (
                  <>
                    <div style={{
                      width: '18px', height: '18px',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTop: '2px solid #fff',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                    }} />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"/>
                      <polyline points="12 5 19 12 12 19"/>
                    </svg>
                  </>
                )}
              </button>
            </form>

            {/* Demo credentials */}
            <div style={{
              marginTop: '24px',
              padding: '16px 18px',
              background: '#f9fafb',
              borderRadius: '12px',
              border: '1px dashed #e5e7eb',
            }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px',
              }}>
                <div style={{
                  width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e',
                  boxShadow: '0 0 0 3px rgba(34,197,94,0.2)',
                }} />
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Demo Credentials
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {[
                  { label: 'Email', value: 'admin@gmail.com' },
                  { label: 'Password', value: '12345678' },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    className="demo-chip"
                    onClick={() => {
                      if (label === 'Email') setEmail(value);
                      else setPassword(value);
                    }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '6px',
                      padding: '6px 12px',
                      background: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      transition: 'all 0.2s',
                    }}
                  >
                    <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
                    <span style={{ fontSize: '13px', color: '#111', fontWeight: '600', fontFamily: 'monospace' }}>{value}</span>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: '11px', color: '#9ca3af', marginTop: '8px', fontWeight: '500' }}>
                Click a chip to autofill ↑
              </p>
            </div>

            {/* Footer */}
            <div style={{
              marginTop: '28px', paddingTop: '24px',
              borderTop: '1px solid #f3f4f6',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            }}>
              <span style={{ fontSize: '15px', color: '#6b7280', fontWeight: '400' }}>
                New to TaskFlow?
              </span>
              <Link to="/register" className="register-link" style={{ fontSize: '15px' }}>
                Create account →
              </Link>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}

export default Login;