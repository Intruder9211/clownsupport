'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from './page.module.css';
import { useApp } from '@/context/AppContext';

export default function Home() {
  const { totalDonated, volunteeredHours, supportedProjectsCount, causes } = useApp();
  
  // Interactive states
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeStory, setActiveStory] = useState<number>(0);
  const [emailInput, setEmailInput] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // FAQ Accordion toggler
  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  // Subscribe submit handler
  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setSubscribed(true);
      setEmailInput('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  // Success Stories Data
  const successStories = [
    {
      title: 'Constructing Solar Water Wells',
      location: 'Rajasthan, India',
      description: 'Installed 4 solar-powered purification wells, providing safe water to 3,000+ residents.',
      impact: '3,000+ Supplied daily',
      metric: '4 Wells Constructed',
      image: '/images/clean-water-cutout.png',
    },
    {
      title: 'Field Trauma Medical Kits',
      location: 'Gaza Relief Clinics',
      description: 'Equipped field clinics with critical medicine chests, ventilators, and emergency trauma equipment.',
      impact: '12,000+ Clinically supported',
      metric: '180 Trauma Kits Delivered',
      image: '/images/gaza-medical-cutout.png',
    },
    {
      title: 'Building Classrooms for Hope',
      location: 'Rural Kenya Secondary',
      description: 'Constructed sustainable, solar-lit classrooms with computer lab facilities for children.',
      impact: '450 Children enrolled',
      metric: '6 Modern Classrooms Built',
      image: '/images/school-build-cutout.png',
    },
  ];

  // Upcoming Events Data
  const eventsList = [
    {
      title: 'Emergency Blood Drive NYC',
      date: 'July 15, 2026',
      time: '09:00 AM - 04:00 PM',
      location: 'Central Plaza Hall, NYC',
      badge: 'Blood drive',
      emoji: '🩸',
    },
    {
      title: 'Community Food Boxing',
      date: 'July 22, 2026',
      time: '11:00 AM - 03:00 PM',
      location: 'ClownSupport Center, Boston',
      badge: 'Food crisis',
      emoji: '🍎',
    },
    {
      title: 'Solar Tree Plantation Camp',
      date: 'August 1, 2026',
      time: '08:00 AM - 01:00 PM',
      location: 'EcoPark Reserves, Denver',
      badge: 'Environment',
      emoji: '🌳',
    },
  ];

  // Donation Categories Data
  const categoriesList = [
    { id: 'all', emoji: '🌟', label: 'All Causes' },
    { id: 'financial', emoji: '💰', label: 'Financial Aid' },
    { id: 'food', emoji: '🍎', label: 'Food Crisis' },
    { id: 'medical', emoji: '🩺', label: 'Medical Supplies' },
    { id: 'education', emoji: '🎓', label: 'Education Support' },
    { id: 'environment', emoji: '🌳', label: 'Green Planet' },
  ];

  // Filtering Featured Campaigns based on Category click
  const filteredCauses = activeCategory === 'all' 
    ? causes.slice(0, 3)
    : causes.filter(c => {
        if (activeCategory === 'financial') return true; // all accept donations
        if (activeCategory === 'food') return c.category.toLowerCase().includes('food') || c.id === 'yemen-relief';
        if (activeCategory === 'medical') return c.category.toLowerCase().includes('health') || c.id === 'gaza-medical';
        if (activeCategory === 'education') return c.category.toLowerCase().includes('educat') || c.id === 'school-build';
        if (activeCategory === 'environment') return c.category.toLowerCase().includes('env') || c.id === 'clean-water';
        return true;
      });

  return (
    <div className={`${styles.container} fade-in`}>
      
      {/* 1. HERO SECTION */}
      <section className={styles.heroSection}>
        <div className={styles.heroText}>
          <div className={styles.badgeRow}>
            <span className="badge-mint">✨ Live Impact Tracker Enabled</span>
            <span className={styles.ratingBadge}>⭐️ 4.9/5 Trust Score</span>
          </div>
          <h1 className={styles.headline}>
            Together We Can <br />
            <span className={styles.highlightText}>Change Lives</span>
          </h1>
          <p className={styles.subheadline}>
            ClownSupport matches generous donors directly with urgent on-the-ground causes. 
            Track every dollar of your impact in real-time, earn certificates, and unlock 
            gamified reward milestones as you help change the world.
          </p>
          <div className={styles.ctas}>
            <Link href="/explore" className="btn-primary">
              Explore Urgent Causes &rarr;
            </Link>
            <Link href="/dashboard" className="btn-secondary">
              View Your Impact Dashboard
            </Link>
          </div>
        </div>

        {/* Hero Visual Overlay Scene */}
        <div className={styles.heroVisual}>
          <div className={styles.sceneContainer}>
            <div className={styles.sceneGlow}></div>
            <div className={styles.mainIllustration} data-tilt>
              <Image
                src="/images/hero-heart.png"
                alt="ClownSupport Glowing Emblem"
                width={360}
                height={360}
                priority
                className={styles.floatElement}
              />
            </div>
            <div className={styles.cutoutLeft}>
              <Image
                src="/images/yemen-relief-cutout.png"
                alt="Direct Food Aid Illustration"
                width={160}
                height={160}
                className={styles.floatElementSlow}
              />
            </div>
            <div className={styles.cutoutRight}>
              <Image
                src="/images/gaza-medical-cutout.png"
                alt="Medical Emergency Chest"
                width={150}
                height={150}
                className={styles.floatElementFast}
              />
            </div>

            {/* Floating Badges */}
            <div className={`${styles.floatingBadge} ${styles.badgeTop}`}>
              <span className={styles.badgeIcon}>💖</span>
              <div>
                <h4>₹15 Cr+</h4>
                <p>Direct Aid Funded</p>
              </div>
            </div>
            <div className={`${styles.floatingBadge} ${styles.badgeBottom}`}>
              <span className={styles.badgeIcon}>🤝</span>
              <div>
                <h4>12,400 hrs</h4>
                <p>Logged Volunteering</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUSTED BY PARTNERS MARQUEE */}
      <section className={`${styles.trustedBySection} scroll-reveal`}>
        <p className={styles.marqueeTitle}>Collaborative Global Partnerships</p>
        <div className={styles.marqueeContainer}>
          <div className={styles.marqueeTrack}>
            <span className={styles.partnerName}>🌐 Gates Foundation CSR</span>
            <span className={styles.partnerName}>🎓 Stanford Social Innovation</span>
            <span className={styles.partnerName}>🛡️ Global Aid Coalition</span>
            <span className={styles.partnerName}>🌍 UNICEF Alliance Partner</span>
            <span className={styles.partnerName}>🏢 Microsoft CSR Hub</span>
            <span className={styles.partnerName}>🏥 World Health Federation</span>
            {/* Duplicate for infinite loop */}
            <span className={styles.partnerName}>🌐 Gates Foundation CSR</span>
            <span className={styles.partnerName}>🎓 Stanford Social Innovation</span>
            <span className={styles.partnerName}>🛡️ Global Aid Coalition</span>
            <span className={styles.partnerName}>🌍 UNICEF Alliance Partner</span>
            <span className={styles.partnerName}>🏢 Microsoft CSR Hub</span>
            <span className={styles.partnerName}>🏥 World Health Federation</span>
          </div>
        </div>
      </section>

      {/* 3. IMPACT STATISTICS GRID */}
      <section className={`${styles.impactStatsSection} scroll-reveal`}>
        <div className={styles.sectionHeader}>
          <h2>Quantifiable Global Footprint</h2>
          <p>Real-time updates of combined community aid efforts verified securely on-chain.</p>
        </div>
        <div className={styles.statsGrid}>
          <div className={`${styles.statCard} glow-card`} data-tilt>
            <span className={styles.statEmoji}>🌍</span>
            <h3>54,200+</h3>
            <p>Beneficiaries Transformed</p>
          </div>
          <div className={`${styles.statCard} glow-card`} data-tilt>
            <span className={styles.statEmoji}>🍲</span>
            <h3>124,000+</h3>
            <p>Crisis Meals Handed Out</p>
          </div>
          <div className={`${styles.statCard} glow-card`} data-tilt>
            <span className={styles.statEmoji}>💰</span>
            <h3>₹15.4 Crores</h3>
            <p>Direct Aid Distributed</p>
          </div>
          <div className={`${styles.statCard} glow-card`} data-tilt>
            <span className={styles.statEmoji}>🤝</span>
            <h3>2,450</h3>
            <p>Active Registered Volunteers</p>
          </div>
        </div>
      </section>

      {/* 4. FEATURED CAMPAIGNS & CATEGORIES */}
      <section className={`${styles.featuredCampaignsSection} scroll-reveal`}>
        <div className={styles.sectionHeader}>
          <h2>Urgent & Featured Campaigns</h2>
          <p>Provide life-saving resources immediately. Monitor the real-time progress percentages below.</p>
        </div>

        {/* 5. DONATION CATEGORIES TOGGLE */}
        <div className={styles.categoriesBar}>
          {categoriesList.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`${styles.catBtn} ${activeCategory === cat.id ? styles.catBtnActive : ''}`}
            >
              <span>{cat.emoji}</span> {cat.label}
            </button>
          ))}
        </div>

        {/* Campaigns Grid */}
        <div className={styles.campaignsGrid}>
          {filteredCauses.length === 0 ? (
            <div className={styles.emptyGridPlaceholder}>
              <p>No active programs matches this filter. Check other filters or view all programs!</p>
            </div>
          ) : (
            filteredCauses.map((cause) => {
              const progress = Math.min(100, Math.round((cause.raised / cause.target) * 100));
              return (
                <div key={cause.id} className={`${styles.campaignCard} glow-card`} data-tilt>
                  <div className={styles.campaignImageWrapper}>
                    <div className={styles.campaignBgGlow}></div>
                    <Image
                      src={cause.image}
                      alt={cause.name}
                      width={180}
                      height={140}
                      className={styles.campaignImg}
                    />
                    <span className={styles.campaignCategoryTag}>{cause.category}</span>
                  </div>
                  <div className={styles.campaignContent}>
                    <h3>{cause.name}</h3>
                    <p>{cause.description}</p>
                    
                    <div className={styles.progressContainer}>
                      <div className={styles.progressTextRow}>
                        <span><strong>₹{cause.raised.toLocaleString('en-IN')}</strong> of ₹{cause.target.toLocaleString('en-IN')}</span>
                        <span className={styles.percentText}>{progress}%</span>
                      </div>
                      <div className={styles.progressBarBg}>
                        <div className={styles.progressBarFill} style={{ width: `${progress}%` }}></div>
                      </div>
                    </div>
                    
                    <Link href="/explore" className="btn-primary" style={{ width: '100%' }}>
                      Donate Instantly
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* 6. HOW IT WORKS FLOW */}
      <section className={`${styles.howItWorksSection} scroll-reveal`}>
        <div className={styles.sectionHeader}>
          <h2>How It Works</h2>
          <p>Four simple steps to log your humanitarian aid contributions and track impact.</p>
        </div>
        <div className={styles.flowGrid}>
          <div className={styles.flowStep}>
            <div className={styles.flowNum}>01</div>
            <h4>Select Cause</h4>
            <p>Pick from our list of urgent medical, environment, and nutrition programs.</p>
          </div>
          <div className={styles.flowStep}>
            <div className={styles.flowNum}>02</div>
            <h4>Secure Transfer</h4>
            <p>Enter your donation amount or report community volunteering hours.</p>
          </div>
          <div className={styles.flowStep}>
            <div className={styles.flowNum}>03</div>
            <h4>On-Chain Verifier</h4>
            <p>Log transactions on a mock ledger for absolute clarity and tracing.</p>
          </div>
          <div className={styles.flowStep}>
            <div className={styles.flowNum}>04</div>
            <h4>Unlock Rewards</h4>
            <p>Receive your verifiable Certificate of Appreciation and build rank.</p>
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE CLOWNSUPPORT */}
      <section className={`${styles.whyChooseSection} scroll-reveal`}>
        <div className={styles.splitLayout}>
          <div className={styles.whyText}>
            <h2>Why Choose ClownSupport?</h2>
            <p className={styles.whySubtitle}>We leverage next-generation transparency mechanics to build absolute donor assurance.</p>
            <ul className={styles.whyList}>
              <li>
                <strong>🔒 Secure & Encrypted</strong>
                <p>Every mock transfer employs simulated double-entry encryption trackers.</p>
              </li>
              <li>
                <strong>🌍 Fully Verified NGOs</strong>
                <p>Partnerships are thoroughly vetted, aligning with 501(c)(3) guidelines.</p>
              </li>
              <li>
                <strong>⏱️ Real-time Activity Feeds</strong>
                <p>Watch updates dynamically display in the dashboard heatmap calendar.</p>
              </li>
            </ul>
          </div>
          <div className={styles.whyVisual}>
            <div className={styles.whyGlow}></div>
            <Image
              src="/images/disaster-response-cutout.png"
              alt="ClownSupport secure shield"
              width={260}
              height={260}
              className={styles.floatElementSlow}
            />
          </div>
        </div>
      </section>

      {/* 8. SUCCESS STORIES BENEFICIARIES */}
      <section className={`${styles.successStoriesSection} scroll-reveal`}>
        <div className={styles.sectionHeader}>
          <h2>Beneficiary Success Stories</h2>
          <p>Real reports showing how logged sandbox resources turn into physical installations on-site.</p>
        </div>
        <div className={styles.storyCardContainer}>
          <div className={`${styles.storyDisplayCard} glass-panel`}>
            <div className={styles.storyImageSide}>
              <div className={styles.storyGlowBg}></div>
              <Image
                src={successStories[activeStory].image}
                alt="Beneficiary Illustration"
                width={160}
                height={160}
                className={styles.floatElement}
              />
            </div>
            <div className={styles.storyContentSide}>
              <span className={styles.storyLocation}>{successStories[activeStory].location}</span>
              <h3>{successStories[activeStory].title}</h3>
              <p>{successStories[activeStory].description}</p>
              <div className={styles.storyMetrics}>
                <div className={styles.storyMetricItem}>
                  <span>Impact Metrics</span>
                  <strong>{successStories[activeStory].impact}</strong>
                </div>
                <div className={styles.storyMetricItem}>
                  <span>Installations</span>
                  <strong>{successStories[activeStory].metric}</strong>
                </div>
              </div>
            </div>
          </div>
          
          <div className={styles.storySelectorRow}>
            {successStories.map((story, idx) => (
              <button
                key={idx}
                onClick={() => setActiveStory(idx)}
                className={`${styles.selectorDot} ${activeStory === idx ? styles.selectorDotActive : ''}`}
                aria-label={`Show story ${idx + 1}`}
              >
                Story {idx + 1}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 9. REWARDS & MILESTONES SYSTEM */}
      <section className={`${styles.rewardsSection} scroll-reveal`}>
        <div className={styles.rewardsPanel}>
          <div className={styles.rewardsText}>
            <span className="badge-mint">🏆 Gamified Impact</span>
            <h2>Earn Rewards & Certificates</h2>
            <p>
              Philanthropy should be rewarding. Log mock donations or track volunteer hours 
              to accumulate impact points. Build your rank on the leaderboard and unlock status badges 
              to showcase your commitment.
            </p>
            <div className={styles.rewardsFeatures}>
              <div className={styles.revFeature}>
                <span>🥇</span>
                <div>
                  <h5>Digital Badges</h5>
                  <p>Unlock status badges like First Donor and Super Volunteer.</p>
                </div>
              </div>
              <div className={styles.revFeature}>
                <span>🏅</span>
                <div>
                  <h5>Printable Certificates</h5>
                  <p>Generate verifiable PDF appreciation documents instantly.</p>
                </div>
              </div>
            </div>
            <Link href="/rewards" className="btn-primary" style={{ marginTop: '1rem' }}>
              View Achievements Hub
            </Link>
          </div>
          
          <div className={styles.rewardsVisual}>
            <div className={styles.rewardsGlow}></div>
            <Image
              src="/images/school-build-cutout.png"
              alt="Education sapling logo"
              width={220}
              height={220}
              className={styles.floatElementFast}
            />
          </div>
        </div>
      </section>

      {/* 10. VOLUNTEER OPPORTUNITIES */}
      <section className={`${styles.volunteerSection} scroll-reveal`}>
        <div className={styles.sectionHeader}>
          <h2>Volunteer Opportunities</h2>
          <p>Earn 50 impact points per hour supporting urgent local environmental, blood, and health activities.</p>
        </div>
        <div className={styles.volunteerGrid}>
          <div className={`${styles.volunteerCard} glow-card`} data-tilt>
            <span className={styles.volEmoji}>🌳</span>
            <h4>Eco Park Cleaning</h4>
            <p>Support local park cleanup drives and plant tree saplings in Colorado reserves.</p>
            <Link href="/dashboard" className="btn-secondary" style={{ width: '100%', marginTop: 'auto' }}>
              Log Hours
            </Link>
          </div>
          <div className={`${styles.volunteerCard} glow-card`} data-tilt>
            <span className={styles.volEmoji}>🩸</span>
            <h4>Red Cross Helper</h4>
            <p>Assist medical teams during upcoming local city blood drives and check-in camps.</p>
            <Link href="/dashboard" className="btn-secondary" style={{ width: '100%', marginTop: 'auto' }}>
              Log Hours
            </Link>
          </div>
          <div className={`${styles.volunteerCard} glow-card`} data-tilt>
            <span className={styles.volEmoji}>📦</span>
            <h4>Food Supply Packer</h4>
            <p>Pack emergency boxes with medical kits and nutrition packets at local depots.</p>
            <Link href="/dashboard" className="btn-secondary" style={{ width: '100%', marginTop: 'auto' }}>
              Log Hours
            </Link>
          </div>
        </div>
      </section>

      {/* 11. EMERGENCY RELIEF ALERTS */}
      <section className={`${styles.emergencySection} scroll-reveal`}>
        <div className={styles.emergencyCard}>
          <div className={styles.emergencyGlow}></div>
          <div className={styles.alertHeader}>
            <span className={styles.alertDot}></span>
            <h3>High Priority Crisis Appeals</h3>
          </div>
          <p>Disaster warnings, medical urgencies, and severe hunger crises require rapid resources. Fast-track allocations now.</p>
          <div className={styles.emergencyGrid}>
            <div className={styles.emergencyItem}>
              <h5>🔴 Gaza Medical Trauma Aid</h5>
              <p>Field clinics require continuous oxygen and trauma equipment immediately.</p>
              <Link href="/explore" className="btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>Donate Now</Link>
            </div>
            <div className={styles.emergencyItem}>
              <h5>🔴 Yemen Displacement Foods</h5>
              <p>Critical food boxes required for families affected by disaster zones.</p>
              <Link href="/explore" className="btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>Donate Now</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 12. UPCOMING EVENTS SCHEDULE */}
      <section id="events" className={`${styles.eventsSection} scroll-reveal`}>
        <div className={styles.sectionHeader}>
          <h2>Upcoming Events & Camps</h2>
          <p>Add these upcoming community campaigns, blood drives, and tree plantings to your calendar.</p>
        </div>
        <div className={styles.eventsGrid}>
          {eventsList.map((evt, idx) => (
            <div key={idx} className={`${styles.eventCard} glass-panel`} data-tilt>
              <span className={styles.eventEmoji}>{evt.emoji}</span>
              <span className={styles.eventBadge}>{evt.badge}</span>
              <h4>{evt.title}</h4>
              <div className={styles.eventDetails}>
                <p>📅 {evt.date}</p>
                <p>⏰ {evt.time}</p>
                <p>📍 {evt.location}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 13. COMMUNITY LEADERBOARD PREVIEW */}
      <section className={`${styles.leaderboardPreviewSection} scroll-reveal`}>
        <div className={styles.sectionHeader}>
          <h2>Community Impact Leaderboard</h2>
          <p>Top supporting heroes in the ClownSupport community. Participate to climb ranks.</p>
        </div>
        <div className={`${styles.leaderboardCard} glass-panel`}>
          <div className={styles.leaderboardRow}>
            <span className={styles.leaderRank}>🥇 Rank 1</span>
            <span className={styles.leaderName}>Emily Watson</span>
            <span className={styles.leaderPts}>✨ 4,200 pts</span>
          </div>
          <div className={styles.leaderboardRow}>
            <span className={styles.leaderRank}>🥈 Rank 2</span>
            <span className={styles.leaderName}>David Kim</span>
            <span className={styles.leaderPts}>✨ 3,500 pts</span>
          </div>
          <div className={styles.leaderboardRow}>
            <span className={styles.leaderRank}>🥉 Rank 3</span>
            <span className={styles.leaderName}>John Doe</span>
            <span className={styles.leaderPts}>✨ 1,800 pts</span>
          </div>
          <div className={styles.leaderboardFooter}>
            <Link href="/rewards" className={styles.linkUnderline}>View full rankings table &rarr;</Link>
          </div>
        </div>
      </section>

      {/* 14. IMPACT TIMELINE DISTRIBUTION */}
      <section className={`${styles.timelineSection} scroll-reveal`}>
        <div className={styles.sectionHeader}>
          <h2>The Journey of a Donation</h2>
          <p>Tracing how mock assets move from sandbox operations directly to verified beneficiary deployment.</p>
        </div>
        <div className={styles.timelineContainer}>
          <div className={styles.timelineLine}></div>
          <div className={styles.timelineNode}>
            <span className={styles.nodeNum}>01</span>
            <h5>Allocation Logged</h5>
            <p>Donor selects a campaign and confirms donation on sandbox ledger.</p>
          </div>
          <div className={styles.timelineNode}>
            <span className={styles.nodeNum}>02</span>
            <h5>Verification Seal</h5>
            <p>NGO matches cryptographic verification ID and claims certificate.</p>
          </div>
          <div className={styles.timelineNode}>
            <span className={styles.nodeNum}>03</span>
            <h5>Asset Dispatch</h5>
            <p>Resources (food box, medical chests) are processed for site transit.</p>
          </div>
          <div className={styles.timelineNode}>
            <span className={styles.nodeNum}>04</span>
            <h5>Beneficiary Receipt</h5>
            <p>Physical distribution is confirmed on-site with recorded metrics.</p>
          </div>
        </div>
      </section>

      {/* 15. TESTIMONIALS */}
      <section className={`${styles.testimonials} scroll-reveal`}>
        <h2 className={styles.testTitle}>Voices of the ClownSupport Community</h2>
        <div className={styles.testGrid}>
          <div className={`${styles.testCard} glow-card`} data-tilt>
            <p className={styles.testQuote}>
              "Using ClownSupport is highly encouraging. When I donated to the food relief project, my impact was updated instantly, and I immediately generated my official support certificate. It is the most transparent platform I have used."
            </p>
            <div className={styles.testAuthor}>
              <div className={styles.avatar}>SC</div>
              <div>
                <h4>Sarah Connor</h4>
                <p>Verified Donor since 2025</p>
              </div>
            </div>
          </div>
          <div className={`${styles.testCard} glow-card`} data-tilt>
            <p className={styles.testQuote}>
              "Being able to log my community volunteer hours and watch my profile points grow keeps me motivated. It turns charity into an interactive, rewarding experience that builds real trust."
            </p>
            <div className={styles.testAuthor}>
              <div className={styles.avatar}>JD</div>
              <div>
                <h4>John Doe</h4>
                <p>Community Volunteer</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 16. LATEST NEWS & UPDATES */}
      <section className={`${styles.newsSection} scroll-reveal`}>
        <div className={styles.sectionHeader}>
          <h2>Latest News & Bulletins</h2>
          <p>Recent project releases, NGO dispatches, and field updates.</p>
        </div>
        <div className={styles.newsGrid}>
          <div className={`${styles.newsCard} glass-panel`}>
            <span>July 02, 2026</span>
            <h4>Solar Well Deployments in Rajasthan Completed</h4>
            <p>Medical teams confirm clean water grids are operational, cutting waterborne illnesses by 90%.</p>
          </div>
          <div className={`${styles.newsCard} glass-panel`}>
            <span>June 28, 2026</span>
            <h4>Why Gamification Inspires Younger Gen Donors</h4>
            <p>A recent report reveals dynamic badges and calendars boost repeat support by 60%.</p>
          </div>
          <div className={`${styles.newsCard} glass-panel`}>
            <span>June 15, 2026</span>
            <h4>Gaza field hospital dispatches 100 new medical chest boxes</h4>
            <p>Trauma aid shipments have been verified on ledger logs and reached designated clinics.</p>
          </div>
        </div>
      </section>

      {/* 17. FAQ ACCORDION SECTION */}
      <section id="faq" className={`${styles.faqSection} scroll-reveal`}>
        <div className={styles.sectionHeader}>
          <h2>Frequently Asked Questions</h2>
          <p>Find answers to common questions about donation tracking, certificates, and sandbox data.</p>
        </div>
        <div className={styles.faqList}>
          {[
            {
              q: 'How transparent is the donation tracking?',
              a: 'Extremely. Every donation updates your dashboard instantly, generates a cryptographic Certificate of Appreciation, and traces mock transaction logs in real time.',
            },
            {
              q: 'What is the sandbox model on ClownSupport?',
              a: 'This platform runs a real-time reactive sandbox. All transactions, points, and logs simulate real activities, demonstrating how high-end philanthropy platforms verify aid.',
            },
            {
              q: 'Can I volunteer without donating money?',
              a: 'Yes! You can log mock community service hours directly in your dashboard to earn impact points and unlock community badges.',
            },
            {
              q: 'How does the certificate print option work?',
              a: 'Once you donate, a verifiable certificate is logged on your Rewards page. You can click "View Certificate" to open a printable layout and export it as a PDF.',
            },
          ].map((faq, idx) => (
            <div key={idx} className={`${styles.faqItem} glass-panel`}>
              <button onClick={() => toggleFaq(idx)} className={styles.faqQuestion}>
                <span>{faq.q}</span>
                <span className={styles.faqArrow}>{openFaq === idx ? '−' : '+'}</span>
              </button>
              <div className={`${styles.faqAnswer} ${openFaq === idx ? styles.faqAnswerOpen : ''}`}>
                <p>{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 18. NEWSLETTER SUBSCRIBE SECTION */}
      <section className={`${styles.newsletterSection} scroll-reveal`}>
        <div className={styles.newsletterCard}>
          <div className={styles.newsletterGlow}></div>
          <h3>Join the ClownSupport Circle</h3>
          <p>Subscribe to receive urgent crisis relief warnings and upcoming local events list.</p>
          {subscribed ? (
            <div className={styles.subscribeSuccess}>
              🎉 Thank you for subscribing! We will keep you updated.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className={styles.subscribeForm}>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter your email address"
                className={styles.subInput}
              />
              <button type="submit" className="btn-primary">
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>

      {/* 19. FINAL CALL TO ACTION */}
      <section className={`${styles.finalCtaSection} scroll-reveal`}>
        <div className={styles.finalCtaCard}>
          <div className={styles.ctaGlow}></div>
          <h2>Together We Can Change Lives</h2>
          <p>Join thousands of global citizens building verified direct aid streams today.</p>
          <div className={styles.finalCtaButtons}>
            <Link href="/explore" className="btn-primary">
              Donate to Cause
            </Link>
            <Link href="/dashboard" className="btn-secondary">
              Volunteer Time
            </Link>
            <Link href="/explore" className="btn-secondary" style={{ borderStyle: 'dashed' }}>
              Suggest a Cause
            </Link>
          </div>
        </div>
      </section>
      
    </div>
  );
}
