import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:3001';

// Floating label input component
function FloatingInput({ label, type = 'text', value, onChange, placeholder, icon, required }) {
  const [focused, setFocused] = useState(false);
  const hasValue = value && value.length > 0;

  return (
    <div style={{ position: 'relative', marginBottom: '0' }}>
      <div style={{
        position: 'relative',
        border: `1.5px solid ${focused ? '#111' : hasValue ? '#555' : '#d1d5db'}`,
        borderRadius: '12px',
        backgroundColor: '#fff',
        transition: 'all 0.2s ease',
        boxShadow: focused ? '0 0 0 3px rgba(17,17,17,0.08)' : 'none',
      }}>
        {/* Icon */}
        <div style={{
          position: 'absolute',
          left: '14px',
          top: '50%',
          transform: 'translateY(-50%)',
          color: focused ? '#111' : '#9ca3af',
          transition: 'color 0.2s ease',
          fontSize: '18px',
          pointerEvents: 'none',
          zIndex: 2,
        }}>
          {icon}
        </div>

        {/* Floating Label */}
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
          type={type}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          required={required}
          placeholder=""
          style={{
            width: '100%',
            padding: hasValue || focused ? '26px 16px 10px 44px' : '18px 16px 18px 44px',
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
      </div>
    </div>
  );
}

// Animated background grid
function GridBackground() {
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 0,
      overflow: 'hidden',
      pointerEvents: 'none',
    }}>
      {/* Subtle dot grid */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)',
        backgroundSize: '28px 28px',
        opacity: 0.5,
      }} />
      {/* Top-left accent blob */}
      <div style={{
        position: 'absolute',
        top: '-80px',
        left: '-80px',
        width: '340px',
        height: '340px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,0,0,0.06) 0%, transparent 70%)',
      }} />
      {/* Bottom-right accent blob */}
      <div style={{
        position: 'absolute',
        bottom: '-80px',
        right: '-80px',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,0,0,0.05) 0%, transparent 70%)',
      }} />
    </div>
  );
}

// Badge tag component
function Badge({ text }) {
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '5px',
      padding: '4px 10px',
      background: '#111',
      color: '#fff',
      borderRadius: '100px',
      fontSize: '11px',
      fontWeight: '700',
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
    }}>
      <span style={{ fontSize: '8px' }}>●</span> {text}
    </span>
  );
}

function Register({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [designation, setDesignation] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Load fonts
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&family=DM+Serif+Display:ital@0;1&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    setTimeout(() => setMounted(true), 100);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!name.trim()) { setError('Please enter your full name'); setLoading(false); return; }
    if (!email.trim()) { setError('Please enter your email address'); setLoading(false); return; }
    if (!password) { setError('Please enter a password'); setLoading(false); return; }
    if (password !== confirmPassword) { setError('Passwords do not match — please try again'); setLoading(false); return; }
    if (password.length < 4) { setError('Password must be at least 4 characters long'); setLoading(false); return; }
    if (!designation.trim()) { setError('Please enter your designation'); setLoading(false); return; }

    try {
      const response = await axios.post(`${API_URL}/api/auth/register`, {
        name, email, password, designation
      });
      if (response.data.success) {
        setSuccess('Account created! Redirecting to dashboard...');
        setTimeout(() => { onLogin(response.data.user); navigate('/dashboard'); }, 1500);
      } else {
        setError(response.data.message);
      }
    } catch (err) {
      setError('Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const steps = ['Identity', 'Contact', 'Role', 'Security'];
  const filledCount = [name, email, designation, password].filter(v => v.trim()).length;

  return (
    <>
      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes progressFill {
          from { width: 0%; }
          to { width: var(--target-width); }
        }
        .register-card {
          animation: fadeSlideUp 0.6s cubic-bezier(0.16,1,0.3,1) forwards;
        }
        .submit-btn {
          transition: all 0.2s ease;
          position: relative;
          overflow: hidden;
        }
        .submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 32px rgba(0,0,0,0.25) !important;
        }
        .submit-btn:active:not(:disabled) {
          transform: translateY(0px);
        }
        .submit-btn::after {
          content: '';
          position: absolute;
          inset: 0;
          background: rgba(255,255,255,0);
          transition: background 0.2s;
        }
        .submit-btn:hover::after {
          background: rgba(255,255,255,0.05);
        }
        .login-link {
          color: #111;
          font-weight: 700;
          text-decoration: none;
          border-bottom: 2px solid #111;
          padding-bottom: 1px;
          transition: opacity 0.2s;
        }
        .login-link:hover { opacity: 0.6; }
        @media (max-width: 640px) {
          .register-outer { padding: 16px !important; }
          .register-card-inner { padding: 28px 20px !important; }
          .register-side { display: none !important; }
        }
        @media (min-width: 641px) and (max-width: 900px) {
          .register-side { display: none !important; }
          .register-card-inner { padding: 40px 36px !important; }
        }
      `}</style>

      <div className="register-outer" style={{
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

        <div className="register-card" style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          width: '100%',
          maxWidth: '960px',
          borderRadius: '24px',
          overflow: 'hidden',
          boxShadow: '0 32px 80px rgba(0,0,0,0.14), 0 0 0 1px rgba(0,0,0,0.06)',
          opacity: mounted ? 1 : 0,
        }}>

          {/* ── LEFT PANEL ── */}
          <div className="register-side" style={{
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
            {/* Background decoration */}
            <div style={{
              position: 'absolute',
              bottom: '-60px',
              right: '-60px',
              width: '260px',
              height: '260px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 70%)',
            }} />
            <div style={{
              position: 'absolute',
              top: '40%',
              left: '-40px',
              width: '180px',
              height: '180px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 70%)',
            }} />
            {/* Decorative lines */}
            <div style={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: '1px',
              height: '100%',
              background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.1) 30%, rgba(255,255,255,0.1) 70%, transparent)',
            }} />

            <div>
              {/* Logo mark */}
              <div style={{
                width: '52px',
                height: '52px',
                borderRadius: '14px',
                background: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '40px',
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
                fontSize: '11px',
                fontWeight: '700',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.4)',
                marginBottom: '12px',
              }}>
                CRDT Sync Platform
              </div>

              <h2 style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: '34px',
                fontWeight: '400',
                lineHeight: '1.2',
                marginBottom: '20px',
                color: '#fff',
              }}>
                Collaborate<br />
                <em style={{ fontStyle: 'italic', color: 'rgba(255,255,255,0.7)' }}>without conflict.</em>
              </h2>

              <p style={{
                fontSize: '14px',
                lineHeight: '1.7',
                color: 'rgba(255,255,255,0.5)',
                marginBottom: '36px',
                fontWeight: '400',
              }}>
                Built on Conflict-free Replicated Data Types — your changes merge seamlessly across every node, every time.
              </p>

              {/* Feature pills */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { icon: '⚡', text: 'Real-time sync across all nodes' },
                  { icon: '🔒', text: 'Zero data conflicts guaranteed' },
                  { icon: '🌐', text: 'Works offline, syncs when ready' },
                ].map((f, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.07)',
                  }}>
                    <span style={{ fontSize: '16px' }}>{f.icon}</span>
                    <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.65)', fontWeight: '500' }}>{f.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom stat */}
            <div style={{
              display: 'flex',
              gap: '24px',
              paddingTop: '32px',
              borderTop: '1px solid rgba(255,255,255,0.08)',
            }}>
              {[['∞', 'Conflict-free'], ['<1ms', 'Merge Time']].map(([val, lbl], i) => (
                <div key={i}>
                  <div style={{ fontSize: '22px', fontWeight: '800', color: '#fff', letterSpacing: '-0.02em' }}>{val}</div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '2px' }}>{lbl}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT PANEL ── */}
          <div className="register-card-inner" style={{
            flex: 1,
            background: '#ffffff',
            padding: '48px 44px',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            maxHeight: '100vh',
          }}>
            {/* Header */}
            <div style={{ marginBottom: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <Badge text="New Account" />
                <span style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>
                  {filledCount}/4 fields
                </span>
              </div>

              <h1 style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: '32px',
                fontWeight: '400',
                color: '#111',
                marginTop: '16px',
                marginBottom: '4px',
                letterSpacing: '-0.02em',
              }}>
                Create your account
              </h1>
              <p style={{ fontSize: '15px', color: '#6b7280', fontWeight: '400', lineHeight: '1.5' }}>
                Join the CRDT platform — sync without boundaries.
              </p>

              {/* Progress bar */}
              <div style={{ marginTop: '20px' }}>
                <div style={{
                  display: 'flex',
                  gap: '6px',
                }}>
                  {steps.map((step, i) => {
                    const filled = [name, email, designation, password][i]?.trim();
                    return (
                      <div key={i} style={{ flex: 1 }}>
                        <div style={{
                          height: '3px',
                          borderRadius: '100px',
                          background: filled ? '#111' : '#e5e7eb',
                          transition: 'background 0.3s ease',
                        }} />
                        <div style={{
                          fontSize: '10px',
                          fontWeight: '600',
                          color: filled ? '#111' : '#9ca3af',
                          marginTop: '5px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                          transition: 'color 0.3s ease',
                        }}>{step}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: 1 }}>

              {/* Row: Name */}
              <FloatingInput
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                icon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                }
              />

              {/* Row: Email */}
              <FloatingInput
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                icon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2"/>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                }
              />

              {/* Row: Designation */}
              <FloatingInput
                label="Designation / Role"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                required
                icon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="7" width="20" height="14" rx="2"/>
                    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
                    <line x1="12" y1="12" x2="12" y2="16"/>
                    <line x1="10" y1="14" x2="14" y2="14"/>
                  </svg>
                }
              />

              {/* Divider */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                margin: '2px 0',
              }}>
                <div style={{ flex: 1, height: '1px', background: '#f3f4f6' }} />
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Set Password
                </span>
                <div style={{ flex: 1, height: '1px', background: '#f3f4f6' }} />
              </div>

              {/* Row: Password */}
              <FloatingInput
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                icon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                }
              />

              {/* Strength indicator */}
              {password.length > 0 && (
                <div style={{ marginTop: '-6px', padding: '0 2px' }}>
                  <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                    {[1, 2, 3, 4].map(i => {
                      const score = Math.min(Math.floor(password.length / 3), 4);
                      const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e'];
                      return (
                        <div key={i} style={{
                          flex: 1,
                          height: '3px',
                          borderRadius: '100px',
                          background: i <= score ? colors[score - 1] : '#e5e7eb',
                          transition: 'background 0.3s ease',
                        }} />
                      );
                    })}
                  </div>
                  <div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '600' }}>
                    {password.length < 4 ? 'Too short' : password.length < 6 ? 'Weak' : password.length < 9 ? 'Fair' : password.length < 12 ? 'Strong' : 'Very Strong'}
                  </div>
                </div>
              )}

              {/* Row: Confirm Password */}
              <FloatingInput
                label="Confirm Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                icon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                }
              />

              {/* Match indicator */}
              {confirmPassword.length > 0 && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  marginTop: '-8px',
                  padding: '0 2px',
                }}>
                  <div style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    background: password === confirmPassword ? '#22c55e' : '#ef4444',
                    transition: 'background 0.3s',
                  }} />
                  <span style={{
                    fontSize: '11px',
                    fontWeight: '600',
                    color: password === confirmPassword ? '#16a34a' : '#dc2626',
                  }}>
                    {password === confirmPassword ? 'Passwords match' : 'Passwords do not match'}
                  </span>
                </div>
              )}

              {/* Error / Success */}
              {error && (
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  padding: '14px 16px',
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '12px',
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

              {success && (
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  padding: '14px 16px',
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '12px',
                  animation: 'fadeSlideUp 0.3s ease',
                }}>
                  <svg style={{ flexShrink: 0, marginTop: '1px' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  <span style={{ fontSize: '14px', color: '#15803d', fontWeight: '500', lineHeight: '1.5' }}>{success}</span>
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
                      width: '18px',
                      height: '18px',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTop: '2px solid #fff',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                    }} />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"/>
                      <polyline points="12 5 19 12 12 19"/>
                    </svg>
                  </>
                )}
              </button>

              {/* Terms */}
              <p style={{
                textAlign: 'center',
                fontSize: '12px',
                color: '#9ca3af',
                lineHeight: '1.6',
                fontWeight: '400',
              }}>
                By creating an account you agree to our{' '}
                <span style={{ color: '#111', fontWeight: '600', cursor: 'pointer', borderBottom: '1px solid #111' }}>Terms</span>
                {' & '}
                <span style={{ color: '#111', fontWeight: '600', cursor: 'pointer', borderBottom: '1px solid #111' }}>Privacy Policy</span>.
              </p>
            </form>

            {/* Footer */}
            <div style={{
              marginTop: '28px',
              paddingTop: '24px',
              borderTop: '1px solid #f3f4f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}>
              <span style={{ fontSize: '15px', color: '#6b7280', fontWeight: '400' }}>
                Already have an account?
              </span>
              <Link to="/login" className="login-link" style={{ fontSize: '15px' }}>
                Sign in →
              </Link>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}

export default Register;