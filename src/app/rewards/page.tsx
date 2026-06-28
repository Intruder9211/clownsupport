'use client';

import React, { useState } from 'react';
import { useApp, Certificate, Badge } from '@/context/AppContext';
import styles from './rewards.module.css';

export default function RewardsAndBadges() {
  const { points, badges, certificates, userName } = useApp();
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);

  // Hardcoded leaderboard with current user dynamic score injected
  const baseLeaderboard = [
    { name: 'Emily Watson', points: 4200, rank: 1, isCurrentUser: false },
    { name: 'David Kim', points: 3500, rank: 2, isCurrentUser: false },
    { name: userName, points: points, rank: 3, isCurrentUser: true },
    { name: 'Michael Chen', points: 950, rank: 4, isCurrentUser: false },
    { name: 'Aria Vance', points: 600, rank: 5, isCurrentUser: false },
  ];

  // Sort leaderboard dynamically based on points
  const sortedLeaderboard = [...baseLeaderboard]
    .sort((a, b) => b.points - a.points)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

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

  return (
    <div className={`${styles.container} fade-in`}>
      <header className={styles.header}>
        <h1>Rewards & Hall of Fame</h1>
        <p className={styles.subtitle}>
          Earn points by donating to projects and volunteering. Build your profile, 
          unlock medals, and claim official certificates of support.
        </p>
      </header>

      {/* Stats Summary */}
      <section className={`${styles.statsSummary} scroll-reveal`}>
        <div className={`${styles.statBox} glow-card`} data-tilt>
          <span className={styles.statEmoji}>✨</span>
          <div>
            <h3>{points.toLocaleString()}</h3>
            <p>Your Current Impact Points</p>
          </div>
        </div>
        <div className={`${styles.statBox} glow-card`} data-tilt>
          <span className={styles.statEmoji}>🏆</span>
          <div>
            <h3>#{sortedLeaderboard.find((u) => u.isCurrentUser)?.rank || 3}</h3>
            <p>Your Leaderboard Rank</p>
          </div>
        </div>
        <div className={`${styles.statBox} glow-card`} data-tilt>
          <span className={styles.statEmoji}>🎖️</span>
          <div>
            <h3>{badges.filter((b) => b.unlocked).length} / {badges.length}</h3>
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
            {badges.map((badge: Badge) => (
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
            <div className={styles.leaderboardList}>
              {sortedLeaderboard.map((user) => (
                <div 
                  key={user.name} 
                  className={`${styles.leaderboardItem} ${user.isCurrentUser ? styles.currentUserRow : ''}`}
                >
                  <div className={styles.rankCol}>
                    <span className={styles.rankBadge}>{getRankBadge(user.rank)}</span>
                  </div>
                  <div className={styles.nameCol}>
                    <span className={styles.userName}>{user.name}</span>
                    {user.isCurrentUser && <span className={styles.meBadge}>You</span>}
                  </div>
                  <div className={styles.pointsCol}>
                    <strong>{user.points.toLocaleString()}</strong> <span className={styles.ptsLabel}>pts</span>
                  </div>
                </div>
              ))}
            </div>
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
            {certificates.map((cert: Certificate) => (
              <div key={cert.id} className={`${styles.certCard} glow-card`} data-tilt>
                <div className={styles.certCardHeader}>
                  <span className={styles.certStamp}>🏅 Verifiable</span>
                  <h3>{cert.causeName}</h3>
                </div>
                <div className={styles.certCardBody}>
                  <p>Donor: <strong>{cert.userName}</strong></p>
                  <p>Amount: <strong>${cert.amount}</strong></p>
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
                    ${selectedCert.amount.toLocaleString()} USD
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
                      <span className={styles.signatureLine}>VERIFIED STATE</span>
                      <p>Verification ID: {selectedCert.id}</p>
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
