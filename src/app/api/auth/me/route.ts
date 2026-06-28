import { NextResponse } from 'next/server';
import { verifyJwt } from '@/lib/jwt';
import { getUserById } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized: Missing token' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const claims = verifyJwt(token);
    if (!claims) {
      return NextResponse.json({ error: 'Unauthorized: Invalid or expired token' }, { status: 401 });
    }

    const user = await getUserById(claims.sub);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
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
    console.error('Auth me error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
