import { NextResponse } from 'next/server';
import { getBadgesByUserId, getCertificatesByUserId, getAchievementsByUserId } from '@/lib/db';
import { verifyJwt } from '@/lib/jwt';

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const claims = verifyJwt(token);
    if (!claims) {
      return NextResponse.json({ error: 'Unauthorized: Invalid token' }, { status: 401 });
    }

    const [badges, certificates, achievements] = await Promise.all([
      getBadgesByUserId(claims.sub),
      getCertificatesByUserId(claims.sub),
      getAchievementsByUserId(claims.sub)
    ]);

    return NextResponse.json({
      success: true,
      badges,
      certificates,
      achievements
    });
  } catch (error) {
    console.error('GET rewards error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
