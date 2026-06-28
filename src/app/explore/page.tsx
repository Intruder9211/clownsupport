'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useApp, Cause } from '@/context/AppContext';
import styles from './explore.module.css';

export default function ExploreCauses() {
  const { user, checkAuth, causes, donate, userName, setUserName } = useApp();
  const [selectedCause, setSelectedCause] = useState<Cause | null>(null);
  const [donationAmount, setDonationAmount] = useState<number>(1000); // Default ₹1000
  const [customAmount, setCustomAmount] = useState<string>('');
  const [donorName, setDonorName] = useState<string>(userName);
  const [paymentMethod, setPaymentMethod] = useState<string>('Razorpay');
  const [donationSuccess, setDonationSuccess] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Group causes into urgent (Yemen, Gaza) and other causes
  const urgentCauses = causes.filter((c) => c.id === 'yemen-relief' || c.id === 'gaza-medical');
  const otherCauses = causes.filter((c) => c.id !== 'yemen-relief' && c.id !== 'gaza-medical');

  const openDonateModal = (cause: Cause) => {
    // Mandatory Auth Check
    if (!user) {
      checkAuth('/explore');
      return;
    }
    setSelectedCause(cause);
    setDonorName(userName);
    setDonationSuccess(false);
    setDonationAmount(1000);
    setCustomAmount('');
    setPaymentMethod('Razorpay');
    setErrorMsg(null);
  };

  const closeDonateModal = () => {
    setSelectedCause(null);
  };

  const handleQuickAmount = (amount: number) => {
    setDonationAmount(amount);
    setCustomAmount('');
  };

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomAmount(val);
    const num = Number(val);
    if (!isNaN(num) && num > 0) {
      setDonationAmount(num);
    }
  };

  const handleDonateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCause || donationAmount <= 0) return;
    setLoading(true);
    setErrorMsg(null);

    // Set donor name in global state if changed
    if (donorName.trim() && donorName !== userName) {
      await setUserName(donorName.trim());
    }

    const res = await donate(selectedCause.id, donationAmount, paymentMethod);
    setLoading(false);

    if (res.success) {
      setDonationSuccess(true);
      // Auto-close modal after success message
      setTimeout(() => {
        closeDonateModal();
      }, 3000);
    } else {
      setErrorMsg(res.error || 'Payment failed. Please try again.');
    }
  };

  const calculateProgress = (raised: number, target: number) => {
    const pct = (raised / target) * 100;
    return Math.min(100, Math.round(pct));
  };

  // Indian Payment Methods List
  const paymentOptions = [
    { id: 'UPI', label: 'UPI (GPay / PhonePe)', icon: '📱' },
    { id: 'Razorpay', label: 'Razorpay Secure', icon: '💳' },
    { id: 'PhonePe', label: 'PhonePe Wallet', icon: '🟣' },
    { id: 'GooglePay', label: 'Google Pay', icon: '⚡' },
    { id: 'Paytm', label: 'Paytm UPI', icon: '🔹' },
    { id: 'NetBanking', label: 'Net Banking', icon: '🏦' },
    { id: 'Card', label: 'Credit/Debit Card', icon: '💳' }
  ];

  return (
    <div className={`${styles.container} fade-in`}>
      <header className={styles.header}>
        <h1>Explore Causes & Donate</h1>
        <p className={styles.subtitle}>
          Your donations go directly towards crisis alleviation and long-term sustainable projects in India. 
          Choose a cause, fund it in Indian Rupees (₹), and track its progress in real-time.
        </p>
      </header>

      {/* Urgent Appeals */}
      <section className={`${styles.section} scroll-reveal delay-100`}>
        <div className={styles.sectionTitleRow}>
          <span className={styles.urgentDot}></span>
          <h2>Urgent Appeals</h2>
        </div>
        <div className={styles.urgentGrid}>
          {urgentCauses.map((cause) => {
            const progress = calculateProgress(cause.raised, cause.target);
            return (
              <div key={cause.id} className={`${styles.urgentCard} glow-card`} data-tilt>
                <div className={styles.imageCol}>
                  <div className={styles.cardImageBg}></div>
                  <Image
                    src={cause.image}
                    alt={cause.name}
                    width={280}
                    height={200}
                    priority
                    className={cause.id === 'yemen-relief' ? styles.yemenImg : styles.gazaImg}
                  />
                  <span className={styles.cardCategory}>{cause.category}</span>
                </div>
                <div className={styles.contentCol}>
                  <h3>{cause.name}</h3>
                  <p>{cause.description}</p>
                  
                  <div className={styles.progressContainer}>
                    <div className={styles.progressTextRow}>
                      <span className={styles.raisedAmount}>
                        ₹{cause.raised.toLocaleString('en-IN')} <span className={styles.targetLabel}>raised of ₹{cause.target.toLocaleString('en-IN')}</span>
                      </span>
                      <span className={styles.progressPercent}>{progress}%</span>
                    </div>
                    <div className={styles.progressBarBg}>
                      <div className={styles.progressBarFill} style={{ width: `${progress}%` }}></div>
                    </div>
                  </div>

                  <button
                    onClick={() => openDonateModal(cause)}
                    className="btn-primary"
                  >
                    Donate to Cause
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* General Causes */}
      <section className={`${styles.section} scroll-reveal delay-200`}>
        <h2 className={styles.generalHeader}>All Support Programs</h2>
        <div className={styles.generalGrid}>
          {otherCauses.map((cause) => {
            const progress = calculateProgress(cause.raised, cause.target);
            return (
              <div key={cause.id} className={`${styles.generalCard} glow-card`} data-tilt>
                <div className={styles.generalImageWrapper}>
                  <div className={styles.cardImageBgSmall}></div>
                  <Image
                    src={cause.image}
                    alt={cause.name}
                    width={180}
                    height={140}
                    className={styles.generalCardImg}
                  />
                  <span className={styles.cardCategory}>{cause.category}</span>
                </div>
                <div className={styles.generalCardContent}>
                  <h3>{cause.name}</h3>
                  <p>{cause.description}</p>

                  <div className={styles.progressContainer}>
                    <div className={styles.progressTextRow}>
                      <span className={styles.raisedLabel}>
                        ₹{cause.raised.toLocaleString('en-IN')} / ₹{cause.target.toLocaleString('en-IN')}
                      </span>
                      <span className={styles.progressPercent}>{progress}%</span>
                    </div>
                    <div className={styles.progressBarBg}>
                      <div className={styles.progressBarFill} style={{ width: `${progress}%` }}></div>
                    </div>
                  </div>

                  <button
                    onClick={() => openDonateModal(cause)}
                    className="btn-secondary"
                  >
                    Support Cause
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Donation Form Modal */}
      {selectedCause && (
        <div className={styles.modalOverlay}>
          <div className={`${styles.modalCard} glass-panel fade-in`}>
            <button onClick={closeDonateModal} className={styles.closeBtn} aria-label="Close modal">
              &times;
            </button>

            {donationSuccess ? (
              <div className={styles.successScreen}>
                <span className={styles.successEmoji}>🎉</span>
                <h3>Thank You, {donorName}!</h3>
                <p>Your donation of <strong>₹{donationAmount.toLocaleString('en-IN')}</strong> via <strong>{paymentMethod}</strong> has been successfully processed.</p>
                <p className={styles.successNote}>
                  ✨ <strong>+{donationAmount.toLocaleString('en-IN')} impact points & XP</strong> earned! Check your certificate on the rewards page.
                </p>
              </div>
            ) : (
              <form onSubmit={handleDonateSubmit} className={styles.form}>
                <h3>Support {selectedCause.name}</h3>
                <p className={styles.modalDesc}>{selectedCause.description}</p>

                {errorMsg && <div className={styles.errorAlert}>{errorMsg}</div>}

                <div className={styles.formGroup}>
                  <label htmlFor="donor-name">Your Name (for Impact Certificate)</label>
                  <input
                    id="donor-name"
                    type="text"
                    required
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    className={styles.inputField}
                    placeholder="Enter your name"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Select Donation Amount (₹)</label>
                  <div className={styles.quickAmounts}>
                    {[500, 1000, 2000, 5000, 10000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => handleQuickAmount(amt)}
                        className={`${styles.quickBtn} ${donationAmount === amt && !customAmount ? styles.quickBtnActive : ''}`}
                      >
                        ₹{amt.toLocaleString('en-IN')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="custom-amount">Or Enter Custom Amount (₹)</label>
                  <input
                    id="custom-amount"
                    type="number"
                    min="10"
                    placeholder="e.g. 2500"
                    value={customAmount}
                    onChange={handleCustomAmountChange}
                    className={styles.inputField}
                  />
                </div>

                {/* Simulated Payment Gateway Selection */}
                <div className={styles.formGroup}>
                  <label>Choose Secure Payment Gateway</label>
                  <div className={styles.paymentGrid}>
                    {paymentOptions.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaymentMethod(opt.id)}
                        className={`${styles.paymentBtn} ${paymentMethod === opt.id ? styles.paymentBtnActive : ''}`}
                      >
                        <span className={styles.payIcon}>{opt.icon}</span>
                        <span className={styles.payLabel}>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.summaryBox}>
                  <div className={styles.summaryItem}>
                    <span>Donation Amount:</span>
                    <strong>₹{donationAmount.toLocaleString('en-IN')}</strong>
                  </div>
                  <div className={styles.summaryItem}>
                    <span>Points to be Earned:</span>
                    <strong className={styles.pointReward}>✨ {donationAmount.toLocaleString('en-IN')} pts</strong>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="btn-primary" 
                  style={{ width: '100%', padding: '0.85rem' }}
                  disabled={loading}
                >
                  {loading ? 'Processing Secure Transaction...' : `Pay ₹${donationAmount.toLocaleString('en-IN')} Now`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
