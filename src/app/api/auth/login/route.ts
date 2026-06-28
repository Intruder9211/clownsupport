import { NextResponse } from 'next/server';
import { getUserByEmail, hashPassword, logAction, createRefreshToken, RefreshToken } from '@/lib/db';
import { signJwt } from '@/lib/jwt';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const user = await getUserByEmail(email);
    if (!user) {
      await logAction(email, 'LOGIN_FAILED', 'User not found');
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const inputHash = hashPassword(password, user.salt);
    if (inputHash !== user.passwordHash) {
      await logAction(email, 'LOGIN_FAILED', 'Incorrect password', user.id);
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

    await createRefreshToken(newRefreshToken);
    await logAction(user.email, 'LOGIN_SUCCESS', 'Logged in successfully', user.id);

    return NextResponse.json({
      success: true,
      accessToken,
      refreshToken: refreshTokenValue,
      expiresIn: 900,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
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
  } catch (error: any) {
    console.error('Login API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
