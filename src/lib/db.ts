import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';

// Types matching Prisma schemas
export interface User {
  id: string;
  email: string;
  passwordHash: string;
  salt: string;
  name: string;
  role: 'Donor' | 'Volunteer' | 'Admin' | 'NGO';
  createdAt: string;
  updatedAt: string;
  
  // Metrics
  totalDonations: number;
  volunteerHours: number;
  campaignsSupported: number;
  impactScore: number;
  xp: number;
  level: number;
  profileAvatar?: string | null;
}

export interface NGOVerification {
  id: string;
  userId: string;
  ngoName: string;
  registrationId: string;
  status: string; // Pending, Approved, Rejected
  documentUrl?: string | null;
  verifiedAt?: string | null;
  createdAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  category: string;
  description: string;
  target: number;
  raised: number;
  image: string;
  creatorId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface Donation {
  id: string;
  amount: number;
  transactionId: string;
  paymentMethod: string;
  status: string;
  receiptUrl?: string | null;
  certificateId?: string | null;
  campaignId: string;
  userId: string;
  createdAt: string;
}

export interface VolunteerLog {
  id: string;
  userId: string;
  activityName: string;
  hours: number;
  date: string;
  status: string;
  createdAt: string;
}

export interface Certificate {
  id: string;
  certificateId: string;
  causeName: string;
  amount: number;
  date: string;
  userId: string;
  userName: string;
  qrCodeUrl?: string | null;
  createdAt: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string;
  userId: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string;
  userId: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId?: string | null;
  email: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface ContributionHeatmap {
  id: string;
  userId: string;
  date: string;
  count: number;
  createdAt: string;
}

export interface OtpEntry {
  email: string;
  code: string;
  expiresAt: string;
}

export interface RefreshToken {
  token: string;
  userId: string;
  expiresAt: string;
}

export interface DatabaseSchema {
  users: User[];
  ngoVerifications: NGOVerification[];
  campaigns: Campaign[];
  donations: Donation[];
  volunteerLogs: VolunteerLog[];
  certificates: Certificate[];
  badges: Badge[];
  achievements: Achievement[];
  notifications: Notification[];
  auditLogs: AuditLog[];
  contributionHeatmaps: ContributionHeatmap[];
  otps: OtpEntry[];
  refreshTokens: RefreshToken[];
}

const DB_FILE = path.join(process.cwd(), 'src', 'data', 'db.json');

// Ensure database directory exists
function ensureDirExists(filePath: string) {
  const dirname = path.dirname(filePath);
  if (!fs.existsSync(dirname)) {
    fs.mkdirSync(dirname, { recursive: true });
  }
}

// Default initial database seed
function getInitialDb(): DatabaseSchema {
  const adminSalt = crypto.randomBytes(16).toString('hex');
  const adminHash = crypto.createHmac('sha256', adminSalt).update('AdminPass123!').digest('hex');
  
  const defaultDonorSalt = crypto.randomBytes(16).toString('hex');
  const defaultDonorHash = crypto.createHmac('sha256', defaultDonorSalt).update('DonorPass123!').digest('hex');

  const defaultNgoSalt = crypto.randomBytes(16).toString('hex');
  const defaultNgoHash = crypto.createHmac('sha256', defaultNgoSalt).update('NgoPass123!').digest('hex');

  const defaultVolunteerSalt = crypto.randomBytes(16).toString('hex');
  const defaultVolunteerHash = crypto.createHmac('sha256', defaultVolunteerSalt).update('VolunteerPass123!').digest('hex');

  const nowStr = new Date().toISOString();
  
  const initialCauses: Campaign[] = [
    {
      id: 'yemen-relief',
      name: 'Yemen Food Relief',
      category: 'Food Crisis',
      description: 'Providing life-saving nutrition to displaced families in hunger-affected regions.',
      raised: 705500, // INR ₹
      target: 830000,
      image: '/images/yemen-relief-cutout.png',
      creatorId: 'user-ngo-1',
      status: 'Active',
      createdAt: nowStr,
      updatedAt: nowStr
    },
    {
      id: 'gaza-medical',
      name: 'Medical Aid in Gaza',
      category: 'Healthcare',
      description: 'Equipping medical clinics with emergency supplies, medicines, and trauma support.',
      raised: 1162000, // INR ₹
      target: 1660000,
      image: '/images/gaza-medical-cutout.png',
      creatorId: 'user-ngo-1',
      status: 'Active',
      createdAt: nowStr,
      updatedAt: nowStr
    },
    {
      id: 'school-build',
      name: 'Help Build a School',
      category: 'Education',
      description: 'Constructing safe, sustainable classrooms for rural children.',
      raised: 249000, // INR ₹
      target: 1245000,
      image: '/images/school-build-cutout.png',
      creatorId: 'user-ngo-1',
      status: 'Active',
      createdAt: nowStr,
      updatedAt: nowStr
    },
    {
      id: 'clean-water',
      name: 'Clean Water Initiative',
      category: 'Environment',
      description: 'Installing solar-powered water purification units and wells.',
      raised: 763600, // INR ₹
      target: 996000,
      image: '/images/clean-water-cutout.png',
      creatorId: 'user-ngo-1',
      status: 'Active',
      createdAt: nowStr,
      updatedAt: nowStr
    },
    {
      id: 'disaster-response',
      name: 'Disaster Response',
      category: 'Emergency',
      description: 'Providing emergency shelter, blanketing, and food kits immediately after disasters.',
      raised: 3735000, // INR ₹
      target: 4150000,
      image: '/images/disaster-response-cutout.png',
      creatorId: 'user-ngo-1',
      status: 'Active',
      createdAt: nowStr,
      updatedAt: nowStr
    }
  ];

  return {
    users: [
      {
        id: 'user-admin-1',
        email: 'admin@clownsupport.org',
        passwordHash: adminHash,
        salt: adminSalt,
        name: 'System Administrator',
        role: 'Admin',
        createdAt: nowStr,
        updatedAt: nowStr,
        totalDonations: 0,
        volunteerHours: 0,
        campaignsSupported: 0,
        impactScore: 0,
        xp: 0,
        level: 1,
        profileAvatar: null
      },
      {
        id: 'user-donor-1',
        email: 'sarah@clownsupport.org',
        passwordHash: defaultDonorHash,
        salt: defaultDonorSalt,
        name: 'Sarah Connor',
        role: 'Donor',
        createdAt: nowStr,
        updatedAt: nowStr,
        totalDonations: 103750, // ₹1,03,750 (~$1250)
        volunteerHours: 8,
        campaignsSupported: 3,
        impactScore: 104150, // 103750 + 8*50
        xp: 104150,
        level: 105,
        profileAvatar: null
      },
      {
        id: 'user-ngo-1',
        email: 'ngo@clownsupport.org',
        passwordHash: defaultNgoHash,
        salt: defaultNgoSalt,
        name: 'Save Lives NGO',
        role: 'NGO',
        createdAt: nowStr,
        updatedAt: nowStr,
        totalDonations: 0,
        volunteerHours: 0,
        campaignsSupported: 0,
        impactScore: 0,
        xp: 0,
        level: 1,
        profileAvatar: null
      },
      {
        id: 'user-volunteer-1',
        email: 'volunteer@clownsupport.org',
        passwordHash: defaultVolunteerHash,
        salt: defaultVolunteerSalt,
        name: 'Aarav Sharma',
        role: 'Volunteer',
        createdAt: nowStr,
        updatedAt: nowStr,
        totalDonations: 0,
        volunteerHours: 15,
        campaignsSupported: 0,
        impactScore: 750, // 15*50
        xp: 750,
        level: 1,
        profileAvatar: null
      }
    ],
    ngoVerifications: [
      {
        id: 'ver-1',
        userId: 'user-ngo-1',
        ngoName: 'Save Lives NGO',
        registrationId: 'NGO-IND-2026-X992',
        status: 'Approved',
        verifiedAt: nowStr,
        createdAt: nowStr
      }
    ],
    campaigns: initialCauses,
    donations: [
      { id: 'tx-1', amount: 12450, transactionId: 'TXN-UPI-992381283', paymentMethod: 'UPI', status: 'Success', certificateId: 'cert-tx-1', campaignId: 'yemen-relief', userId: 'user-donor-1', createdAt: '2026-05-15T12:00:00Z' },
      { id: 'tx-2', amount: 16600, transactionId: 'TXN-RPY-884102931', paymentMethod: 'Razorpay', status: 'Success', certificateId: 'cert-tx-2', campaignId: 'clean-water', userId: 'user-donor-1', createdAt: '2026-05-28T14:30:00Z' },
      { id: 'tx-3', amount: 74700, transactionId: 'TXN-PP-773129841', paymentMethod: 'PhonePe', status: 'Success', certificateId: 'cert-tx-3', campaignId: 'gaza-medical', userId: 'user-donor-1', createdAt: '2026-06-10T16:45:00Z' }
    ],
    volunteerLogs: [
      { id: 'vol-1', userId: 'user-donor-1', activityName: 'Food packaging distribution drive', hours: 5, date: '2026-05-20', status: 'Approved', createdAt: '2026-05-20T17:00:00Z' },
      { id: 'vol-2', userId: 'user-donor-1', activityName: 'Translation of medical documents', hours: 3, date: '2026-06-05', status: 'Approved', createdAt: '2026-06-05T17:00:00Z' },
      { id: 'vol-3', userId: 'user-volunteer-1', activityName: 'Blood drive organization', hours: 15, date: '2026-06-25', status: 'Approved', createdAt: '2026-06-25T18:00:00Z' }
    ],
    certificates: [
      { id: 'cert-tx-1', certificateId: 'CERT-YMN-88329', causeName: 'Yemen Food Relief', amount: 12450, date: '2026-05-15', userId: 'user-donor-1', userName: 'Sarah Connor', qrCodeUrl: 'https://clownsupport.org/api/certificates/verify/CERT-YMN-88329', createdAt: '2026-05-15T12:00:00Z' },
      { id: 'cert-tx-2', certificateId: 'CERT-WAT-90412', causeName: 'Clean Water Initiative', amount: 16600, date: '2026-05-28', userId: 'user-donor-1', userName: 'Sarah Connor', qrCodeUrl: 'https://clownsupport.org/api/certificates/verify/CERT-WAT-90412', createdAt: '2026-05-28T14:30:00Z' },
      { id: 'cert-tx-3', certificateId: 'CERT-GZA-33129', causeName: 'Medical Aid in Gaza', amount: 74700, date: '2026-06-10', userId: 'user-donor-1', userName: 'Sarah Connor', qrCodeUrl: 'https://clownsupport.org/api/certificates/verify/CERT-GZA-33129', createdAt: '2026-06-10T16:45:00Z' }
    ],
    badges: [
      { id: 'badge-1', title: 'First Donor', description: 'Unlocked by completing your first donation to any cause.', icon: '💖', unlockedAt: '2026-05-15T12:00:00Z', userId: 'user-donor-1' },
      { id: 'badge-2', title: 'Super Volunteer', description: 'Unlocked by logging 10+ hours of community volunteer work.', icon: '🤝', unlockedAt: '2026-06-25T18:00:00Z', userId: 'user-volunteer-1' }
    ],
    achievements: [
      { id: 'ach-1', title: 'Generous Spirit', description: 'Contributed over ₹10,000 to humanitarian aid.', icon: '🌱', unlockedAt: '2026-05-15T12:00:00Z', userId: 'user-donor-1' },
      { id: 'ach-2', title: 'Impact Pioneer', description: 'Earned 100,000+ total impact points.', icon: '👑', unlockedAt: '2026-06-10T16:45:00Z', userId: 'user-donor-1' }
    ],
    notifications: [
      { id: 'not-1', userId: 'user-donor-1', message: 'Welcome to ClownSupport! Earn points and badges by supporting causes.', isRead: true, createdAt: '2026-05-15T09:00:00Z' },
      { id: 'not-2', userId: 'user-donor-1', message: 'Your donation of ₹74,700 was verified successfully! Certificate CERT-GZA-33129 generated.', isRead: false, createdAt: '2026-06-10T16:46:00Z' }
    ],
    auditLogs: [
      { id: 'log-1', timestamp: nowStr, email: 'system', action: 'DB_INIT', details: 'Database initialized with seed users and Indian Rupee campaigns' }
    ],
    contributionHeatmaps: [
      { id: 'heat-1', userId: 'user-donor-1', date: '2026-05-15', count: 1, createdAt: '2026-05-15T12:00:00Z' },
      { id: 'heat-2', userId: 'user-donor-1', date: '2026-05-20', count: 1, createdAt: '2026-05-20T17:00:00Z' },
      { id: 'heat-3', userId: 'user-donor-1', date: '2026-05-28', count: 1, createdAt: '2026-05-28T14:30:00Z' },
      { id: 'heat-4', userId: 'user-donor-1', date: '2026-06-05', count: 1, createdAt: '2026-06-05T17:00:00Z' },
      { id: 'heat-5', userId: 'user-donor-1', date: '2026-06-10', count: 1, createdAt: '2026-06-10T16:45:00Z' },
      { id: 'heat-6', userId: 'user-volunteer-1', date: '2026-06-25', count: 1, createdAt: '2026-06-25T18:00:00Z' }
    ],
    otps: [],
    refreshTokens: []
  };
}

export function readDb(): DatabaseSchema {
  try {
    ensureDirExists(DB_FILE);
    if (!fs.existsSync(DB_FILE)) {
      const initial = getInitialDb();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const content = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(content) as DatabaseSchema;
  } catch (e) {
    console.error('Error reading JSON db', e);
    return getInitialDb();
  }
}

export function writeDb(db: DatabaseSchema) {
  try {
    ensureDirExists(DB_FILE);
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch (e) {
    console.error('Error writing JSON db', e);
  }
}

// ----------------------------------------------------
// Dynamic Prisma / Fallback Implementation
// ----------------------------------------------------
let prismaInstance: PrismaClient | null = null;

async function getPrisma() {
  if (process.env.DATABASE_URL) {
    if (!prismaInstance) {
      try {
        prismaInstance = new PrismaClient();
      } catch (err) {
        console.warn("Failed to load @prisma/client, using local JSON fallback");
      }
    }
  }
  return prismaInstance;
}

// HASH & OTP helpers (Always run locally)
export function hashPassword(password: string, salt: string): string {
  return crypto.createHmac('sha256', salt).update(password).digest('hex');
}

export function generateSalt(): string {
  return crypto.randomBytes(16).toString('hex');
}

export function generateOtp(): string {
  return Math.floor(100000 + crypto.randomInt(900000)).toString();
}

// Unified Database CRUD API

// USERS
export async function getUserByEmail(email: string): Promise<User | undefined> {
  const p = await getPrisma();
  if (p) {
    const u = await p.user.findUnique({ where: { email: email.toLowerCase() } });
    return u || undefined;
  }
  const db = readDb();
  return db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
}

export async function getUserById(id: string): Promise<User | undefined> {
  const p = await getPrisma();
  if (p) {
    const u = await p.user.findUnique({ where: { id } });
    return u || undefined;
  }
  const db = readDb();
  return db.users.find(u => u.id === id);
}

export async function createUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
  const p = await getPrisma();
  const id = 'user-' + Math.random().toString(36).substr(2, 9);
  const now = new Date().toISOString();
  const newUser: User = {
    id,
    ...user,
    createdAt: now,
    updatedAt: now
  };
  
  if (p) {
    return await p.user.create({
      data: {
        id,
        email: user.email,
        passwordHash: user.passwordHash,
        salt: user.salt,
        name: user.name,
        role: user.role,
        totalDonations: user.totalDonations,
        volunteerHours: user.volunteerHours,
        campaignsSupported: user.campaignsSupported,
        impactScore: user.impactScore,
        xp: user.xp,
        level: user.level,
        profileAvatar: user.profileAvatar
      }
    });
  }
  
  const db = readDb();
  db.users.push(newUser);
  writeDb(db);
  return newUser;
}

export async function updateUser(id: string, updates: Partial<User>): Promise<User | null> {
  const p = await getPrisma();
  if (p) {
    return await p.user.update({
      where: { id },
      data: updates
    });
  }
  
  const db = readDb();
  const idx = db.users.findIndex(u => u.id === id);
  if (idx === -1) return null;
  
  db.users[idx] = {
    ...db.users[idx],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  writeDb(db);
  return db.users[idx];
}

// CAMPAIGNS
export async function getCampaigns(): Promise<Campaign[]> {
  const p = await getPrisma();
  if (p) {
    return await p.campaign.findMany({ orderBy: { createdAt: 'desc' } });
  }
  const db = readDb();
  return db.campaigns;
}

export async function getCampaignById(id: string): Promise<Campaign | undefined> {
  const p = await getPrisma();
  if (p) {
    const c = await p.campaign.findUnique({ where: { id } });
    return c || undefined;
  }
  const db = readDb();
  return db.campaigns.find(c => c.id === id);
}

export async function createCampaign(campaign: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt'>): Promise<Campaign> {
  const p = await getPrisma();
  const id = 'camp-' + Math.random().toString(36).substr(2, 9);
  const now = new Date().toISOString();
  const newCamp: Campaign = {
    id,
    ...campaign,
    createdAt: now,
    updatedAt: now
  };
  
  if (p) {
    return await p.campaign.create({
      data: {
        id,
        name: campaign.name,
        category: campaign.category,
        description: campaign.description,
        target: campaign.target,
        raised: campaign.raised,
        image: campaign.image,
        creatorId: campaign.creatorId,
        status: campaign.status
      }
    });
  }
  
  const db = readDb();
  db.campaigns.unshift(newCamp);
  writeDb(db);
  return newCamp;
}

export async function updateCampaignRaised(campaignId: string, amount: number): Promise<Campaign | null> {
  const p = await getPrisma();
  if (p) {
    return await p.campaign.update({
      where: { id: campaignId },
      data: { raised: { increment: amount } }
    });
  }
  
  const db = readDb();
  const idx = db.campaigns.findIndex(c => c.id === campaignId);
  if (idx === -1) return null;
  db.campaigns[idx].raised += amount;
  db.campaigns[idx].updatedAt = new Date().toISOString();
  writeDb(db);
  return db.campaigns[idx];
}

// DONATIONS
export async function createDonation(donation: Omit<Donation, 'id' | 'createdAt'>): Promise<Donation> {
  const p = await getPrisma();
  const id = 'don-' + Math.random().toString(36).substr(2, 9);
  const now = new Date().toISOString();
  const newDon: Donation = {
    id,
    ...donation,
    createdAt: now
  };

  if (p) {
    return await p.donation.create({
      data: {
        id,
        amount: donation.amount,
        transactionId: donation.transactionId,
        paymentMethod: donation.paymentMethod,
        status: donation.status,
        receiptUrl: donation.receiptUrl,
        certificateId: donation.certificateId,
        campaignId: donation.campaignId,
        userId: donation.userId
      }
    });
  }

  const db = readDb();
  db.donations.unshift(newDon);
  writeDb(db);
  return newDon;
}

export async function getDonationsByUserId(userId: string): Promise<Donation[]> {
  const p = await getPrisma();
  if (p) {
    return await p.donation.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }
  const db = readDb();
  return db.donations.filter(d => d.userId === userId);
}

// VOLUNTEER LOGS
export async function createVolunteerLog(log: Omit<VolunteerLog, 'id' | 'createdAt'>): Promise<VolunteerLog> {
  const p = await getPrisma();
  const id = 'vol-log-' + Math.random().toString(36).substr(2, 9);
  const now = new Date().toISOString();
  const newLog: VolunteerLog = {
    id,
    ...log,
    createdAt: now
  };

  if (p) {
    return await p.volunteerLog.create({
      data: {
        id,
        userId: log.userId,
        activityName: log.activityName,
        hours: log.hours,
        date: new Date(log.date),
        status: log.status
      }
    });
  }

  const db = readDb();
  db.volunteerLogs.unshift(newLog);
  writeDb(db);
  return newLog;
}

export async function getVolunteerLogsByUserId(userId: string): Promise<VolunteerLog[]> {
  const p = await getPrisma();
  if (p) {
    const logs = await p.volunteerLog.findMany({ where: { userId }, orderBy: { date: 'desc' } });
    return logs.map((l: any) => ({
      ...l,
      date: l.date.toISOString().split('T')[0],
      createdAt: l.createdAt.toISOString()
    }));
  }
  const db = readDb();
  return db.volunteerLogs.filter(v => v.userId === userId);
}

// CERTIFICATES
export async function createCertificate(cert: Omit<Certificate, 'id' | 'createdAt'>): Promise<Certificate> {
  const p = await getPrisma();
  const id = 'cert-gen-' + Math.random().toString(36).substr(2, 9);
  const now = new Date().toISOString();
  const newCert: Certificate = {
    id,
    ...cert,
    createdAt: now
  };

  if (p) {
    return await p.certificate.create({
      data: {
        id,
        certificateId: cert.certificateId,
        causeName: cert.causeName,
        amount: cert.amount,
        date: new Date(cert.date),
        userId: cert.userId,
        userName: cert.userName,
        qrCodeUrl: cert.qrCodeUrl
      }
    });
  }

  const db = readDb();
  db.certificates.unshift(newCert);
  writeDb(db);
  return newCert;
}

export async function getCertificatesByUserId(userId: string): Promise<Certificate[]> {
  const p = await getPrisma();
  if (p) {
    const certs = await p.certificate.findMany({ where: { userId }, orderBy: { date: 'desc' } });
    return certs.map((c: any) => ({
      ...c,
      date: c.date.toISOString().split('T')[0],
      createdAt: c.createdAt.toISOString()
    }));
  }
  const db = readDb();
  return db.certificates.filter(c => c.userId === userId);
}

export async function getCertificateById(certId: string): Promise<Certificate | undefined> {
  const p = await getPrisma();
  if (p) {
    const c = await p.certificate.findUnique({ where: { certificateId: certId } });
    if (!c) return undefined;
    return {
      ...c,
      date: c.date.toISOString().split('T')[0],
      createdAt: c.createdAt.toISOString()
    };
  }
  const db = readDb();
  return db.certificates.find(c => c.certificateId === certId);
}

// BADGES
export async function createBadge(badge: Omit<Badge, 'id' | 'unlockedAt'>): Promise<Badge> {
  const p = await getPrisma();
  const id = 'badge-' + Math.random().toString(36).substr(2, 9);
  const now = new Date().toISOString();
  const newBadge: Badge = {
    id,
    ...badge,
    unlockedAt: now
  };

  if (p) {
    return await p.badge.create({
      data: {
        id,
        title: badge.title,
        description: badge.description,
        icon: badge.icon,
        userId: badge.userId
      }
    });
  }

  const db = readDb();
  db.badges.push(newBadge);
  writeDb(db);
  return newBadge;
}

export async function getBadgesByUserId(userId: string): Promise<Badge[]> {
  const p = await getPrisma();
  if (p) {
    return await p.badge.findMany({ where: { userId } });
  }
  const db = readDb();
  return db.badges.filter(b => b.userId === userId);
}

// ACHIEVEMENTS
export async function createAchievement(ach: Omit<Achievement, 'id' | 'unlockedAt'>): Promise<Achievement> {
  const p = await getPrisma();
  const id = 'ach-' + Math.random().toString(36).substr(2, 9);
  const now = new Date().toISOString();
  const newAch: Achievement = {
    id,
    ...ach,
    unlockedAt: now
  };

  if (p) {
    return await p.achievement.create({
      data: {
        id,
        title: ach.title,
        description: ach.description,
        icon: ach.icon,
        userId: ach.userId
      }
    });
  }

  const db = readDb();
  db.achievements.push(newAch);
  writeDb(db);
  return newAch;
}

export async function getAchievementsByUserId(userId: string): Promise<Achievement[]> {
  const p = await getPrisma();
  if (p) {
    return await p.achievement.findMany({ where: { userId } });
  }
  const db = readDb();
  return db.achievements.filter(a => a.userId === userId);
}

// NOTIFICATIONS
export async function createNotification(notif: Omit<Notification, 'id' | 'createdAt'>): Promise<Notification> {
  const p = await getPrisma();
  const id = 'notif-' + Math.random().toString(36).substr(2, 9);
  const now = new Date().toISOString();
  const newNotif: Notification = {
    id,
    ...notif,
    createdAt: now
  };

  if (p) {
    return await p.notification.create({
      data: {
        id,
        userId: notif.userId,
        message: notif.message,
        isRead: notif.isRead
      }
    });
  }

  const db = readDb();
  db.notifications.unshift(newNotif);
  writeDb(db);
  return newNotif;
}

export async function getNotificationsByUserId(userId: string): Promise<Notification[]> {
  const p = await getPrisma();
  if (p) {
    return await p.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }
  const db = readDb();
  return db.notifications.filter(n => n.userId === userId);
}

export async function markNotificationsAsRead(userId: string): Promise<void> {
  const p = await getPrisma();
  if (p) {
    await p.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true }
    });
    return;
  }
  const db = readDb();
  db.notifications = db.notifications.map(n => n.userId === userId ? { ...n, isRead: true } : n);
  writeDb(db);
}

// HEATMAPS
export async function createContributionHeatmap(userId: string, date: string): Promise<ContributionHeatmap> {
  const p = await getPrisma();
  const id = 'heat-' + Math.random().toString(36).substr(2, 9);
  const nowStr = new Date().toISOString();
  
  if (p) {
    const existing = await p.contributionHeatmap.findFirst({
      where: { userId, date }
    });
    if (existing) {
      return await p.contributionHeatmap.update({
        where: { id: existing.id },
        data: { count: { increment: 1 } }
      });
    } else {
      return await p.contributionHeatmap.create({
        data: { id, userId, date, count: 1 }
      });
    }
  }

  const db = readDb();
  const entry = db.contributionHeatmaps.find(h => h.userId === userId && h.date === date);
  if (entry) {
    entry.count += 1;
    writeDb(db);
    return entry;
  }
  const newHeat: ContributionHeatmap = {
    id,
    userId,
    date,
    count: 1,
    createdAt: nowStr
  };
  db.contributionHeatmaps.push(newHeat);
  writeDb(db);
  return newHeat;
}

export async function getContributionHeatmapByUserId(userId: string): Promise<ContributionHeatmap[]> {
  const p = await getPrisma();
  if (p) {
    return await p.contributionHeatmap.findMany({ where: { userId } });
  }
  const db = readDb();
  return db.contributionHeatmaps.filter(h => h.userId === userId);
}

// AUDITS
export async function logAction(email: string, action: string, details: string, userId?: string | null): Promise<AuditLog> {
  const p = await getPrisma();
  const id = 'log-' + Math.random().toString(36).substr(2, 9);
  const now = new Date().toISOString();
  const newLog: AuditLog = {
    id,
    userId: userId || null,
    email,
    action,
    details,
    timestamp: now
  };

  if (p) {
    try {
      return await p.activityLog.create({
        data: {
          id,
          userId: userId || undefined,
          email,
          action,
          details
        }
      });
    } catch (e) {
      console.error("Prisma audit write failed, logging locally instead", e);
    }
  }

  const db = readDb();
  db.auditLogs.unshift(newLog);
  if (db.auditLogs.length > 200) {
    db.auditLogs = db.auditLogs.slice(0, 200);
  }
  writeDb(db);
  return newLog;
}

export async function getAuditLogs(): Promise<AuditLog[]> {
  const p = await getPrisma();
  if (p) {
    return await p.activityLog.findMany({ orderBy: { timestamp: 'desc' }, take: 100 });
  }
  const db = readDb();
  return db.auditLogs;
}

// LEADERBOARD
export async function getLeaderboard(): Promise<any[]> {
  const p = await getPrisma();
  if (p) {
    return await p.user.findMany({
      select: {
        id: true,
        name: true,
        role: true,
        impactScore: true,
        xp: true,
        level: true
      },
      orderBy: [
        { impactScore: 'desc' },
        { xp: 'desc' }
      ],
      take: 10
    });
  }
  
  const db = readDb();
  return db.users
    .map(u => ({
      id: u.id,
      name: u.name,
      role: u.role,
      impactScore: u.impactScore,
      xp: u.xp,
      level: u.level
    }))
    .sort((a, b) => b.impactScore !== a.impactScore ? b.impactScore - a.impactScore : b.xp - a.xp)
    .slice(0, 10);
}

// NGO VERIFICATIONS
export async function createNgoVerification(userId: string, ngoName: string, regId: string, docUrl?: string): Promise<NGOVerification> {
  const p = await getPrisma();
  const id = 'ngo-ver-' + Math.random().toString(36).substr(2, 9);
  const now = new Date().toISOString();
  
  const newVer: NGOVerification = {
    id,
    userId,
    ngoName,
    registrationId: regId,
    status: 'Pending',
    documentUrl: docUrl || null,
    createdAt: now
  };

  if (p) {
    return await p.nGOVerification.create({
      data: {
        id,
        userId,
        ngoName,
        registrationId: regId,
        status: 'Pending',
        documentUrl: docUrl
      }
    });
  }

  const db = readDb();
  db.ngoVerifications.push(newVer);
  writeDb(db);
  return newVer;
}

export async function approveNgoVerification(userId: string): Promise<NGOVerification | null> {
  const p = await getPrisma();
  const now = new Date().toISOString();

  if (p) {
    const ver = await p.nGOVerification.update({
      where: { userId },
      data: { status: 'Approved', verifiedAt: new Date() }
    });
    await p.user.update({
      where: { id: userId },
      data: { role: 'NGO' }
    });
    return ver;
  }

  const db = readDb();
  const idx = db.ngoVerifications.findIndex(v => v.userId === userId);
  if (idx === -1) return null;
  db.ngoVerifications[idx].status = 'Approved';
  db.ngoVerifications[idx].verifiedAt = now;
  
  const uIdx = db.users.findIndex(u => u.id === userId);
  if (uIdx !== -1) {
    db.users[uIdx].role = 'NGO';
  }
  
  writeDb(db);
  return db.ngoVerifications[idx];
}

export async function getPendingNgoVerifications(): Promise<NGOVerification[]> {
  const p = await getPrisma();
  if (p) {
    return await p.nGOVerification.findMany({ where: { status: 'Pending' } });
  }
  const db = readDb();
  return db.ngoVerifications.filter(v => v.status === 'Pending');
}

// Dynamic OTP (JSON fallback helper)
export async function getOtp(email: string): Promise<OtpEntry | undefined> {
  const db = readDb();
  return db.otps.find(o => o.email.toLowerCase() === email.toLowerCase());
}

export async function setOtp(email: string, code: string, expiresAt: string): Promise<OtpEntry> {
  const db = readDb();
  db.otps = db.otps.filter(o => o.email.toLowerCase() !== email.toLowerCase());
  const entry = { email: email.toLowerCase(), code, expiresAt };
  db.otps.push(entry);
  writeDb(db);
  return entry;
}

export async function deleteOtp(email: string): Promise<void> {
  const db = readDb();
  db.otps = db.otps.filter(o => o.email.toLowerCase() !== email.toLowerCase());
  writeDb(db);
}

// Refresh Tokens
export async function getRefreshToken(token: string): Promise<RefreshToken | undefined> {
  const db = readDb();
  return db.refreshTokens.find(rt => rt.token === token);
}

export async function createRefreshToken(rt: RefreshToken): Promise<void> {
  const db = readDb();
  db.refreshTokens.push(rt);
  writeDb(db);
}

export async function deleteRefreshToken(token: string): Promise<void> {
  const db = readDb();
  db.refreshTokens = db.refreshTokens.filter(rt => rt.token !== token);
  writeDb(db);
}
