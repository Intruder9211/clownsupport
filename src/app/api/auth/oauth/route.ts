import { NextResponse } from 'next/server';
import { getUserByEmail, createUser, generateSalt, hashPassword, logAction, createRefreshToken, RefreshToken } from '@/lib/db';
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
    
    let user = await getUserByEmail(email);
    
    // Auto-register user if not present
    if (!user) {
      const salt = generateSalt();
      // Generate a random high-entropy dummy password hash
      const dummyPassword = crypto.randomBytes(32).toString('hex');
      const passwordHash = hashPassword(dummyPassword, salt);

      user = await createUser({
        email: email.toLowerCase(),
        passwordHash,
        salt,
        name,
        role: 'Donor',
        totalDonations: 0.0,
        volunteerHours: 0.0,
        campaignsSupported: 0,
        impactScore: 0,
        xp: 0,
        level: 1,
        profileAvatar: null
      });
      
      await logAction(email, 'OAUTH_REGISTER', `Auto-registered via ${provider} OAuth`, user.id);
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

    await createRefreshToken(newRefreshToken);
    await logAction(user.email, 'OAUTH_LOGIN_SUCCESS', `Logged in successfully via ${provider}`, user.id);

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
    console.error('OAuth simulation API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
