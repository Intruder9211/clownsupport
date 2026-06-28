import { NextResponse } from 'next/server';
import { getRefreshToken, deleteRefreshToken, createRefreshToken, getUserById, logAction, RefreshToken } from '@/lib/db';
import { signJwt } from '@/lib/jwt';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const { refreshToken } = await request.json();

    if (!refreshToken) {
      return NextResponse.json({ error: 'Refresh token is required' }, { status: 400 });
    }

    const matchedToken = await getRefreshToken(refreshToken);

    if (!matchedToken) {
      await logAction('unknown', 'REFRESH_FAILED', 'Invalid refresh token presented');
      return NextResponse.json({ error: 'Invalid refresh token' }, { status: 401 });
    }

    const now = new Date();
    const expiresAt = new Date(matchedToken.expiresAt);

    if (now > expiresAt) {
      // Clean up expired token
      await deleteRefreshToken(refreshToken);
      await logAction('unknown', 'REFRESH_FAILED', 'Expired refresh token presented', matchedToken.userId);
      return NextResponse.json({ error: 'Refresh token expired' }, { status: 401 });
    }

    // Find the user
    const user = await getUserById(matchedToken.userId);
    if (!user) {
      await deleteRefreshToken(refreshToken);
      return NextResponse.json({ error: 'User associated with token not found' }, { status: 401 });
    }

    // Rotate the refresh token (create a new one, delete the old one)
    const newRefreshTokenValue = crypto.randomBytes(40).toString('hex');
    const newExpiresAt = new Date();
    newExpiresAt.setDate(newExpiresAt.getDate() + 7);

    const rotatedToken: RefreshToken = {
      token: newRefreshTokenValue,
      userId: user.id,
      expiresAt: newExpiresAt.toISOString()
    };

    // Remove old, add rotated
    await deleteRefreshToken(refreshToken);
    await createRefreshToken(rotatedToken);

    // Sign a brand new Access Token (expires in 15 mins)
    const accessToken = signJwt({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }, 900);

    await logAction(user.email, 'REFRESH_SUCCESS', 'Access token refreshed successfully (rotated refresh token)', user.id);

    return NextResponse.json({
      success: true,
      accessToken,
      refreshToken: newRefreshTokenValue,
      expiresIn: 900
    });
  } catch (error: any) {
    console.error('Refresh API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
