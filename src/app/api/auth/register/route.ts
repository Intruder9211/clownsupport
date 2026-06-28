import { NextResponse } from 'next/server';
import { readDb, writeDb, getUserByEmail, generateSalt, hashPassword, logAction, User } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { name, email, password, role } = await request.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (!['Donor', 'Volunteer', 'Admin', 'NGO'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role selection' }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const salt = generateSalt();
    const passwordHash = hashPassword(password, salt);
    const userId = 'user-' + Math.random().toString(36).substr(2, 9);

    const newUser: User = {
      id: userId,
      name,
      email: email.toLowerCase(),
      passwordHash,
      salt,
      role: role as any,
      createdAt: new Date().toISOString()
    };

    const db = readDb();
    db.users.push(newUser);
    writeDb(db);

    logAction(email, 'REGISTER', `Successfully registered as ${role}`, userId);

    return NextResponse.json({
      success: true,
      message: 'User registered successfully',
      user: { id: userId, name, email, role }
    });
  } catch (error: any) {
    console.error('Registration API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
