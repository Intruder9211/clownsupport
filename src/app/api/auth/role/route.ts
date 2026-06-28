import { NextResponse } from 'next/server';
import { readDb, writeDb, logAction, getUserById, updateUser } from '@/lib/db';
import { verifyJwt } from '@/lib/jwt';

// Helper to extract bearer token and verify it
function authenticate(request: Request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.split(' ')[1];
  return verifyJwt(token);
}

// GET handler: Returns system audit logs and user lists. ONLY accessible to Admin.
export async function GET(request: Request) {
  try {
    const claims = authenticate(request);
    if (!claims) {
      return NextResponse.json({ error: 'Unauthorized: Invalid or expired access token' }, { status: 401 });
    }

    const requester = await getUserById(claims.sub);
    if (!requester || requester.role !== 'Admin') {
      await logAction(claims.email, 'ACCESS_DENIED', 'Attempted to retrieve system logs without Admin rights', claims.sub);
      return NextResponse.json({ error: 'Forbidden: NGO Administrator privileges required' }, { status: 403 });
    }

    const db = readDb();
    
    // Return logs and sanitised users list (omit password hashes and salts)
    const sanitizedUsers = db.users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
      totalDonations: u.totalDonations,
      volunteerHours: u.volunteerHours,
      impactScore: u.impactScore,
      xp: u.xp,
      level: u.level
    }));

    return NextResponse.json({
      success: true,
      logs: db.auditLogs,
      users: sanitizedUsers
    });
  } catch (error: any) {
    console.error('Role API GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST handler: Allows users to update their role (dynamic role assignment)
export async function POST(request: Request) {
  try {
    const claims = authenticate(request);
    if (!claims) {
      return NextResponse.json({ error: 'Unauthorized: Invalid or expired access token' }, { status: 401 });
    }

    const { newRole } = await request.json();
    if (!newRole || !['Donor', 'Volunteer', 'Admin', 'NGO'].includes(newRole)) {
      return NextResponse.json({ error: 'Invalid role selection' }, { status: 400 });
    }

    const user = await getUserById(claims.sub);
    if (!user) {
      return NextResponse.json({ error: 'User not found in database' }, { status: 404 });
    }

    const oldRole = user.role;
    const updatedUser = await updateUser(claims.sub, { role: newRole as any });

    if (!updatedUser) {
      return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
    }

    await logAction(
      claims.email,
      'ROLE_UPDATE',
      `Changed role from ${oldRole} to ${newRole}`,
      claims.sub
    );

    return NextResponse.json({
      success: true,
      message: `Role successfully updated to ${newRole}. Please request a token refresh to update your token claims.`,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role
      }
    });
  } catch (error: any) {
    console.error('Role API POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
