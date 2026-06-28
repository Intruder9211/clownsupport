import { NextResponse } from 'next/server';
import { readDb, writeDb, getUserByEmail, generateOtp, logAction, OtpEntry, RefreshToken } from '@/lib/db';
import { signJwt } from '@/lib/jwt';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const { action, email, code } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    if (action === 'send') {
      const user = getUserByEmail(email);
      if (!user) {
        return NextResponse.json({ error: 'No user registered with this email address' }, { status: 404 });
      }

      const generatedCode = generateOtp();
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 5); // 5 minutes expiration

      const db = readDb();
      // Remove any existing OTP for this email
      db.otps = db.otps.filter(o => o.email.toLowerCase() !== email.toLowerCase());
      
      const newOtp: OtpEntry = {
        email: email.toLowerCase(),
        code: generatedCode,
        expiresAt: expiresAt.toISOString()
      };
      
      db.otps.push(newOtp);
      writeDb(db);

      logAction(email, 'OTP_SENT', `Generated login/reset OTP: ${generatedCode}`);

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

      const db = readDb();
      const otpIndex = db.otps.findIndex(
        o => o.email.toLowerCase() === email.toLowerCase() && o.code === code
      );

      if (otpIndex === -1) {
        logAction(email, 'OTP_VERIFY_FAILED', 'Invalid OTP code entered');
        return NextResponse.json({ error: 'Invalid verification code' }, { status: 400 });
      }

      const otpEntry = db.otps[otpIndex];
      const now = new Date();
      const expiresAt = new Date(otpEntry.expiresAt);

      if (now > expiresAt) {
        db.otps.splice(otpIndex, 1);
        writeDb(db);
        logAction(email, 'OTP_VERIFY_FAILED', 'Expired OTP code entered');
        return NextResponse.json({ error: 'Verification code has expired' }, { status: 400 });
      }

      // Validated successfully! Clean up OTP
      db.otps.splice(otpIndex, 1);

      // Log the user in
      const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (!user) {
        writeDb(db);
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

      db.refreshTokens.push(newRefreshToken);
      writeDb(db);

      logAction(user.email, 'OTP_VERIFY_SUCCESS', 'OTP verified, session created', user.id);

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
    }

    return NextResponse.json({ error: 'Invalid action specified' }, { status: 400 });
  } catch (error: any) {
    console.error('OTP API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
