import { NextResponse } from 'next/server';
import { readDb, writeDb, getUserByEmail, hashPassword, logAction, RefreshToken } from '@/lib/db';
import { signJwt } from '@/lib/jwt';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const user = getUserByEmail(email);
    if (!user) {
      logAction(email, 'LOGIN_FAILED', 'User not found');
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const inputHash = hashPassword(password, user.salt);
    if (inputHash !== user.passwordHash) {
      logAction(email, 'LOGIN_FAILED', 'Incorrect password', user.id);
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    // Sign Access Token (valid for 15 minutes / 900 seconds)
    const accessToken = signJwt({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }, 900);

    // Generate Refresh Token (valid for 7 days)
    const refreshTokenValue = crypto.randomBytes(40).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const newRefreshToken: RefreshToken = {
      token: refreshTokenValue,
      userId: user.id,
      expiresAt: expiresAt.toISOString()
    };

    const db = readDb();
    db.refreshTokens.push(newRefreshToken);
    writeDb(db);

    logAction(user.email, 'LOGIN_SUCCESS', 'Logged in successfully', user.id);

    return NextResponse.json({
      success: true,
      accessToken,
      refreshToken: refreshTokenValue,
      expiresIn: 900,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error: any) {
    console.error('Login API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
