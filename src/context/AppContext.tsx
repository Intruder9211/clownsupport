'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Cause {
  id: string;
  name: string;
  category: string;
  description: string;
  raised: number;
  target: number;
  image: string;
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
  unlocked: boolean;
}

export interface Certificate {
  id: string;
  causeName: string;
  amount: number;
  date: string;
  userName: string;
}

interface AppContextProps {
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
  donationDates: string[]; // Dates in YYYY-MM-DD format for heatmap
  donate: (causeId: string, amount: number) => void;
  logVolunteerHours: (hours: number) => void;
  resetState: () => void;
}

const defaultCauses: Cause[] = [
  {
    id: 'yemen-relief',
    name: 'Yemen Food Relief',
    category: 'Food Crisis',
    description: 'Providing life-saving nutrition to displaced families in hunger-affected regions.',
    raised: 8500,
    target: 10000,
    image: '/images/yemen-relief-cutout.png',
  },
  {
    id: 'gaza-medical',
    name: 'Medical Aid in Gaza',
    category: 'Healthcare',
    description: 'Equipping medical clinics with emergency supplies, medicines, and trauma support.',
    raised: 14000,
    target: 20000,
    image: '/images/gaza-medical-cutout.png',
  },
  {
    id: 'school-build',
    name: 'Help Build a School',
    category: 'Education',
    description: 'Constructing safe, sustainable classrooms for rural children.',
    raised: 3000,
    target: 15000,
    image: '/images/school-build-cutout.png',
  },
  {
    id: 'clean-water',
    name: 'Clean Water Initiative',
    category: 'Environment',
    description: 'Installing solar-powered water purification units and wells.',
    raised: 9200,
    target: 12000,
    image: '/images/clean-water-cutout.png',
  },
  {
    id: 'disaster-response',
    name: 'Disaster Response',
    category: 'Emergency',
    description: 'Providing emergency shelter, blanketing, and food kits immediately after disasters.',
    raised: 45000,
    target: 50000,
    image: '/images/disaster-response-cutout.png',
  },
];

const defaultBadges: Badge[] = [
  {
    id: 'first-donor',
    title: 'First Donor',
    description: 'Unlocked by completing your first donation to any cause.',
    icon: '💖',
    unlocked: true,
  },
  {
    id: 'super-volunteer',
    title: 'Super Volunteer',
    description: 'Unlocked by logging 10+ hours of community volunteer work.',
    icon: '🤝',
    unlocked: false,
  },
  {
    id: 'community-champion',
    title: 'Community Champion',
    description: 'Unlocked by reaching 1,500+ total impact points.',
    icon: '👑',
    unlocked: false,
  },
];

const defaultTransactions: Transaction[] = [
  { id: 'tx-1', causeName: 'Yemen Food Relief', amount: 150, date: '2026-05-15', pointsGained: 150 },
  { id: 'tx-2', causeName: 'Clean Water Initiative', amount: 200, date: '2026-05-28', pointsGained: 200 },
  { id: 'tx-3', causeName: 'Medical Aid in Gaza', amount: 900, date: '2026-06-10', pointsGained: 900 },
];

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userName, setUserName] = useState('Sarah Connor');
  const [totalDonated, setTotalDonated] = useState(1250);
  const [volunteeredHours, setVolunteeredHours] = useState(8);
  const [points, setPoints] = useState(1250); // Starting points match original donations
  const [causes, setCauses] = useState<Cause[]>(defaultCauses);
  const [transactions, setTransactions] = useState<Transaction[]>(defaultTransactions);
  const [badges, setBadges] = useState<Badge[]>(defaultBadges);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [donationDates, setDonationDates] = useState<string[]>([
    '2026-05-15',
    '2026-05-28',
    '2026-06-10',
  ]);

  // Load from LocalStorage
  useEffect(() => {
    const savedName = localStorage.getItem('hc_user_name');
    const savedDonated = localStorage.getItem('hc_total_donated');
    const savedHours = localStorage.getItem('hc_volunteered_hours');
    const savedPoints = localStorage.getItem('hc_points');
    const savedCauses = localStorage.getItem('hc_causes');
    const savedTx = localStorage.getItem('hc_transactions');
    const savedBadges = localStorage.getItem('hc_badges');
    const savedCertificates = localStorage.getItem('hc_certificates');
    const savedDates = localStorage.getItem('hc_donation_dates');

    if (savedName) setUserName(savedName);
    if (savedDonated) setTotalDonated(Number(savedDonated));
    if (savedHours) setVolunteeredHours(Number(savedHours));
    if (savedPoints) setPoints(Number(savedPoints));
    if (savedCauses) setCauses(JSON.parse(savedCauses));
    if (savedTx) setTransactions(JSON.parse(savedTx));
    if (savedBadges) setBadges(JSON.parse(savedBadges));
    if (savedCertificates) setCertificates(JSON.parse(savedCertificates));
    if (savedDates) setDonationDates(JSON.parse(savedDates));
  }, []);

  // Save to LocalStorage
  const saveToStorage = (
    name: string,
    donated: number,
    hours: number,
    pts: number,
    updatedCauses: Cause[],
    updatedTx: Transaction[],
    updatedBadges: Badge[],
    updatedCerts: Certificate[],
    updatedDates: string[]
  ) => {
    localStorage.setItem('hc_user_name', name);
    localStorage.setItem('hc_total_donated', donated.toString());
    localStorage.setItem('hc_volunteered_hours', hours.toString());
    localStorage.setItem('hc_points', pts.toString());
    localStorage.setItem('hc_causes', JSON.stringify(updatedCauses));
    localStorage.setItem('hc_transactions', JSON.stringify(updatedTx));
    localStorage.setItem('hc_badges', JSON.stringify(updatedBadges));
    localStorage.setItem('hc_certificates', JSON.stringify(updatedCerts));
    localStorage.setItem('hc_donation_dates', JSON.stringify(updatedDates));
  };

  const donate = (causeId: string, amount: number) => {
    if (amount <= 0) return;

    // 1. Update Causes raised amount
    const updatedCauses = causes.map((cause) => {
      if (cause.id === causeId) {
        return { ...cause, raised: cause.raised + amount };
      }
      return cause;
    });

    // 2. Add transaction history
    const today = new Date().toISOString().split('T')[0];
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      causeName: causes.find((c) => c.id === causeId)?.name || 'General Donation',
      amount,
      date: today,
      pointsGained: amount, // 1 point per dollar
    };
    const updatedTx = [newTx, ...transactions];

    // 3. Update core metrics
    const newDonatedTotal = totalDonated + amount;
    const newPointsTotal = points + amount;

    // 4. Update donation heatmap dates (add today if not present)
    const updatedDates = donationDates.includes(today)
      ? donationDates
      : [...donationDates, today];

    // 5. Update Badges
    const updatedBadges = badges.map((badge) => {
      if (badge.id === 'first-donor') {
        return { ...badge, unlocked: true };
      }
      if (badge.id === 'community-champion' && newPointsTotal >= 1500) {
        return { ...badge, unlocked: true };
      }
      return badge;
    });

    // 6. Generate Certificate
    const newCert: Certificate = {
      id: `cert-${Date.now()}`,
      causeName: causes.find((c) => c.id === causeId)?.name || 'General Donation',
      amount,
      date: today,
      userName,
    };
    const updatedCerts = [newCert, ...certificates];

    // Set States
    setCauses(updatedCauses);
    setTransactions(updatedTx);
    setTotalDonated(newDonatedTotal);
    setPoints(newPointsTotal);
    setDonationDates(updatedDates);
    setBadges(updatedBadges);
    setCertificates(updatedCerts);

    // Save
    saveToStorage(
      userName,
      newDonatedTotal,
      volunteeredHours,
      newPointsTotal,
      updatedCauses,
      updatedTx,
      updatedBadges,
      updatedCerts,
      updatedDates
    );
  };

  const logVolunteerHours = (hours: number) => {
    if (hours <= 0) return;

    const newHours = volunteeredHours + hours;
    const pointsEarned = hours * 50; // 50 points per hour
    const newPointsTotal = points + pointsEarned;
    const today = new Date().toISOString().split('T')[0];
    const updatedDates = donationDates.includes(today)
      ? donationDates
      : [...donationDates, today];

    // Update Badges
    const updatedBadges = badges.map((badge) => {
      if (badge.id === 'super-volunteer' && newHours >= 10) {
        return { ...badge, unlocked: true };
      }
      if (badge.id === 'community-champion' && newPointsTotal >= 1500) {
        return { ...badge, unlocked: true };
      }
      return badge;
    });

    setVolunteeredHours(newHours);
    setPoints(newPointsTotal);
    setDonationDates(updatedDates);
    setBadges(updatedBadges);

    saveToStorage(
      userName,
      totalDonated,
      newHours,
      newPointsTotal,
      causes,
      transactions,
      updatedBadges,
      certificates,
      updatedDates
    );
  };

  const resetState = () => {
    setUserName('Sarah Connor');
    setTotalDonated(1250);
    setVolunteeredHours(8);
    setPoints(1250);
    setCauses(defaultCauses);
    setTransactions(defaultTransactions);
    setBadges(defaultBadges);
    setCertificates([]);
    setDonationDates(['2026-05-15', '2026-05-28', '2026-06-10']);

    saveToStorage(
      'Sarah Connor',
      1250,
      8,
      1250,
      defaultCauses,
      defaultTransactions,
      defaultBadges,
      [],
      ['2026-05-15', '2026-05-28', '2026-06-10']
    );
  };

  // Find unique projects supported
  const supportedProjectsCount = new Set(transactions.map((tx) => tx.causeName)).size;

  return (
    <AppContext.Provider
      value={{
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
