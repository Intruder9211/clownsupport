import { NextResponse } from 'next/server';
import { createNgoVerification, approveNgoVerification, getPendingNgoVerifications, getUserById, logAction } from '@/lib/db';
import { verifyJwt } from '@/lib/jwt';

// Helper to authenticate
async function getAuthUser(request: Request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  const claims = verifyJwt(token);
  if (!claims) return null;
  return await getUserById(claims.sub);
}

// GET: Returns list of pending NGO verifications (Admin only)
export async function GET(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user || user.role !== 'Admin') {
      return NextResponse.json({ error: 'Forbidden: Admin privileges required' }, { status: 403 });
    }

    const pending = await getPendingNgoVerifications();
    return NextResponse.json({ success: true, verifications: pending });
  } catch (error) {
    console.error('NGO verification GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST: Submit a verification request or Approve it
export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { action } = body;

    if (action === 'apply') {
      const { ngoName, registrationId, documentUrl } = body;
      if (!ngoName || !registrationId) {
        return NextResponse.json({ error: 'NGO name and registration ID are required' }, { status: 400 });
      }

      const requestEntry = await createNgoVerification(user.id, ngoName, registrationId, documentUrl);
      await logAction(user.email, 'NGO_VERIFICATION_REQUEST', `Submitted verification request for "${ngoName}"`, user.id);

      return NextResponse.json({
        success: true,
        message: 'NGO verification application submitted successfully. Pending Admin review.',
        verification: requestEntry
      });
    }

    if (action === 'approve') {
      if (user.role !== 'Admin') {
        return NextResponse.json({ error: 'Forbidden: Admin privileges required to approve NGOs' }, { status: 403 });
      }

      const { targetUserId } = body;
      if (!targetUserId) {
        return NextResponse.json({ error: 'Target user ID is required' }, { status: 400 });
      }

      const ver = await approveNgoVerification(targetUserId);
      if (!ver) {
        return NextResponse.json({ error: 'NGO application not found' }, { status: 404 });
      }

      const targetUser = await getUserById(targetUserId);
      await logAction(
        user.email,
        'NGO_VERIFICATION_APPROVE',
        `Approved NGO status for user ${targetUser?.name || targetUserId}`,
        user.id
      );

      return NextResponse.json({
        success: true,
        message: 'NGO verification approved successfully.',
        verification: ver
      });
    }

    return NextResponse.json({ error: 'Invalid action specified' }, { status: 400 });
  } catch (error) {
    console.error('NGO verification POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
