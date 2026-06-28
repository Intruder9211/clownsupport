'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export interface Cause {
  id: string;
  name: string;
  category: string;
  description: string;
  raised: number;
  target: number;
  image: string;
  creatorId: string;
  status: string;
}

export interface Transaction {
  id: string;
  causeName: string;
  amount: number;
  date: string;
  pointsGained: number;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string;
}

export interface Certificate {
  id: string;
  certificateId: string;
  causeName: string;
  amount: number;
  date: string;
  userName: string;
  qrCodeUrl?: string;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: 'Donor' | 'Volunteer' | 'Admin' | 'NGO';
  totalDonations: number;
  volunteerHours: number;
  campaignsSupported: number;
  impactScore: number;
  xp: number;
  level: number;
  profileAvatar?: string | null;
}

interface AppContextProps {
  user: UserSession | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string, role: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  checkAuth: (redirectPath?: string) => boolean;
  
  // Compatibility State & Metrics (Now bound to authenticated user session)
  userName: string;
  setUserName: (name: string) => void;
  totalDonated: number;
  volunteeredHours: number;
  supportedProjectsCount: number;
  points: number;
  causes: Cause[];
  transactions: Transaction[];
  badges: Badge[];
  certificates: Certificate[];
  donationDates: string[]; // Heatmap dates in YYYY-MM-DD
  
  // Dynamic API Actions
  donate: (causeId: string, amount: number, paymentMethod: string) => Promise<{ success: boolean; error?: string }>;
  logVolunteerHours: (activityName: string, hours: number, date: string) => Promise<{ success: boolean; error?: string }>;
  refreshUserData: () => Promise<void>;
  resetState: () => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();

  // Authentication State
  const [user, setUser] = useState<UserSession | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // App metrics & listings
  const [causes, setCauses] = useState<Cause[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [donationDates, setDonationDates] = useState<string[]>([]);

  // 1. Initialise session and load campaigns
  useEffect(() => {
    const initApp = async () => {
      setLoading(true);
      const storedToken = localStorage.getItem('cs_access_token');
      const storedRefreshToken = localStorage.getItem('cs_refresh_token');

      // Fetch campaigns list (publicly readable)
      await fetchCauses();

      if (storedToken) {
        setToken(storedToken);
        try {
          const res = await fetch('/api/auth/me', {
            headers: { 'Authorization': `Bearer ${storedToken}` }
          });
          const data = await res.json();
          if (res.ok && data.success) {
            setUser(data.user);
            await fetchUserMetrics(storedToken, data.user.id);
          } else {
            // Attempt to refresh if token expired
            if (storedRefreshToken) {
              const refreshRes = await fetch('/api/auth/refresh', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken: storedRefreshToken })
              });
              const refreshData = await refreshRes.json();
              if (refreshRes.ok && refreshData.success) {
                localStorage.setItem('cs_access_token', refreshData.accessToken);
                localStorage.setItem('cs_refresh_token', refreshData.refreshToken);
                setToken(refreshData.accessToken);
                // Try me again
                const meRes = await fetch('/api/auth/me', {
                  headers: { 'Authorization': `Bearer ${refreshData.accessToken}` }
                });
                const meData = await meRes.json();
                if (meRes.ok && meData.success) {
                  setUser(meData.user);
                  await fetchUserMetrics(refreshData.accessToken, meData.user.id);
                }
              } else {
                clearAuthStorage();
              }
            } else {
              clearAuthStorage();
            }
          }
        } catch (e) {
          console.error('Session init error', e);
        }
      }
      setLoading(false);
    };

    initApp();
  }, []);

  const clearAuthStorage = () => {
    localStorage.removeItem('cs_access_token');
    localStorage.removeItem('cs_refresh_token');
    setUser(null);
    setToken(null);
  };

  // Fetch campaigns
  const fetchCauses = async () => {
    try {
      const res = await fetch('/api/campaigns');
      const data = await res.json();
      if (res.ok && data.success) {
        setCauses(data.campaigns);
      }
    } catch (e) {
      console.error('Failed to fetch campaigns', e);
    }
  };

  // Fetch metrics: rewards, donations history, volunteering records, heatmap dates
  const fetchUserMetrics = async (authToken: string, userId: string) => {
    try {
      // 1. Get rewards & certificates
      const rewardsRes = await fetch('/api/rewards', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const rewardsData = await rewardsRes.json();
      if (rewardsRes.ok && rewardsData.success) {
        setBadges(rewardsData.badges);
        setCertificates(rewardsData.certificates);
      }

      // 2. Get donations
      const donRes = await fetch('/api/donations', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const donData = await donRes.json();
      if (donRes.ok && donData.success) {
        const txs: Transaction[] = donData.donations.map((d: any) => ({
          id: d.id,
          causeName: d.campaignId, // Will resolve campaign name dynamically on frontend or keep as is
          amount: d.amount,
          date: d.createdAt.split('T')[0],
          pointsGained: d.amount // 1 point per rupee ₹
        }));
        setTransactions(txs);
        
        // Heatmap dates
        const dates = donData.donations.map((d: any) => d.createdAt.split('T')[0]);
        setDonationDates(Array.from(new Set(dates)) as string[]);
      }

      // 3. Get volunteer logs (to merge into heatmap dates)
      const volRes = await fetch('/api/volunteer', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const volData = await volRes.json();
      if (volRes.ok && volData.success) {
        const volDates = volData.logs.map((l: any) => l.date);
        setDonationDates(prev => Array.from(new Set([...prev, ...volDates])) as string[]);
      }

      // Re-fetch campaigns to make sure raised values are current
      await fetchCauses();
    } catch (e) {
      console.error('Error fetching user metrics', e);
    }
  };

  const refreshUserData = async () => {
    if (token && user) {
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUser(data.user);
        await fetchUserMetrics(token, data.user.id);
      }
    }
  };

  // CHECK AUTH: Redirection helper
  const checkAuth = (redirectPath?: string) => {
    if (!user) {
      const path = redirectPath || pathname || '/';
      router.push(`/auth?redirect=${encodeURIComponent(path)}`);
      return false;
    }
    return true;
  };

  // AUTH ACTIONS
  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      
      if (!res.ok) {
        return { success: false, error: data.error || 'Login failed' };
      }

      localStorage.setItem('cs_access_token', data.accessToken);
      localStorage.setItem('cs_refresh_token', data.refreshToken);
      setToken(data.accessToken);
      setUser(data.user);

      // Fetch user metrics
      await fetchUserMetrics(data.accessToken, data.user.id);

      // Redirect to dashboard (or target path)
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect') || '/dashboard';
      router.push(redirect);

      return { success: true };
    } catch (e) {
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const register = async (name: string, email: string, password: string, role: string) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      });
      const data = await res.json();
      
      if (!res.ok) {
        return { success: false, error: data.error || 'Registration failed' };
      }

      // Automatically sign user in after registration
      return await login(email, password);
    } catch (e) {
      return { success: false, error: 'Network error. Please check your connection.' };
    }
  };

  const logout = () => {
    clearAuthStorage();
    setTransactions([]);
    setBadges([]);
    setCertificates([]);
    setDonationDates([]);
    router.push('/');
  };

  const setUserName = async (name: string) => {
    if (!user || !token) return;
    try {
      const res = await fetch('/api/auth/role', {
        method: 'POST', // Dynamic profile name/role changes
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ newRole: user.role }) // We use dynamic update
      });
      // Updating user locally for UI responsiveness
      setUser(prev => prev ? { ...prev, name } : null);
    } catch (e) {
      console.error(e);
    }
  };

  // PROTECTED CORE ACTIONS
  const donate = async (causeId: string, amount: number, paymentMethod: string) => {
    if (!checkAuth(`/explore`)) {
      return { success: false, error: 'Authentication required' };
    }

    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ campaignId: causeId, amount, paymentMethod })
      });
      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.error || 'Donation failed' };
      }

      // Sync and reload complete state
      await refreshUserData();
      return { success: true };
    } catch (e) {
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const logVolunteerHours = async (activityName: string, hours: number, date: string) => {
    if (!checkAuth(`/dashboard`)) {
      return { success: false, error: 'Authentication required' };
    }

    try {
      const res = await fetch('/api/volunteer', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ activityName, hours, date })
      });
      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to log hours' };
      }

      // Sync and reload complete state
      await refreshUserData();
      return { success: true };
    } catch (e) {
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const resetState = () => {
    // Standard mock sandbox reset
    logout();
  };

  // Binding fallback compatibility variables to user session details
  const userName = user ? user.name : 'Guest';
  const totalDonated = user ? user.totalDonations : 0;
  const volunteeredHours = user ? user.volunteerHours : 0;
  const supportedProjectsCount = user ? user.campaignsSupported : 0;
  const points = user ? user.impactScore : 0;

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        checkAuth,
        userName,
        setUserName,
        totalDonated,
        volunteeredHours,
        supportedProjectsCount,
        points,
        causes,
        transactions,
        badges,
        certificates,
        donationDates,
        donate,
        logVolunteerHours,
        refreshUserData,
        resetState,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
