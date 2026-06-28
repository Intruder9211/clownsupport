import { NextResponse } from 'next/server';
import { 
  createDonation, 
  getDonationsByUserId, 
  getCampaignById, 
  updateCampaignRaised, 
  getUserById, 
  updateUser, 
  createCertificate, 
  createBadge, 
  createAchievement, 
  createNotification, 
  createContributionHeatmap,
  logAction 
} from '@/lib/db';
import { verifyJwt } from '@/lib/jwt';
import crypto from 'crypto';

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

    const donations = await getDonationsByUserId(claims.sub);
    return NextResponse.json({ success: true, donations });
  } catch (error) {
    console.error('GET donations error:', error);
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

    const { campaignId, amount, paymentMethod } = await request.json();

    if (!campaignId || !amount || !paymentMethod) {
      return NextResponse.json({ error: 'Campaign ID, amount, and payment method are required' }, { status: 400 });
    }

    const donationAmount = Number(amount);
    if (isNaN(donationAmount) || donationAmount <= 0) {
      return NextResponse.json({ error: 'Amount must be a positive number' }, { status: 400 });
    }

    const campaign = await getCampaignById(campaignId);
    if (!campaign) {
      return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    }

    const user = await getUserById(claims.sub);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // 1. Process Campaign Raised Update
    await updateCampaignRaised(campaignId, donationAmount);

    // 2. Generate transaction code & receipt details
    const txId = `TXN-${paymentMethod.toUpperCase()}-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
    const certCode = `CERT-${campaign.name.substring(0, 3).toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const qrUrl = `https://clownsupport.org/api/certificates/verify/${certCode}`;

    // 3. Create Donation record
    const donation = await createDonation({
      amount: donationAmount,
      transactionId: txId,
      paymentMethod,
      status: 'Success',
      receiptUrl: `/api/donations/receipt/${txId}`, // Mock receipt path
      certificateId: certCode,
      campaignId,
      userId: user.id
    });

    // 4. Create QR-verifiable certificate
    const today = new Date().toISOString().split('T')[0];
    const cert = await createCertificate({
      certificateId: certCode,
      causeName: campaign.name,
      amount: donationAmount,
      date: today,
      userId: user.id,
      userName: user.name,
      qrCodeUrl: qrUrl
    });

    // 5. Update user metrics & gamification
    // check if this is the first donation to this campaign
    const prevDonations = await getDonationsByUserId(user.id);
    const hasAlreadySupported = prevDonations.some(d => d.campaignId === campaignId && d.id !== donation.id);
    const campaignSupportedIncrement = hasAlreadySupported ? 0 : 1;

    // Gamification values
    const newTotalDonations = user.totalDonations + donationAmount;
    const pointsGained = donationAmount; // 1 point per rupee
    const newImpactScore = user.impactScore + pointsGained;
    const newXp = user.xp + pointsGained;
    
    // Level scaling: 1 level per 1000 XP
    const newLevel = Math.floor(newXp / 1000) + 1;

    await updateUser(user.id, {
      totalDonations: newTotalDonations,
      campaignsSupported: user.campaignsSupported + campaignSupportedIncrement,
      impactScore: newImpactScore,
      xp: newXp,
      level: newLevel
    });

    // 6. Heatmap Cell update
    await createContributionHeatmap(user.id, today);

    // 7. Gamified badging checks
    const badgesAdded: string[] = [];
    
    // Badge: First Donor
    const existingBadges = dbBadgesFilter(user.id); // Helper local fetch
    const hasFirstDonorBadge = existingBadges.some(b => b.title === 'First Donor');
    if (!hasFirstDonorBadge) {
      await createBadge({
        title: 'First Donor',
        description: 'Unlocked by completing your first donation to any cause.',
        icon: '💖',
        userId: user.id
      });
      badgesAdded.push('First Donor 💖');
    }

    // Badge: Generous Spirit (Donate ₹10,000+)
    const hasGenerousSpirit = existingBadges.some(b => b.title === 'Generous Spirit');
    if (newTotalDonations >= 10000 && !hasGenerousSpirit) {
      await createAchievement({
        title: 'Generous Spirit',
        description: 'Contributed over ₹10,000 to humanitarian aid.',
        icon: '🌱',
        userId: user.id
      });
      badgesAdded.push('Generous Spirit 🌱 (Achievement)');
    }

    // Badge: Impact Pioneer (Impact score 1,00,000+)
    const hasImpactPioneer = existingBadges.some(b => b.title === 'Impact Pioneer');
    if (newImpactScore >= 100000 && !hasImpactPioneer) {
      await createBadge({
        title: 'Impact Pioneer',
        description: 'Earned 100,000+ total impact points.',
        icon: '👑',
        userId: user.id
      });
      badgesAdded.push('Impact Pioneer 👑');
    }

    // 8. Notifications
    let badgeNotice = '';
    if (badgesAdded.length > 0) {
      badgeNotice = ` You unlocked: ${badgesAdded.join(', ')}!`;
    }
    
    await createNotification({
      userId: user.id,
      message: `Successfully donated ₹${donationAmount.toLocaleString()} to ${campaign.name}. Transaction ID: ${txId}.${badgeNotice}`,
      isRead: false
    });

    // 9. Audit Logging
    await logAction(
      user.email,
      'DONATE',
      `Donated ₹${donationAmount} to ${campaign.name} via ${paymentMethod}. Recalculated level to ${newLevel}.`,
      user.id
    );

    return NextResponse.json({
      success: true,
      donation,
      certificate: cert,
      rewards: {
        pointsGained,
        xpGained: pointsGained,
        newLevel,
        badgesUnlocked: badgesAdded
      }
    });
  } catch (error) {
    console.error('POST donations error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Temporary local badge verification check
import { readDb } from '@/lib/db';
function dbBadgesFilter(userId: string) {
  const db = readDb();
  return db.badges.filter(b => b.userId === userId);
}
