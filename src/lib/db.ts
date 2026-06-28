import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const DB_FILE = path.join(process.cwd(), 'src', 'data', 'db.json');

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  role: 'Donor' | 'Volunteer' | 'Admin' | 'NGO';
  createdAt: string;
}

export interface RefreshToken {
  token: string;
  userId: string;
  expiresAt: string;
}

export interface OtpEntry {
  email: string;
  code: string;
  expiresAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId?: string;
  email: string;
  action: string;
  details: string;
}

export interface DatabaseSchema {
  users: User[];
  refreshTokens: RefreshToken[];
  otps: OtpEntry[];
  auditLogs: AuditLog[];
}

// Ensure the directory exists
function ensureDirExists(filePath: string) {
  const dirname = path.dirname(filePath);
  if (!fs.existsSync(dirname)) {
    fs.mkdirSync(dirname, { recursive: true });
  }
}

// Initial seeding of database
function getInitialDb(): DatabaseSchema {
  const adminSalt = crypto.randomBytes(16).toString('hex');
  const adminHash = crypto.createHmac('sha256', adminSalt).update('AdminPass123!').digest('hex');
  
  const defaultDonorSalt = crypto.randomBytes(16).toString('hex');
  const defaultDonorHash = crypto.createHmac('sha256', defaultDonorSalt).update('DonorPass123!').digest('hex');

  return {
    users: [
      {
        id: 'user-admin-1',
        name: 'System Administrator',
        email: 'admin@clownsupport.org',
        passwordHash: adminHash,
        salt: adminSalt,
        role: 'Admin',
        createdAt: new Date().toISOString()
      },
      {
        id: 'user-donor-1',
        name: 'Sarah Connor',
        email: 'sarah@clownsupport.org',
        passwordHash: defaultDonorHash,
        salt: defaultDonorSalt,
        role: 'Donor',
        createdAt: new Date().toISOString()
      }
    ],
    refreshTokens: [],
    otps: [],
    auditLogs: [
      {
        id: 'log-1',
        timestamp: new Date().toISOString(),
        email: 'system',
        action: 'DB_INIT',
        details: 'Database initialized with seed users'
      }
    ]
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
    console.error('Error reading auth db.json', e);
    return getInitialDb();
  }
}

export function writeDb(db: DatabaseSchema) {
  try {
    ensureDirExists(DB_FILE);
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch (e) {
    console.error('Error writing auth db.json', e);
  }
}

// Password helpers
export function hashPassword(password: string, salt: string): string {
  return crypto.createHmac('sha256', salt).update(password).digest('hex');
}

export function generateSalt(): string {
  return crypto.randomBytes(16).toString('hex');
}

export function generateOtp(): string {
  // Generate random 6 digit numeric code
  return Math.floor(100000 + crypto.randomInt(900000)).toString();
}

// Helper query operations
export function getUserByEmail(email: string): User | undefined {
  const db = readDb();
  return db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
}

export function logAction(email: string, action: string, details: string, userId?: string) {
  const db = readDb();
  const newLog: AuditLog = {
    id: 'log-' + Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString(),
    userId,
    email,
    action,
    details
  };
  db.auditLogs.unshift(newLog); // Keep latest logs first
  // Truncate logs to avoid excessive file size (e.g. keep last 200 logs)
  if (db.auditLogs.length > 200) {
    db.auditLogs = db.auditLogs.slice(0, 200);
  }
  writeDb(db);
}
