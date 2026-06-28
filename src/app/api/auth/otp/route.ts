import { NextResponse } from 'next/server';
import { getUserByEmail, generateOtp, logAction, getOtp, setOtp, deleteOtp, readDb, writeDb, createRefreshToken, RefreshToken } from '@/lib/db';
import { signJwt } from '@/lib/jwt';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const { action, email, code } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    if (action === 'send') {
      const user = await getUserByEmail(email);
      if (!user) {
        return NextResponse.json({ error: 'No user registered with this email address' }, { status: 404 });
      }

      const generatedCode = generateOtp();
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 5); // 5 minutes expiration

      await setOtp(email.toLowerCase(), generatedCode, expiresAt.toISOString());
      await logAction(email, 'OTP_SENT', `Generated login/reset OTP: ${generatedCode}`);

      // We return the code in the response so the user can see/pre-fill it in the mock workspace
      return NextResponse.json({
        success: true,
        message: 'OTP sent successfully (Simulated)',
        code: generatedCode // Exposing to mock client
      });
    }

    if (action === 'verify') {
      if (!code) {
        return NextResponse.json({ error: 'Verification code is required' }, { status: 400 });
      }

      const otpEntry = await getOtp(email);
      if (!otpEntry || otpEntry.code !== code) {
        await logAction(email, 'OTP_VERIFY_FAILED', 'Invalid OTP code entered');
        return NextResponse.json({ error: 'Invalid verification code' }, { status: 400 });
      }

      const now = new Date();
      const expiresAt = new Date(otpEntry.expiresAt);

      if (now > expiresAt) {
        await deleteOtp(email);
        await logAction(email, 'OTP_VERIFY_FAILED', 'Expired OTP code entered');
        return NextResponse.json({ error: 'Verification code has expired' }, { status: 400 });
      }

      // Validated successfully! Clean up OTP
      await deleteOtp(email);

      // Log the user in
      const user = await getUserByEmail(email);
      if (!user) {
        return NextResponse.json({ error: 'User account not found' }, { status: 404 });
      }

      // Sign tokens
      const accessToken = signJwt({
        sub: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }, 900);

      const refreshTokenValue = crypto.randomBytes(40).toString('hex');
      const rtExpires = new Date();
      rtExpires.setDate(rtExpires.getDate() + 7);

      const newRefreshToken: RefreshToken = {
        token: refreshTokenValue,
        userId: user.id,
        expiresAt: rtExpires.toISOString()
      };

      await createRefreshToken(newRefreshToken);
      await logAction(user.email, 'OTP_VERIFY_SUCCESS', 'OTP verified, session created', user.id);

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
    }

    return NextResponse.json({ error: 'Invalid action specified' }, { status: 400 });
  } catch (error: any) {
    console.error('OTP API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
