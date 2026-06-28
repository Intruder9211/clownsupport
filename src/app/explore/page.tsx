'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useApp, Cause } from '@/context/AppContext';
import styles from './explore.module.css';

export default function ExploreCauses() {
  const { causes, donate, userName, setUserName } = useApp();
  const [selectedCause, setSelectedCause] = useState<Cause | null>(null);
  const [donationAmount, setDonationAmount] = useState<number>(25);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [donorName, setDonorName] = useState<string>(userName);
  const [donationSuccess, setDonationSuccess] = useState<boolean>(false);

  // Group causes into urgent (Yemen, Gaza) and other causes
  const urgentCauses = causes.filter((c) => c.id === 'yemen-relief' || c.id === 'gaza-medical');
  const otherCauses = causes.filter((c) => c.id !== 'yemen-relief' && c.id !== 'gaza-medical');

  const openDonateModal = (cause: Cause) => {
    setSelectedCause(cause);
    setDonorName(userName);
    setDonationSuccess(false);
    setDonationAmount(25);
    setCustomAmount('');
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

  const handleDonateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCause || donationAmount <= 0) return;

    // Set donor name in global state if changed
    if (donorName.trim() && donorName !== userName) {
      setUserName(donorName.trim());
    }

    donate(selectedCause.id, donationAmount);
    setDonationSuccess(true);

    // Auto-close modal after success message
    setTimeout(() => {
      closeDonateModal();
    }, 2000);
  };

  const calculateProgress = (raised: number, target: number) => {
    const pct = (raised / target) * 100;
    return Math.min(100, Math.round(pct));
  };

  return (
    <div className={`${styles.container} fade-in`}>
      <header className={styles.header}>
        <h1>Explore Causes & Donate</h1>
        <p className={styles.subtitle}>
          Your donations go directly towards crisis alleviation and long-term sustainable projects. 
          Choose a cause, fund it, and track its progress in real-time.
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
                        ${cause.raised.toLocaleString()} <span className={styles.targetLabel}>raised of ${cause.target.toLocaleString()}</span>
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
                        ${cause.raised.toLocaleString()} / ${cause.target.toLocaleString()}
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
                <p>Your donation of <strong>${donationAmount}</strong> has been successfully processed.</p>
                <p className={styles.successNote}>
                  ✨ <strong>+{donationAmount} impact points</strong> earned! Check your certificate on the rewards page.
                </p>
              </div>
            ) : (
              <form onSubmit={handleDonateSubmit} className={styles.form}>
                <h3>Support {selectedCause.name}</h3>
                <p className={styles.modalDesc}>{selectedCause.description}</p>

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
                  <label>Select Donation Amount</label>
                  <div className={styles.quickAmounts}>
                    {[10, 25, 50, 100, 250].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => handleQuickAmount(amt)}
                        className={`${styles.quickBtn} ${donationAmount === amt && !customAmount ? styles.quickBtnActive : ''}`}
                      >
                        ${amt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="custom-amount">Or Enter Custom Amount ($)</label>
                  <input
                    id="custom-amount"
                    type="number"
                    min="1"
                    placeholder="e.g. 500"
                    value={customAmount}
                    onChange={handleCustomAmountChange}
                    className={styles.inputField}
                  />
                </div>

                <div className={styles.summaryBox}>
                  <div className={styles.summaryItem}>
                    <span>Donation Amount:</span>
                    <strong>${donationAmount}</strong>
                  </div>
                  <div className={styles.summaryItem}>
                    <span>Points to be Earned:</span>
                    <strong className={styles.pointReward}>✨ {donationAmount} pts</strong>
                  </div>
                </div>

                <button type="submit" className="btn-primary">
                  Confirm Mock Donation &rarr;
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
