'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import styles from './dashboard.module.css';

export default function UserDashboard() {
  const { 
    user,
    checkAuth,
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
  const [selectedCauseId, setSelectedCauseId] = useState(causes[0]?.id || 'yemen-relief');
  const [donateAmount, setDonateAmount] = useState<number>(1000);
  const [paymentMethod, setPaymentMethod] = useState<string>('Razorpay');
  const [donateSuccess, setDonateSuccess] = useState(false);
  const [donateLoading, setDonateLoading] = useState(false);
  const [donateError, setDonateError] = useState<string | null>(null);

  // Volunteer Form states
  const [volunteerHoursInput, setVolunteerHoursInput] = useState<number>(2);
  const [volunteerActivityName, setVolunteerActivityName] = useState<string>('Disaster Response Field Support');
  const [volunteerDate, setVolunteerDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [volunteerSuccess, setVolunteerSuccess] = useState(false);
  const [volunteerLoading, setVolunteerLoading] = useState(false);
  const [volunteerError, setVolunteerError] = useState<string | null>(null);

  // Edit Name states
  const [editNameMode, setEditNameMode] = useState(false);
  const [newNameInput, setNewNameInput] = useState(userName);

  // Auth Redirect Guard
  useEffect(() => {
    checkAuth('/dashboard');
  }, [user]);

  useEffect(() => {
    if (causes.length > 0 && !selectedCauseId) {
      setSelectedCauseId(causes[0].id);
    }
  }, [causes]);

  const handleNameSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newNameInput.trim()) {
      await setUserName(newNameInput.trim());
      setEditNameMode(false);
    }
  };

  const handleDonateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCauseId || donateAmount <= 0) return;
    setDonateLoading(true);
    setDonateError(null);

    const res = await donate(selectedCauseId, donateAmount, paymentMethod);
    setDonateLoading(false);

    if (res.success) {
      setDonateSuccess(true);
      setDonateAmount(1000);
      setTimeout(() => setDonateSuccess(false), 2500);
    } else {
      setDonateError(res.error || 'Payment processing failed');
    }
  };

  const handleVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (volunteerHoursInput <= 0 || !volunteerActivityName.trim()) return;
    setVolunteerLoading(true);
    setVolunteerError(null);

    const res = await logVolunteerHours(volunteerActivityName, volunteerHoursInput, volunteerDate);
    setVolunteerLoading(false);

    if (res.success) {
      setVolunteerSuccess(true);
      setTimeout(() => setVolunteerSuccess(false), 2500);
    } else {
      setVolunteerError(res.error || 'Failed to log hours');
    }
  };

  // Generate date list for the contribution heatmap (past 120 days)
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

  const getContributionIntensity = (dateStr: string) => {
    const matchCount = donationDates.filter((d) => d === dateStr).length;
    if (matchCount === 0) return 0;
    if (matchCount === 1) return 1;
    if (matchCount === 2) return 2;
    return 3; // highest intensity
  };

  const formatDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (!user) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Verifying secure credentials...</p>
      </div>
    );
  }

  // UPI and Indian payment methods list
  const paymentOptions = [
    { id: 'UPI', label: 'UPI (GPay / PhonePe / Paytm)', icon: '📱' },
    { id: 'Razorpay', label: 'Razorpay Secure', icon: '💳' },
    { id: 'PhonePe', label: 'PhonePe', icon: '🟣' },
    { id: 'GooglePay', label: 'Google Pay', icon: '⚡' },
    { id: 'Paytm', label: 'Paytm', icon: '🔹' },
    { id: 'NetBanking', label: 'Net Banking', icon: '🏦' },
    { id: 'Card', label: 'Credit/Debit Card', icon: '💳' }
  ];

  return (
    <div className={`${styles.container} fade-in`}>
      {/* Header Profile */}
      <header className={`${styles.header} glass-panel`}>
        <div className={styles.profileArea}>
          <div className={styles.avatarLarge}>
            {userName.split(' ').map((n) => n[0]).join('').toUpperCase()}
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
            <p className={styles.memberSince}>ClownSupport {user.role} • Level {user.level} (XP: {user.xp.toLocaleString()})</p>
          </div>
        </div>
        
        <div className={styles.quickOverview}>
          <div className={styles.quickStat}>
            <span className={styles.qsLabel}>Impact Points</span>
            <span className={styles.qsVal}>✨ {points.toLocaleString('en-IN')}</span>
          </div>
          <div className={styles.quickStat}>
            <span className={styles.qsLabel}>Direct Donations</span>
            <span className={styles.qsVal}>💰 ₹{totalDonated.toLocaleString('en-IN')}</span>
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
              <h2>₹{totalDonated.toLocaleString('en-IN')}</h2>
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
              This grid visualizes your direct activity timeline. Darker cells indicate multiple logged contributions or donations on that date.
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
                    <p className={styles.certDetail}>Funded: <strong>₹{cert.amount.toLocaleString('en-IN')}</strong></p>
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
            <h3>💰 Log Secure Donation</h3>
            <p className={styles.formDesc}>Donate to any active cause. This simulates a real transaction and instantly rewards you with impact points, XP, and a downloadable certificate.</p>
            
            {donateError && <div className={styles.errorBanner}>{donateError}</div>}
            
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
                    <option key={c.id} value={c.id}>{c.name} (Goal: ₹{c.target.toLocaleString('en-IN')})</option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="donate-amount">Donation Amount (₹)</label>
                <input 
                  id="donate-amount"
                  type="number" 
                  min="50"
                  value={donateAmount}
                  onChange={(e) => setDonateAmount(Number(e.target.value))}
                  className={styles.inputField}
                  required
                />
              </div>

              {/* Indian Payment Gateway Simulator */}
              <div className={styles.formGroup}>
                <label htmlFor="pay-method-select">Choose Payment Method</label>
                <select 
                  id="pay-method-select"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className={styles.inputField}
                >
                  {paymentOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>{opt.icon} {opt.label}</option>
                  ))}
                </select>
              </div>

              <div className={styles.pointsEarnGlow}>
                <span>XP & Points to be earned:</span>
                <strong>✨ {donateAmount.toLocaleString('en-IN')} pts</strong>
              </div>

              <button type="submit" className="btn-primary" disabled={donateLoading}>
                {donateLoading ? 'Processing Secure payment...' : 'Pay with Razorpay / UPI Gateway'}
              </button>
              
              {donateSuccess && (
                <div className={styles.successMessage}>
                  🎉 Donation of ₹{donateAmount.toLocaleString('en-IN')} via {paymentMethod} processed successfully! points & certificate updated.
                </div>
              )}
            </form>
          </div>

          {/* Volunteer form */}
          <div className={`${styles.actionFormCard} glass-panel`}>
            <h3>🤝 Log Volunteer Hours</h3>
            <p className={styles.formDesc}>Log hours spent supporting local community works. Earns 50 impact points per hour and updates achievement badges.</p>
            
            {volunteerError && <div className={styles.errorBanner}>{volunteerError}</div>}
            
            <form onSubmit={handleVolunteerSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="volunteer-activity">Activity / Drive Name</label>
                <input 
                  id="volunteer-activity"
                  type="text" 
                  value={volunteerActivityName}
                  onChange={(e) => setVolunteerActivityName(e.target.value)}
                  className={styles.inputField}
                  required
                />
              </div>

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

              <div className={styles.formGroup}>
                <label htmlFor="volunteer-date">Activity Date</label>
                <input 
                  id="volunteer-date"
                  type="date"
                  value={volunteerDate}
                  onChange={(e) => setVolunteerDate(e.target.value)}
                  className={styles.inputField}
                  required
                />
              </div>

              <div className={styles.pointsEarnGlow} style={{ borderLeftColor: '#3b82f6' }}>
                <span>XP & Points to be earned:</span>
                <strong style={{ color: '#1d4ed8' }}>✨ {(volunteerHoursInput * 50).toLocaleString()} pts</strong>
              </div>

              <button type="submit" className="btn-primary" style={{ background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', boxShadow: '0 4px 14px rgba(3, 105, 161, 0.25)' }} disabled={volunteerLoading}>
                {volunteerLoading ? 'Saving log...' : 'Log Volunteer Time &rarr;'}
              </button>

              {volunteerSuccess && (
                <div className={styles.successMessage} style={{ background: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe' }}>
                  🎉 {volunteerHoursInput} volunteer hours logged successfully for "{volunteerActivityName}"! Points added.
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
            <p>Mock blockchain traces of your verified donation history in Indian Rupees (₹).</p>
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
                      <td className={styles.txAmt}><strong>₹{tx.amount.toLocaleString('en-IN')}</strong></td>
                      <td>{tx.date}</td>
                      <td className={styles.txPts}>✨ {tx.pointsGained.toLocaleString('en-IN')}</td>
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
