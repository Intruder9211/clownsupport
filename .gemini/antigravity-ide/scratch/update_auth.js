const fs = require('fs');
const path = require('path');

const filePath = path.join(process.cwd(), 'src', 'app', 'auth', 'page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// Find the start of the AuthPortal component
const portalStart = content.indexOf('export default function AuthPortal() {');

// Find the start of the main return statement of AuthPortal
const returnMatch = content.match(/\s+return\s*\(\r?\n?\s*<div\s+className=\{\s*styles\.container\s*\}/);

if (portalStart === -1 || !returnMatch) {
  console.error("Could not find start/end of AuthPortal");
  process.exit(1);
}

const returnStart = returnMatch.index;

const replacement = `export default function AuthPortal() {
  const { user, token, login, register, logout, setUserName } = useApp();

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

  // Sync tab with query parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab') as any;
    if (tab && ['login', 'register', 'forgot'].includes(tab)) {
      setActiveTab(tab);
    }
  }, []);

  // Sync AppContext session details with sandbox state
  useEffect(() => {
    if (token && user) {
      setAccessToken(token);
      setRefreshToken(localStorage.getItem('cs_refresh_token'));
      setCurrentUser(user);
      decodeTokenParts(token);
    } else {
      setAccessToken(null);
      setRefreshToken(null);
      setCurrentUser(null);
      setDecodedHeader(null);
      setDecodedPayload(null);
      setTimeLeft(null);
    }
  }, [token, user]);

  // Parse JWT parts
  const decodeTokenParts = (token: string) => {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return;
      
      const headerDec = JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/')));
      const payloadDec = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      
      setDecodedHeader(headerDec);
      setDecodedPayload(payloadDec);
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
          logout();
          setErrorMsg('Access token has expired. Please log in again.');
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
    logout();
    setSuccessMsg('Logged out successfully.');
    setErrorMsg(null);
    setAdminLogs([]);
    setAdminUsers([]);
    setLogsError(null);
    setSimMessage(null);
  };

  // Form Submit Handlers using AppContext
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const res = await register(regName, regEmail, regPassword, regRole);
    if (!res.success) {
      setErrorMsg(res.error || 'Failed to register.');
      setLoading(false);
    } else {
      setSuccessMsg('Registered and logged in successfully!');
      setLoading(false);
      // Clear fields
      setRegName('');
      setRegEmail('');
      setRegPassword('');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const res = await login(loginEmail, loginPassword);
    if (!res.success) {
      setErrorMsg(res.error || 'Invalid credentials.');
      setLoading(false);
    } else {
      setSuccessMsg('Signed in successfully!');
      setLoading(false);
      setLoginPassword('');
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
        setSuccessMsg(\`Simulated OTP generated! Check screen hint to verify.\`);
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
        localStorage.setItem('cs_access_token', data.accessToken);
        localStorage.setItem('cs_refresh_token', data.refreshToken);
        window.location.reload();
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
        localStorage.setItem('cs_access_token', data.accessToken);
        localStorage.setItem('cs_refresh_token', data.refreshToken);
        window.location.reload();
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
        handleLogout();
      } else {
        localStorage.setItem('cs_access_token', data.accessToken);
        localStorage.setItem('cs_refresh_token', data.refreshToken);
        window.location.reload();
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
          'Authorization': \`Bearer \${accessToken}\`
        },
        body: JSON.stringify({ newRole })
      });
      const data = await res.json();

      if (!res.ok) {
        setSimMessage(data.error || 'Failed to update role.');
        setSimMessageType('error');
      } else {
        setSimMessage(\`Server updated role to \${newRole}. Note: Your current JWT payload still holds your old role. Click "Simulate Token Refresh" to issue a new token reflecting your updated role!\`);
        setSimMessageType('success');
        window.location.reload();
      }
    } catch (e) {
      setSimMessage('Failed to update role on server.');
      setSimMessageType('error');
    }
  };

  const fetchAuditLogs = async () => {
    if (!accessToken) return;
    setLogsError(null);
    setAdminLogs([]);
    setAdminUsers([]);

    try {
      const res = await fetch('/api/auth/role', {
        method: 'GET',
        headers: {
          'Authorization': \`Bearer \${accessToken}\`
        }
      });
      const data = await res.json();

      if (!res.ok) {
        setLogsError(\`HTTP \${res.status}: \${data.error || 'Forbidden'}\`);
      } else {
        setAdminLogs(data.logs);
        setAdminUsers(data.users);
      }
    } catch (e) {
      setLogsError('Network error while requesting system logs.');
    }
  };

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
      setSimMessage('Simulation Success: Logged volunteer hours inside the field community system.');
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

  `;

const before = content.substring(0, portalStart);
const after = content.substring(returnStart);
const finalContent = before + replacement + after;

fs.writeFileSync(filePath, finalContent, 'utf8');
console.log("Successfully updated auth/page.tsx with regex pattern");
