import { NextResponse } from 'next/server';
import { getUserByEmail, createUser, generateSalt, hashPassword, logAction } from '@/lib/db';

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
    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const salt = generateSalt();
    const passwordHash = hashPassword(password, salt);

    // Baseline stats as requested by the user:
    // ₹0 total donations, 0 volunteer hours, 0 campaigns supported, 0 impact score, 0 XP, Level 1
    const newUser = await createUser({
      email: email.toLowerCase(),
      passwordHash,
      salt,
      name,
      role: role as any,
      totalDonations: 0.0,
      volunteerHours: 0.0,
      campaignsSupported: 0,
      impactScore: 0,
      xp: 0,
      level: 1,
      profileAvatar: null
    });

    await logAction(email, 'REGISTER', `Successfully registered as ${role}`, newUser.id);

    return NextResponse.json({
      success: true,
      message: 'User registered successfully',
      user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
    });
  } catch (error: any) {
    console.error('Registration API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
