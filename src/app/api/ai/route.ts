import { NextResponse } from 'next/server';
import { getCampaigns, getDonationsByUserId, getUserById } from '@/lib/db';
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

    const { searchParams } = new URL(request.url);
    const mode = searchParams.get('mode') || 'recommendations'; // recommendations, fraud-check, impact-forecast

    const user = await getUserById(claims.sub);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (mode === 'recommendations') {
      const campaigns = await getCampaigns();
      const userDonations = await getDonationsByUserId(user.id);
      const supportedCampaignIds = userDonations.map(d => d.campaignId);

      // AI Logic Simulation: recommend campaigns that the user has NOT supported yet,
      // or prioritize campaigns with low progress/high urgency
      const recommendations = campaigns
        .map(c => {
          let score = 50; // base score
          const isSupported = supportedCampaignIds.includes(c.id);
          
          if (!isSupported) score += 30; // prefer new causes
          if (c.id === 'yemen-relief' || c.id === 'gaza-medical') score += 20; // boost urgent appeals
          
          const progress = (c.raised / c.target) * 100;
          if (progress < 40) score += 15; // boost campaigns lagging behind target

          return { campaign: c, matchScore: Math.min(99, score) };
        })
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 3);

      return NextResponse.json({
        success: true,
        mode,
        recommendations,
        aiExplanation: `Recommended based on your profile as a ${user.role} and prioritizing urgent and under-funded campaigns in India.`
      });
    }

    if (mode === 'fraud-check') {
      const userDonations = await getDonationsByUserId(user.id);
      
      // AI Logic Simulation: Fraud check is safe unless there's a huge spike in rapid transactions
      const recentDonations = userDonations.filter(d => {
        const diffMs = Date.now() - new Date(d.createdAt).getTime();
        return diffMs < 300000; // past 5 minutes
      });

      const isAnomalous = recentDonations.length > 5; // Alert if user donates 5+ times in 5 mins
      
      return NextResponse.json({
        success: true,
        mode,
        fraudRisk: isAnomalous ? 'High' : 'Low',
        anomalyDetected: isAnomalous,
        rulesTriggered: isAnomalous ? ['FREQUENCY_VELOCITY_SPIKE'] : [],
        recommendation: isAnomalous ? 'Temporary holds on API-driven multi-donations' : 'Allow transaction to proceed'
      });
    }

    if (mode === 'impact-forecast') {
      // AI Logic Simulation: Social return estimation
      const totalDonated = user.totalDonations;
      const mealsFunded = Math.floor(totalDonated / 120); // ~₹120 feeds one person in crisis
      const CO2Avoided = Math.floor(user.volunteerHours * 2.3); // 2.3kg carbon saved per volunteering hour (tree camps etc.)
      const childrenEducated = Math.floor(totalDonated / 5000); // ₹5000 funds a child's learning kits

      return NextResponse.json({
        success: true,
        mode,
        impactScore: user.impactScore,
        metricsPredicted: {
          socialReturnOnInvestment: '3.4x Direct Benefit Ratio',
          crisisMealsFunded: mealsFunded,
          carbonOffsetKg: CO2Avoided,
          classroomSponsorshipContributionPct: Math.min(100, Math.floor((totalDonated / 1245000) * 100))
        }
      });
    }

    return NextResponse.json({ error: 'Invalid AI mode specified' }, { status: 400 });
  } catch (error) {
    console.error('AI GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
