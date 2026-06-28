'use client';

import React, { useState, useEffect } from 'react';
import { useApp, Certificate } from '@/context/AppContext';
import styles from './rewards.module.css';

interface LeaderboardItem {
  id: string;
  name: string;
  role: string;
  impactScore: number;
  xp: number;
  level: number;
  rank?: number;
  isCurrentUser?: boolean;
}

export default function RewardsAndBadges() {
  const { user, points, badges, certificates, userName } = useApp();
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState<boolean>(true);

  // Fetch Leaderboard from API
  useEffect(() => {
    const fetchLeaderboardData = async () => {
      try {
        const res = await fetch('/api/leaderboard');
        const data = await res.json();
        if (res.ok && data.success) {
          const items: LeaderboardItem[] = data.leaderboard.map((item: any, idx: number) => ({
            ...item,
            rank: idx + 1,
            isCurrentUser: user ? item.id === user.id : false
          }));
          setLeaderboard(items);
        } else {
          // Fallback mock
          setLeaderboard([
            { id: '1', name: 'Emily Watson', role: 'Donor', impactScore: 120000, xp: 120000, level: 120, rank: 1, isCurrentUser: false },
            { id: '2', name: 'David Kim', role: 'Donor', impactScore: 110000, xp: 110000, level: 110, rank: 2, isCurrentUser: false },
            { id: 'user', name: userName, role: user?.role || 'Donor', impactScore: points, xp: points, level: user?.level || 1, rank: 3, isCurrentUser: true },
            { id: '4', name: 'Michael Chen', role: 'Volunteer', impactScore: 950, xp: 950, level: 1, rank: 4, isCurrentUser: false },
            { id: '5', name: 'Aria Vance', role: 'Donor', impactScore: 600, xp: 600, level: 1, rank: 5, isCurrentUser: false },
          ]);
        }
      } catch (e) {
        console.error('Failed to load leaderboard', e);
      } finally {
        setLoadingLeaderboard(false);
      }
    };

    fetchLeaderboardData();
  }, [user, points, userName]);

  // Standard Badges matching the DB badge creations
  const allPossibleBadges = [
    { id: 'first-donor', title: 'First Donor', description: 'Unlocked by completing your first donation to any cause.', icon: '💖' },
    { id: 'super-volunteer', title: 'Super Volunteer', description: 'Unlocked by logging 10+ hours of community volunteer work.', icon: '🤝' },
    { id: 'community-champion', title: 'Community Champion', description: 'Unlocked by reaching 1,500+ total impact points.', icon: '👑' },
  ];

  // Map user unlocks
  const mappedBadges = allPossibleBadges.map(item => {
    const isUnlocked = badges.some(b => b.title.toLowerCase() === item.title.toLowerCase());
    return {
      ...item,
      unlocked: isUnlocked
    };
  });

  const openCertModal = (cert: Certificate) => {
    setSelectedCert(cert);
  };

  const closeCertModal = () => {
    setSelectedCert(null);
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const currentUserRank = leaderboard.find((u) => u.isCurrentUser)?.rank || 3;

  return (
    <div className={`${styles.container} fade-in`}>
      <header className={styles.header}>
        <h1>Rewards & Hall of Fame</h1>
        <p className={styles.subtitle}>
          Earn points by donating to projects in India and volunteering. Build your profile, 
          unlock medals, and claim official certificates of support.
        </p>
      </header>

      {/* Stats Summary */}
      <section className={`${styles.statsSummary} scroll-reveal`}>
        <div className={`${styles.statBox} glow-card`} data-tilt>
          <span className={styles.statEmoji}>✨</span>
          <div>
            <h3>{points.toLocaleString('en-IN')}</h3>
            <p>Your Current Impact Points</p>
          </div>
        </div>
        <div className={`${styles.statBox} glow-card`} data-tilt>
          <span className={styles.statEmoji}>🏆</span>
          <div>
            <h3>#{currentUserRank}</h3>
            <p>Your Leaderboard Rank</p>
          </div>
        </div>
        <div className={`${styles.statBox} glow-card`} data-tilt>
          <span className={styles.statEmoji}>🎖️</span>
          <div>
            <h3>{mappedBadges.filter((b) => b.unlocked).length} / {allPossibleBadges.length}</h3>
            <p>Badges Unlocked</p>
          </div>
        </div>
      </section>

      <div className={styles.mainGrid}>
        {/* Badges Grid */}
        <section className={`${styles.badgesSection} scroll-reveal delay-100`}>
          <h2>Your Achievement Badges</h2>
          <p className={styles.sectionDesc}>Perform tasks on ClownSupport to unlock these status badges.</p>
          
          <div className={styles.badgesGrid}>
            {mappedBadges.map((badge) => (
              <div 
                key={badge.id} 
                className={`${styles.badgeCard} ${badge.unlocked ? styles.badgeUnlocked : styles.badgeLocked}`}
                data-tilt={badge.unlocked ? "true" : undefined}
              >
                <div className={styles.badgeEmojiWrapper}>
                  <span className={styles.badgeEmoji}>{badge.icon}</span>
                  {!badge.unlocked && <span className={styles.lockOverlay}>🔒</span>}
                </div>
                <h3>{badge.title}</h3>
                <p>{badge.description}</p>
                <span className={badge.unlocked ? styles.statusTextActive : styles.statusTextLocked}>
                  {badge.unlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Leaderboard Section */}
        <section className={`${styles.leaderboardSection} scroll-reveal delay-200`}>
          <h2>Leaderboard</h2>
          <p className={styles.sectionDesc}>Top supporting heroes in the ClownSupport community.</p>

          <div className={styles.leaderboardCard}>
            {loadingLeaderboard ? (
              <p style={{ textAlign: 'center', padding: '2rem' }}>Recalculating rank database...</p>
            ) : (
              <div className={styles.leaderboardList}>
                {leaderboard.map((item) => (
                  <div 
                    key={item.id + '-' + item.name} 
                    className={`${styles.leaderboardItem} ${item.isCurrentUser ? styles.currentUserRow : ''}`}
                  >
                    <div className={styles.rankCol}>
                      <span className={styles.rankBadge}>{getRankBadge(item.rank || 0)}</span>
                    </div>
                    <div className={styles.nameCol}>
                      <span className={styles.userName}>{item.name}</span>
                      {item.isCurrentUser && <span className={styles.meBadge}>You</span>}
                    </div>
                    <div className={styles.pointsCol}>
                      <strong>{item.impactScore.toLocaleString('en-IN')}</strong> <span className={styles.ptsLabel}>pts</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Certificates Section */}
      <section className={`${styles.certificatesSection} scroll-reveal delay-300`}>
        <h2>Your Support Certificates</h2>
        <p className={styles.sectionDesc}>Each donation generates a verifiable Certificate of Support.</p>

        {certificates.length === 0 ? (
          <div className={styles.emptyCertificates}>
            <p>No certificates earned yet.</p>
            <p className={styles.emptySub}>Make a donation to any cause to generate your first official certificate.</p>
          </div>
        ) : (
          <div className={styles.certsGrid}>
            {certificates.map((cert) => (
              <div key={cert.id} className={`${styles.certCard} glow-card`} data-tilt>
                <div className={styles.certCardHeader}>
                  <span className={styles.certStamp}>🏅 Verifiable</span>
                  <h3>{cert.causeName}</h3>
                </div>
                <div className={styles.certCardBody}>
                  <p>Donor: <strong>{cert.userName}</strong></p>
                  <p>Amount: <strong>₹{cert.amount.toLocaleString('en-IN')}</strong></p>
                  <p>Date: {cert.date}</p>
                </div>
                <button 
                  onClick={() => openCertModal(cert)} 
                  className="btn-secondary"
                >
                  View Certificate
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Printable Certificate Modal */}
      {selectedCert && (
        <div className={styles.modalOverlay}>
          <div className={`${styles.certificateModal} glass-panel fade-in`}>
            <button onClick={closeCertModal} className={styles.closeBtn} aria-label="Close modal">
              &times;
            </button>
            
            <div className={styles.printableCertificate} id="certificate-print-area">
              <div className={styles.certBorderOuter}>
                <div className={styles.certBorderInner}>
                  <div className={styles.certHeader}>
                    <span className={styles.certLogo}>💚 ClownSupport</span>
                    <span className={styles.certDocType}>Official Support Certificate</span>
                  </div>

                  <h2 className={styles.certTitle}>Certificate of Appreciation</h2>
                  <p className={styles.certText}>This document officially certifies that</p>
                  <h3 className={styles.certUser}>{selectedCert.userName}</h3>
                  <p className={styles.certDescription}>
                    has generously supported the vital humanitarian project 
                    <strong> "{selectedCert.causeName}"</strong> 
                    with a direct contribution of
                  </p>
                  
                  <div className={styles.certAmountBadge}>
                    ₹{selectedCert.amount.toLocaleString('en-IN')} INR
                  </div>

                  <p className={styles.certBottomText}>
                    Their action contributes directly to changing lives and building a sustainable future. 
                    Verifiable transaction recorded on {selectedCert.date}.
                  </p>

                  <div className={styles.certSignatures}>
                    <div className={styles.sigBlock}>
                      <span className={styles.signatureLine}>ClownSupport Director</span>
                      <p>Director of Aid</p>
                    </div>
                    <div className={styles.sigBlock}>
                      <span className={styles.signatureLine}>VERIFIED REGISTRY</span>
                      <p>Certificate ID: {selectedCert.certificateId || selectedCert.id}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className={styles.modalActions}>
              <button onClick={() => window.print()} className="btn-primary">
                🖨️ Print or Save as PDF
              </button>
              <button onClick={closeCertModal} className="btn-secondary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
