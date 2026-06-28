'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import styles from './dashboard.module.css';

export default function UserDashboard() {
  const { 
    userName, 
    setUserName,
    totalDonated, 
    volunteeredHours, 
    supportedProjectsCount, 
    points, 
    causes, 
    transactions, 
    certificates, 
    donationDates,
    donate,
    logVolunteerHours 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'actions' | 'history'>('overview');
  
  // Donate Form states
  const [selectedCauseId, setSelectedCauseId] = useState(causes[0]?.id || '');
  const [donateAmount, setDonateAmount] = useState<number>(50);
  const [donateSuccess, setDonateSuccess] = useState(false);

  // Volunteer Form states
  const [volunteerHoursInput, setVolunteerHoursInput] = useState<number>(2);
  const [volunteerSuccess, setVolunteerSuccess] = useState(false);

  // Edit Name states
  const [editNameMode, setEditNameMode] = useState(false);
  const [newNameInput, setNewNameInput] = useState(userName);

  const handleNameSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (newNameInput.trim()) {
      setUserName(newNameInput.trim());
      setEditNameMode(false);
    }
  };

  const handleDonateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCauseId && donateAmount > 0) {
      donate(selectedCauseId, donateAmount);
      setDonateSuccess(true);
      setTimeout(() => setDonateSuccess(false), 2500);
    }
  };

  const handleVolunteerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (volunteerHoursInput > 0) {
      logVolunteerHours(volunteerHoursInput);
      setVolunteerSuccess(true);
      setTimeout(() => setVolunteerSuccess(false), 2500);
    }
  };

  // Generate date list for the contribution heatmap (past 120 days to make it compact and highly responsive)
  const generateHeatmapDates = () => {
    const dates = [];
    const today = new Date();
    // 17 weeks * 7 days = 119 days
    for (let i = 118; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };

  const heatmapDates = generateHeatmapDates();

  // Find transaction count on a specific date to determine color shades
  const getContributionIntensity = (dateStr: string) => {
    // Count matches in donationDates
    const matchCount = donationDates.filter((d) => d === dateStr).length;
    // Check points/actions logged or count match
    if (matchCount === 0) return 0;
    if (matchCount === 1) return 1;
    if (matchCount === 2) return 2;
    return 3; // highest intensity
  };

  const formatDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className={`${styles.container} fade-in`}>
      {/* Header Profile */}
      <header className={`${styles.header} glass-panel`}>
        <div className={styles.profileArea}>
          <div className={styles.avatarLarge}>
            {userName.split(' ').map((n) => n[0]).join('')}
          </div>
          <div>
            {editNameMode ? (
              <form onSubmit={handleNameSave} className={styles.editNameForm}>
                <input 
                  type="text" 
                  value={newNameInput}
                  onChange={(e) => setNewNameInput(e.target.value)}
                  className={styles.nameInput}
                  maxLength={30}
                  required
                  autoFocus
                />
                <button type="submit" className={styles.saveBtn}>Save</button>
                <button type="button" onClick={() => setEditNameMode(false)} className={styles.cancelBtn}>Cancel</button>
              </form>
            ) : (
              <div className={styles.nameRow}>
                <h1>{userName}</h1>
                <button onClick={() => { setNewNameInput(userName); setEditNameMode(true); }} className={styles.editBtn} title="Edit Name">
                  ✏️ Edit
                </button>
              </div>
            )}
            <p className={styles.memberSince}>ClownSupport Hero • Level {Math.floor(points / 1000) + 1}</p>
          </div>
        </div>
        
        <div className={styles.quickOverview}>
          <div className={styles.quickStat}>
            <span className={styles.qsLabel}>Impact Points</span>
            <span className={styles.qsVal}>✨ {points.toLocaleString()}</span>
          </div>
          <div className={styles.quickStat}>
            <span className={styles.qsLabel}>Direct Donations</span>
            <span className={styles.qsVal}>💰 ${totalDonated.toLocaleString()}</span>
          </div>
        </div>
      </header>

      {/* Tabs Menu */}
      <nav className={styles.tabNav}>
        <button 
          onClick={() => setActiveTab('overview')} 
          className={`${styles.tabBtn} ${activeTab === 'overview' ? styles.tabBtnActive : ''}`}
        >
          📈 Overview & Heatmap
        </button>
        <button 
          onClick={() => setActiveTab('actions')} 
          className={`${styles.tabBtn} ${activeTab === 'actions' ? styles.tabBtnActive : ''}`}
        >
          ⚡ Log Activity
        </button>
        <button 
          onClick={() => setActiveTab('history')} 
          className={`${styles.tabBtn} ${activeTab === 'history' ? styles.tabBtnActive : ''}`}
        >
          📜 Transaction History
        </button>
      </nav>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className={styles.tabContent}>
          {/* Stats Grid */}
          <div className={styles.statsGrid}>
            <div className={`${styles.cardStat} glow-card`} data-tilt>
              <div className={styles.statHeading}>
                <span>💰 Total Contributed</span>
                <span className={styles.cardGlowDot} style={{ background: '#10b981' }}></span>
              </div>
              <h2>${totalDonated.toLocaleString()}</h2>
              <p>Direct aid matching secure humanitarian targets.</p>
            </div>
            
            <div className={`${styles.cardStat} glow-card`} data-tilt>
              <div className={styles.statHeading}>
                <span>⏱️ Volunteered Time</span>
                <span className={styles.cardGlowDot} style={{ background: '#3b82f6' }}></span>
              </div>
              <h2>{volunteeredHours} hrs</h2>
              <p>Direct support logged in communities globally.</p>
            </div>

            <div className={`${styles.cardStat} glow-card`} data-tilt>
              <div className={styles.statHeading}>
                <span>🌍 Causes Supported</span>
                <span className={styles.cardGlowDot} style={{ background: '#a78bfa' }}></span>
              </div>
              <h2>{supportedProjectsCount}</h2>
              <p>Unique crisis response streams funded by you.</p>
            </div>
          </div>

          {/* Heatmap Section */}
          <div className={`${styles.heatmapSection} glass-panel scroll-reveal`}>
            <h3>Impact Contribution Heatmap</h3>
            <p className={styles.heatmapDesc}>
              This grid visualizes your direct sandbox activity timeline. Darker cells indicate multiple logged contributions or donations on that date.
            </p>
            
            <div className={styles.heatmapScrollContainer}>
              <div className={styles.heatmapGrid}>
                {heatmapDates.map((dateStr) => {
                  const intensity = getContributionIntensity(dateStr);
                  return (
                    <div 
                      key={dateStr}
                      className={`${styles.heatmapCell} ${styles[`intensity-${intensity}`]}`}
                      title={`${formatDateLabel(dateStr)}: ${intensity === 0 ? 'No activity' : intensity + ' impact event(s)'}`}
                    ></div>
                  );
                })}
              </div>
            </div>
            <div className={styles.heatmapLegend}>
              <span>Less</span>
              <div className={`${styles.legendCell} ${styles['intensity-0']}`}></div>
              <div className={`${styles.legendCell} ${styles['intensity-1']}`}></div>
              <div className={`${styles.legendCell} ${styles['intensity-2']}`}></div>
              <div className={`${styles.legendCell} ${styles['intensity-3']}`}></div>
              <span>More</span>
            </div>
          </div>

          {/* Quick Certificates Row */}
          <div className={`${styles.quickCerts} scroll-reveal`}>
            <div className={styles.sectionTitleRow}>
              <h2>Verifiable Certificates</h2>
              <Link href="/rewards" className={styles.linkUnderline}>View all certificates &rarr;</Link>
            </div>
            
            {certificates.length === 0 ? (
              <div className={styles.emptyCard}>
                <p>No certificates earned yet. Make a donation in the "Log Activity" tab to generate one!</p>
              </div>
            ) : (
              <div className={styles.certsGrid}>
                {certificates.slice(0, 2).map((cert) => (
                  <div key={cert.id} className={`${styles.certMiniCard} glow-card`}>
                    <div className={styles.certHeading}>
                      <span className={styles.badgeGold}>🏅 Official</span>
                      <h4>{cert.causeName}</h4>
                    </div>
                    <p className={styles.certDetail}>Donor: <strong>{cert.userName}</strong></p>
                    <p className={styles.certDetail}>Funded: <strong>${cert.amount}</strong></p>
                    <Link href="/rewards" className="btn-secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                      Open Certificate
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Log Activity Tab */}
      {activeTab === 'actions' && (
        <div className={`${styles.tabContent} ${styles.splitGrid}`}>
          {/* Donate form */}
          <div className={`${styles.actionFormCard} glass-panel`}>
            <h3>💰 Log Mock Donation</h3>
            <p className={styles.formDesc}>Donate to any active cause. This simulates a real transaction and instantly rewards you with impact points and a downloadable PDF certificate.</p>
            
            <form onSubmit={handleDonateSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="cause-select">Select Cause</label>
                <select 
                  id="cause-select"
                  value={selectedCauseId} 
                  onChange={(e) => setSelectedCauseId(e.target.value)}
                  className={styles.inputField}
                >
                  {causes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} (Goal: ${c.target.toLocaleString()})</option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="donate-amount">Donation Amount ($)</label>
                <input 
                  id="donate-amount"
                  type="number" 
                  min="5"
                  value={donateAmount}
                  onChange={(e) => setDonateAmount(Number(e.target.value))}
                  className={styles.inputField}
                  required
                />
              </div>

              <div className={styles.pointsEarnGlow}>
                <span>Points to be earned:</span>
                <strong>✨ {donateAmount.toLocaleString()} pts</strong>
              </div>

              <button type="submit" className="btn-primary">
                Confirm Mock Donation &rarr;
              </button>
              
              {donateSuccess && (
                <div className={styles.successMessage}>
                  🎉 Donation of ${donateAmount} processed successfully! points & certificate updated.
                </div>
              )}
            </form>
          </div>

          {/* Volunteer form */}
          <div className={`${styles.actionFormCard} glass-panel`}>
            <h3>🤝 Log Volunteer Hours</h3>
            <p className={styles.formDesc}>Log hours spent supporting local community works. Earns 50 impact points per hour and updates achievement badges.</p>
            
            <form onSubmit={handleVolunteerSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="volunteer-hours">Hours Volunteered</label>
                <input 
                  id="volunteer-hours"
                  type="number" 
                  min="0.5" 
                  step="0.5"
                  value={volunteerHoursInput}
                  onChange={(e) => setVolunteerHoursInput(Number(e.target.value))}
                  className={styles.inputField}
                  required
                />
              </div>

              <div className={styles.pointsEarnGlow} style={{ borderLeftColor: '#3b82f6' }}>
                <span>Points to be earned:</span>
                <strong style={{ color: '#1d4ed8' }}>✨ {(volunteerHoursInput * 50).toLocaleString()} pts</strong>
              </div>

              <button type="submit" className="btn-primary" style={{ background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', boxShadow: '0 4px 14px rgba(3, 105, 161, 0.25)' }}>
                Log Volunteer Time &rarr;
              </button>

              {volunteerSuccess && (
                <div className={styles.successMessage} style={{ background: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe' }}>
                  🎉 {volunteerHoursInput} volunteer hours logged successfully! Points added.
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className={`${styles.tabContent} glass-panel`}>
          <div className={styles.historyHeading}>
            <h3>Direct Contributions History</h3>
            <p>Mock blockchain traces of your verified donation history in this session.</p>
          </div>

          {transactions.length === 0 ? (
            <div className={styles.emptyCard} style={{ background: 'transparent', border: 'none' }}>
              <p>No transactions logged yet.</p>
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.txTable}>
                <thead>
                  <tr>
                    <th>Tx ID</th>
                    <th>Cause Target</th>
                    <th>Amount</th>
                    <th>Date Logged</th>
                    <th>Points Gained</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className={styles.txHash}><code>{tx.id}</code></td>
                      <td className={styles.txName}>{tx.causeName}</td>
                      <td className={styles.txAmt}><strong>${tx.amount.toLocaleString()}</strong></td>
                      <td>{tx.date}</td>
                      <td className={styles.txPts}>✨ {tx.pointsGained.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
