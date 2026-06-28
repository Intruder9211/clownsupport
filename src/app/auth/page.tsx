'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import styles from './auth.module.css';

interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  role: string;
  iat: number;
  exp: number;
}

export default function AuthPortal() {
  const { setUserName } = useApp();

  // Authentication State
  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'forgot'>('login');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form Inputs
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<'Donor' | 'Volunteer' | 'Admin' | 'NGO'>('Donor');
  
  // Forgot Password / OTP Inputs
  const [forgotEmail, setForgotEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtpHint, setGeneratedOtpHint] = useState<string | null>(null);

  // Active Session Tokens
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);

  // Decoded JWT Info
  const [decodedHeader, setDecodedHeader] = useState<any | null>(null);
  const [decodedPayload, setDecodedPayload] = useState<JwtPayload | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  // Admin Logs State
  const [adminLogs, setAdminLogs] = useState<any[]>([]);
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [logsError, setLogsError] = useState<string | null>(null);

  // Simulation Feedback
  const [simMessage, setSimMessage] = useState<string | null>(null);
  const [simMessageType, setSimMessageType] = useState<'success' | 'error'>('success');

  // Token Expiration Timer ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Parse JWT parts
  const decodeTokenParts = (token: string) => {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return;
      
      const headerDec = JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/')));
      const payloadDec = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      
      setDecodedHeader(headerDec);
      setDecodedPayload(payloadDec);
      
      // Sync global user name with header
      if (payloadDec.name) {
        setUserName(payloadDec.name);
      }
    } catch (e) {
      console.error('Error decoding JWT parts', e);
    }
  };

  // Track Expiration countdown
  useEffect(() => {
    if (decodedPayload?.exp) {
      const updateTimer = () => {
        const now = Math.floor(Date.now() / 1000);
        const remaining = decodedPayload.exp - now;
        if (remaining <= 0) {
          setTimeLeft(0);
          // Token expired, log out automatically or prompt
          setAccessToken(null);
          setDecodedHeader(null);
          setDecodedPayload(null);
          setErrorMsg('Access token has expired. Please log in again or refresh your token.');
          if (timerRef.current) clearInterval(timerRef.current);
        } else {
          setTimeLeft(remaining);
        }
      };
      
      updateTimer();
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(updateTimer, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [decodedPayload]);

  const handleLogout = () => {
    setAccessToken(null);
    setRefreshToken(null);
    setCurrentUser(null);
    setDecodedHeader(null);
    setDecodedPayload(null);
    setTimeLeft(null);
    setSuccessMsg('Logged out successfully.');
    setErrorMsg(null);
    setUserName('Sarah Connor'); // Reset default
    setAdminLogs([]);
    setAdminUsers([]);
    setLogsError(null);
    setSimMessage(null);
  };

  // Form Submit Handlers
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          password: regPassword,
          role: regRole
        })
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to register.');
      } else {
        setSuccessMsg(data.message || 'Registered successfully! Please log in.');
        setActiveTab('login');
        setLoginEmail(regEmail);
        // Clear fields
        setRegName('');
        setRegEmail('');
        setRegPassword('');
      }
    } catch (e) {
      setErrorMsg('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword
        })
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Invalid credentials.');
      } else {
        setAccessToken(data.accessToken);
        setRefreshToken(data.refreshToken);
        setCurrentUser(data.user);
        decodeTokenParts(data.accessToken);
        setSuccessMsg('Signed in successfully!');
        // Clear inputs
        setLoginPassword('');
      }
    } catch (e) {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send',
          email: forgotEmail
        })
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to send OTP.');
      } else {
        setOtpSent(true);
        setGeneratedOtpHint(data.code);
        setSuccessMsg(`Simulated OTP generated! Check screen hint to verify.`);
      }
    } catch (e) {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify',
          email: forgotEmail,
          code: otpCode
        })
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to verify OTP.');
      } else {
        setAccessToken(data.accessToken);
        setRefreshToken(data.refreshToken);
        setCurrentUser(data.user);
        decodeTokenParts(data.accessToken);
        setSuccessMsg('OTP verified! Session authenticated.');
        setOtpSent(false);
        setGeneratedOtpHint(null);
        setForgotEmail('');
        setOtpCode('');
        setActiveTab('login');
      }
    } catch (e) {
      setErrorMsg('Verification error.');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthLogin = async (provider: 'google' | 'github') => {
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/auth/oauth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider })
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'OAuth verification failed.');
      } else {
        setAccessToken(data.accessToken);
        setRefreshToken(data.refreshToken);
        setCurrentUser(data.user);
        decodeTokenParts(data.accessToken);
        setSuccessMsg(`Successfully authenticated via simulated ${provider} OAuth!`);
      }
    } catch (e) {
      setErrorMsg('OAuth simulation error.');
    } finally {
      setLoading(false);
    }
  };

  const triggerTokenRefresh = async () => {
    if (!refreshToken) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to refresh token.');
        handleLogout(); // clear invalid session
      } else {
        setAccessToken(data.accessToken);
        setRefreshToken(data.refreshToken);
        decodeTokenParts(data.accessToken);
        setSuccessMsg('Token successfully refreshed and rotated!');
      }
    } catch (e) {
      setErrorMsg('Failed to connect for token refresh.');
    }
  };

  const triggerRoleChange = async (newRole: 'Donor' | 'Volunteer' | 'Admin' | 'NGO') => {
    if (!accessToken || !currentUser) return;
    setSimMessage(null);

    try {
      const res = await fetch('/api/auth/role', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ newRole })
      });
      const data = await res.json();

      if (!res.ok) {
        setSimMessage(data.error || 'Failed to update role.');
        setSimMessageType('error');
      } else {
        setCurrentUser(data.user);
        setSimMessage(`Server updated role to ${newRole}. Note: Your current JWT payload still holds your old role. Click "Simulate Token Refresh" to issue a new token reflecting your updated role!`);
        setSimMessageType('success');
      }
    } catch (e) {
      setSimMessage('Failed to update role on server.');
      setSimMessageType('error');
    }
  };

  // RBAC Privileged Verification
  const fetchAuditLogs = async () => {
    if (!accessToken) return;
    setLogsError(null);
    setAdminLogs([]);
    setAdminUsers([]);

    try {
      const res = await fetch('/api/auth/role', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const data = await res.json();

      if (!res.ok) {
        setLogsError(`HTTP ${res.status}: ${data.error || 'Forbidden'}`);
      } else {
        setAdminLogs(data.logs);
        setAdminUsers(data.users);
      }
    } catch (e) {
      setLogsError('Network error while requesting system logs.');
    }
  };

  // Mock Simulations for Roles
  const runDonorSim = () => {
    if (currentUser?.role !== 'Donor' && decodedPayload?.role !== 'Donor') {
      setSimMessage('Access Denied: Action requires active Donor claims in your JWT.');
      setSimMessageType('error');
    } else {
      setSimMessage('Simulation Success: Direct 501(c)(3) verified charitable transaction recorded under Donor authorization.');
      setSimMessageType('success');
    }
  };

  const runVolunteerSim = () => {
    if (currentUser?.role !== 'Volunteer' && decodedPayload?.role !== 'Volunteer') {
      setSimMessage('Access Denied: Action requires active Volunteer claims in your JWT.');
      setSimMessageType('error');
    } else {
      setSimMessage('Simulation Success: Logged 4.0 volunteer hours inside the field community system.');
      setSimMessageType('success');
    }
  };

  const runNgoSim = () => {
    if (currentUser?.role !== 'NGO' && decodedPayload?.role !== 'NGO') {
      setSimMessage('Access Denied: Action requires active NGO claims in your JWT.');
      setSimMessageType('error');
    } else {
      setSimMessage('Simulation Success: Edited and saved humanitarian project listings with NGO Administrator authorization.');
      setSimMessageType('success');
    }
  };

  return (
    <div className={styles.container}>
      <section className={styles.headerArea}>
        <h1>Authentication Sandbox</h1>
        <p>Explore secure user authentication, role assignment, JWT inspect structures, and refresh-rotation cycles.</p>
      </section>

      <div className={styles.portalGrid}>
        
        {/* Column 1: Active Interactive Auth Panel */}
        <div className={styles.card}>
          {!currentUser ? (
            // Authentication Forms
            <div>
              <div className={styles.tabHeader}>
                <button 
                  onClick={() => { setActiveTab('login'); setErrorMsg(null); setSuccessMsg(null); }} 
                  className={`${styles.tabBtn} ${activeTab === 'login' ? styles.tabBtnActive : ''}`}
                >
                  Sign In
                </button>
                <button 
                  onClick={() => { setActiveTab('register'); setErrorMsg(null); setSuccessMsg(null); }} 
                  className={`${styles.tabBtn} ${activeTab === 'register' ? styles.tabBtnActive : ''}`}
                >
                  Create Account
                </button>
                <button 
                  onClick={() => { setActiveTab('forgot'); setErrorMsg(null); setSuccessMsg(null); }} 
                  className={`${styles.tabBtn} ${activeTab === 'forgot' ? styles.tabBtnActive : ''}`}
                >
                  OTP / Forgot
                </button>
              </div>

              {/* Alert Feedback */}
              {errorMsg && <div className={`${styles.alert} ${styles.alertError}`}>{errorMsg}</div>}
              {successMsg && <div className={`${styles.alert} ${styles.alertSuccess}`}>{successMsg}</div>}

              {/* Login Form */}
              {activeTab === 'login' && (
                <form onSubmit={handleLogin}>
                  <div className={styles.formGroup}>
                    <label>Email Address</label>
                    <input 
                      type="email" 
                      value={loginEmail} 
                      onChange={(e) => setLoginEmail(e.target.value)} 
                      className={styles.inputField} 
                      placeholder="e.g. sarah@clownsupport.org"
                      required 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Password</label>
                    <input 
                      type="password" 
                      value={loginPassword} 
                      onChange={(e) => setLoginPassword(e.target.value)} 
                      className={styles.inputField} 
                      placeholder="••••••••"
                      required 
                    />
                  </div>
                  <span onClick={() => { setActiveTab('forgot'); setForgotEmail(loginEmail); }} className={styles.forgotLink}>
                    Forgot Password? Request OTP
                  </span>
                  
                  <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '0.9rem' }}>
                    {loading ? 'Authenticating...' : 'Sign In with Credentials'}
                  </button>

                  <div className={styles.divider}>or continue with</div>

                  <div className={styles.oauthButtons}>
                    <button type="button" onClick={() => handleOAuthLogin('google')} className={styles.oauthBtn}>
                      <span>🔴</span> Google Sign In
                    </button>
                    <button type="button" onClick={() => handleOAuthLogin('github')} className={styles.oauthBtn}>
                      <span>🐙</span> GitHub Sign In
                    </button>
                  </div>
                </form>
              )}

              {/* Register Form */}
              {activeTab === 'register' && (
                <form onSubmit={handleRegister}>
                  <div className={styles.formGroup}>
                    <label>Full Name</label>
                    <input 
                      type="text" 
                      value={regName} 
                      onChange={(e) => setRegName(e.target.value)} 
                      className={styles.inputField} 
                      placeholder="Sarah Connor"
                      required 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Email Address</label>
                    <input 
                      type="email" 
                      value={regEmail} 
                      onChange={(e) => setRegEmail(e.target.value)} 
                      className={styles.inputField} 
                      placeholder="sarah@clownsupport.org"
                      required 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Password</label>
                    <input 
                      type="password" 
                      value={regPassword} 
                      onChange={(e) => setRegPassword(e.target.value)} 
                      className={styles.inputField} 
                      placeholder="At least 6 characters"
                      required 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Platform Role Selection</label>
                    <select 
                      value={regRole} 
                      onChange={(e: any) => setRegRole(e.target.value)} 
                      className={styles.selectField}
                    >
                      <option value="Donor">Donor (Simulate donations & badges)</option>
                      <option value="Volunteer">Volunteer (Simulate hours logging)</option>
                      <option value="NGO">NGO Organization (Simulate cause management)</option>
                      <option value="Admin">NGO Administrator (Full system audit logs access)</option>
                    </select>
                  </div>
                  <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '0.9rem' }}>
                    {loading ? 'Creating...' : 'Register User'}
                  </button>
                </form>
              )}

              {/* Forgot Password / OTP Form */}
              {activeTab === 'forgot' && (
                <div>
                  {!otpSent ? (
                    <form onSubmit={handleForgotRequest}>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.2rem' }}>
                        Enter your registered email address. The system will simulate sending a 6-digit cryptographic verification code.
                      </p>
                      <div className={styles.formGroup}>
                        <label>Registered Email Address</label>
                        <input 
                          type="email" 
                          value={forgotEmail} 
                          onChange={(e) => setForgotEmail(e.target.value)} 
                          className={styles.inputField} 
                          placeholder="sarah@clownsupport.org"
                          required 
                        />
                      </div>
                      <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '0.9rem' }}>
                        {loading ? 'Generating OTP...' : 'Send OTP Verification Code'}
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleOtpVerify}>
                      <div className={`${styles.alert} ${styles.alertInfo}`}>
                        <span><strong>📧 Simulated OTP Delivered:</strong></span>
                        <span className={styles.alertCodeBlock}>{generatedOtpHint}</span>
                        <span style={{ fontSize: '0.8rem', marginTop: '0.3rem' }}>Copy and paste this code below to bypass SMTP simulation.</span>
                      </div>
                      
                      <div className={styles.formGroup}>
                        <label>Verification Code (6 Digits)</label>
                        <input 
                          type="text" 
                          value={otpCode} 
                          onChange={(e) => setOtpCode(e.target.value)} 
                          className={styles.inputField} 
                          placeholder="e.g. 123456"
                          maxLength={6}
                          required 
                        />
                      </div>
                      <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '0.9rem' }}>
                        {loading ? 'Verifying...' : 'Verify Code & Sign In'}
                      </button>
                      <button 
                        type="button" 
                        onClick={() => { setOtpSent(false); setGeneratedOtpHint(null); }} 
                        className={styles.refreshButton}
                        style={{ marginTop: '1rem' }}
                      >
                        ← Back to Email Request
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          ) : (
            // Logged In Dashboard & Simulations
            <div>
              <div className={styles.userWelcome}>
                <div className={styles.avatarCircle}>
                  {currentUser.name.split(' ').map(n => n[0]).join('')}
                </div>
                <h2>Welcome, {currentUser.name}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{currentUser.email}</p>
                <div className={styles.roleDisplay}>
                  Active User Role: <strong>{currentUser.role}</strong>
                </div>
              </div>

              {simMessage && (
                <div className={`${styles.alert} ${simMessageType === 'success' ? styles.alertSuccess : styles.alertError}`} style={{ marginTop: '1.5rem' }}>
                  {simMessage}
                </div>
              )}

              {/* Dynamic Role Swapping Control */}
              <div className={styles.sandboxControls}>
                <h3>Dynamic Role Assignment (Sandbox Utility)</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '0.8rem' }}>
                  Assign your profile a new database role. Your active JWT claims will not update until you perform a token refresh.
                </p>
                <div className={styles.adminConfigRow}>
                    <select 
                      value={currentUser.role} 
                      onChange={(e: any) => triggerRoleChange(e.target.value)}
                      className={styles.selectField}
                    >
                      <option value="Donor">Donor (Simulate transfers)</option>
                      <option value="Volunteer">Volunteer (Simulate hours)</option>
                      <option value="NGO">NGO (Simulate cause management)</option>
                      <option value="Admin">Admin (Access audit logs)</option>
                    </select>
                </div>
              </div>

              {/* Action Simulations */}
              <div className={styles.sandboxControls}>
                <h3>Simulate Role-Based Actions</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '1.2rem' }}>
                  These actions verify authorization claims contained within your active JWT payload.
                </p>

                <div className={styles.simActionGrid}>
                  <button onClick={runDonorSim} className={`${styles.simBtn} ${styles.simBtnSecondary}`}>
                    💰 Simulate Donor Transfer ($500)
                  </button>
                  <button onClick={runVolunteerSim} className={`${styles.simBtn} ${styles.simBtnSecondary}`}>
                    🤝 Log Volunteer Hours (4.0 Hours)
                  </button>
                  <button onClick={runNgoSim} className={`${styles.simBtn} ${styles.simBtnSecondary}`}>
                    📋 Simulate NGO Cause Management
                  </button>
                </div>
              </div>

              {/* NGO System Audit Logs - RBAC verification */}
              <div className={styles.logsSection}>
                <div className={styles.logsHeader}>
                  <h4>NGO Admin System Logs</h4>
                  <button onClick={fetchAuditLogs} className={styles.fetchLogsBtn}>
                    🔍 Query Audit Database
                  </button>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '0.8rem' }}>
                  Requires active role claim <code>"Admin"</code> in your bearer token.
                </p>

                {logsError && (
                  <div className={`${styles.alert} ${styles.alertError}`} style={{ fontSize: '0.8rem', padding: '0.7rem' }}>
                    ⛔ {logsError} (Requires Admin JWT claim. Verify your token inspector role claim)
                  </div>
                )}

                {adminLogs.length > 0 && (
                  <div className={styles.logsContainer}>
                    {adminLogs.map((log) => (
                      <div key={log.id} className={styles.logRow}>
                        <div className={styles.logMeta}>
                          <span>⏱️ {new Date(log.timestamp).toLocaleTimeString()}</span>
                          <span style={{ fontWeight: 'bold', color: '#6366f1' }}>{log.action}</span>
                        </div>
                        <div className={styles.logContent}>{log.details}</div>
                        <div className={styles.logDetails}>User: {log.email}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <span onClick={handleLogout} className={styles.logoutLink}>
                🚪 Sign Out & Terminate Session
              </span>
            </div>
          )}
        </div>

        {/* Column 2: Live JWT Token Inspector Console */}
        <div>
          <div className={styles.inspectorTitle}>
            <span>🖥️</span> Developer Console & JWT Inspector
          </div>

          <div className={styles.jwtCard}>
            {accessToken ? (
              <div>
                <div className={styles.jwtSectionTitle}>Encoded Access Token (JWT String)</div>
                <div className={styles.jwtTokenBlock}>
                  {accessToken}
                </div>

                <div className={styles.jwtSectionTitle}>Decoded JWT Header</div>
                <div className={styles.jwtJsonBlock}>
                  <span className={styles.keyName}>{"{"}</span><br />
                  &nbsp;&nbsp;<span className={styles.keyName}>"alg"</span>: <span className={styles.valStr}>"{decodedHeader?.alg}"</span>,<br />
                  &nbsp;&nbsp;<span className={styles.keyName}>"typ"</span>: <span className={styles.valStr}>"{decodedHeader?.typ}"</span><br />
                  <span className={styles.keyName}>{"}"}</span>
                </div>

                <div className={styles.jwtSectionTitle}>Decoded JWT Payload (Claims)</div>
                <div className={styles.jwtJsonBlock}>
                  <span className={styles.keyName}>{"{"}</span><br />
                  &nbsp;&nbsp;<span className={styles.keyName}>"sub"</span>: <span className={styles.valStr}>"{decodedPayload?.sub}"</span>,<br />
                  &nbsp;&nbsp;<span className={styles.keyName}>"email"</span>: <span className={styles.valStr}>"{decodedPayload?.email}"</span>,<br />
                  &nbsp;&nbsp;<span className={styles.keyName}>"name"</span>: <span className={styles.valStr}>"{decodedPayload?.name}"</span>,<br />
                  &nbsp;&nbsp;<span className={styles.keyName}>"role"</span>: <span className={styles.valStr} style={{ fontWeight: 'bold' }}>"{decodedPayload?.role}"</span>,<br />
                  &nbsp;&nbsp;<span className={styles.keyName}>"iat"</span>: <span className={styles.valNum}>{decodedPayload?.iat}</span> <span style={{ color: '#64748b' }}>({new Date((decodedPayload?.iat || 0) * 1000).toLocaleTimeString()})</span>,<br />
                  &nbsp;&nbsp;<span className={styles.keyName}>"exp"</span>: <span className={styles.valNum}>{decodedPayload?.exp}</span> <span style={{ color: '#64748b' }}>({new Date((decodedPayload?.exp || 0) * 1000).toLocaleTimeString()})</span><br />
                  <span className={styles.keyName}>{"}"}</span>
                </div>

                <div className={styles.jwtSectionTitle}>Active Refresh Token</div>
                <div className={styles.jwtTokenBlock} style={{ color: '#a78bfa', fontSize: '0.8rem', minHeight: '40px', maxHeight: '70px' }}>
                  {refreshToken}
                </div>

                <div className={styles.expirationRow}>
                  <span>Token Time-To-Live:</span>
                  <span className={styles.timerGlow}>
                    ⏳ {timeLeft !== null ? `${Math.floor(timeLeft / 60)}m ${timeLeft % 60}s` : 'Calculating...'}
                  </span>
                </div>

                <button onClick={triggerTokenRefresh} className={styles.refreshButton}>
                  🔄 Simulate Token Refresh (Rotate Keys)
                </button>
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: '#64748b', padding: '5rem 0' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔑</div>
                <p>No active session found.</p>
                <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>Sign in, register, or simulate OAuth logins to inspect issued JWT payloads and manage cryptographically signed access tokens.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
