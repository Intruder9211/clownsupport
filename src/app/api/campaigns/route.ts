import { NextResponse } from 'next/server';
import { getCampaigns, createCampaign, getUserById, logAction } from '@/lib/db';
import { verifyJwt } from '@/lib/jwt';

export async function GET() {
  try {
    const campaigns = await getCampaigns();
    return NextResponse.json({ success: true, campaigns });
  } catch (error) {
    console.error('GET campaigns error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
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

    const user = await getUserById(claims.sub);
    if (!user || (user.role !== 'NGO' && user.role !== 'Admin')) {
      return NextResponse.json({ error: 'Forbidden: Only NGOs or Admins can create campaigns' }, { status: 403 });
    }

    const { name, category, description, target, image } = await request.json();

    if (!name || !category || !description || !target || !image) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const targetVal = Number(target);
    if (isNaN(targetVal) || targetVal <= 0) {
      return NextResponse.json({ error: 'Target amount must be a positive number' }, { status: 400 });
    }

    const newCampaign = await createCampaign({
      name,
      category,
      description,
      target: targetVal,
      raised: 0.0,
      image,
      creatorId: user.id,
      status: 'Active'
    });

    await logAction(user.email, 'CAMPAIGN_CREATE', `Created campaign "${name}" with target ₹${targetVal}`, user.id);

    return NextResponse.json({
      success: true,
      message: 'Campaign created successfully',
      campaign: newCampaign
    });
  } catch (error) {
    console.error('POST campaigns error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
