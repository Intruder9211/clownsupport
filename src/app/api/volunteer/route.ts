import { NextResponse } from 'next/server';
import { 
  createVolunteerLog, 
  getVolunteerLogsByUserId, 
  getUserById, 
  updateUser, 
  createBadge, 
  createNotification, 
  createContributionHeatmap,
  logAction,
  readDb
} from '@/lib/db';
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

    const logs = await getVolunteerLogsByUserId(claims.sub);
    return NextResponse.json({ success: true, logs });
  } catch (error) {
    console.error('GET volunteer logs error:', error);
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

    const { activityName, hours, date } = await request.json();

    if (!activityName || !hours || !date) {
      return NextResponse.json({ error: 'Activity name, hours, and date are required' }, { status: 400 });
    }

    const hoursVal = Number(hours);
    if (isNaN(hoursVal) || hoursVal <= 0) {
      return NextResponse.json({ error: 'Hours must be a positive number' }, { status: 400 });
    }

    const user = await getUserById(claims.sub);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // 1. Log Volunteer activity
    const vLog = await createVolunteerLog({
      userId: user.id,
      activityName,
      hours: hoursVal,
      date,
      status: 'Approved' // Auto approved in mockup dashboard
    });

    // 2. Update user metrics and XP
    const newHours = user.volunteerHours + hoursVal;
    const pointsGained = hoursVal * 50; // 50 points per hour
    const newImpactScore = user.impactScore + pointsGained;
    const newXp = user.xp + pointsGained;
    const newLevel = Math.floor(newXp / 1000) + 1;

    await updateUser(user.id, {
      volunteerHours: newHours,
      impactScore: newImpactScore,
      xp: newXp,
      level: newLevel
    });

    // 3. Update Heatmap cells
    const today = new Date().toISOString().split('T')[0];
    await createContributionHeatmap(user.id, today);

    // 4. Badges / Achievements checks
    const badgesAdded: string[] = [];
    const db = readDb();
    const existingBadges = db.badges.filter(b => b.userId === user.id);

    // Super Volunteer badge (10+ hours)
    const hasSuperVolunteer = existingBadges.some(b => b.title === 'Super Volunteer');
    if (newHours >= 10 && !hasSuperVolunteer) {
      await createBadge({
        title: 'Super Volunteer',
        description: 'Unlocked by logging 10+ hours of community volunteer work.',
        icon: '🤝',
        userId: user.id
      });
      badgesAdded.push('Super Volunteer 🤝');
    }

    // Community Champion (1500+ impact points)
    const hasCommunityChampion = existingBadges.some(b => b.title === 'Community Champion');
    if (newImpactScore >= 1500 && !hasCommunityChampion) {
      await createBadge({
        title: 'Community Champion',
        description: 'Unlocked by reaching 1,500+ total impact points.',
        icon: '👑',
        userId: user.id
      });
      badgesAdded.push('Community Champion 👑');
    }

    // 5. Notifications
    let badgeNotice = '';
    if (badgesAdded.length > 0) {
      badgeNotice = ` You unlocked new badges: ${badgesAdded.join(', ')}!`;
    }

    await createNotification({
      userId: user.id,
      message: `Successfully logged ${hoursVal} volunteer hours for: ${activityName}.${badgeNotice}`,
      isRead: false
    });

    // 6. Audit Logging
    await logAction(
      user.email,
      'VOLUNTEER_LOG',
      `Logged ${hoursVal} hours for "${activityName}". Points earned: ${pointsGained}. Level: ${newLevel}.`,
      user.id
    );

    return NextResponse.json({
      success: true,
      log: vLog,
      rewards: {
        pointsGained,
        xpGained: pointsGained,
        newLevel,
        badgesUnlocked: badgesAdded
      }
    });
  } catch (error) {
    console.error('POST volunteer log error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
