import { NextResponse } from 'next/server';
import { readDb, writeDb, getUserByEmail, generateSalt, hashPassword, logAction, User, RefreshToken } from '@/lib/db';
import { signJwt } from '@/lib/jwt';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const { provider } = await request.json();

    if (!provider || !['google', 'github'].includes(provider)) {
      return NextResponse.json({ error: 'Valid OAuth provider (google or github) is required' }, { status: 400 });
    }

    const email = `${provider}.user@clownsupport.org`;
    const name = provider === 'google' ? 'Google Sandbox User' : 'GitHub Sandbox User';
    
    let user = getUserByEmail(email);
    
    // Auto-register user if not present
    if (!user) {
      const salt = generateSalt();
      // Generate a random high-entropy dummy password hash
      const dummyPassword = crypto.randomBytes(32).toString('hex');
      const passwordHash = hashPassword(dummyPassword, salt);
      const userId = 'user-oauth-' + Math.random().toString(36).substr(2, 9);

      user = {
        id: userId,
        name,
        email,
        passwordHash,
        salt,
        role: 'Donor', // default role for social sign-ins
        createdAt: new Date().toISOString()
      };

      const db = readDb();
      db.users.push(user);
      writeDb(db);
      logAction(email, 'OAUTH_REGISTER', `Auto-registered via ${provider} OAuth`, userId);
    }

    // Sign Access Token (valid for 15 minutes / 900 seconds)
    const accessToken = signJwt({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }, 900);

    // Generate Refresh Token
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

    logAction(user.email, 'OAUTH_LOGIN_SUCCESS', `Logged in successfully via ${provider}`, user.id);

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
    console.error('OAuth simulation API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
