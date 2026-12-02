/**
 * Racing score system tracking live accuracy rewards, vessel precision,
 * gate breach bonuses, time-based bonuses, and per-level best records.
 */
(function (ns) {
  'use strict';

  const STORAGE_KEY = 'hyphae_rush_records_v1';

  class ScoringSystem {
    constructor() {
      this.records = this._loadRecords();
      this.reset();
    }

    /** Load persisted best scores and times safely. */
    _loadRecords() {
      try {
        if (typeof localStorage === 'undefined') return {};
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (_) {
        return {};
      }
    }

    _saveRecords() {
      try {
        if (typeof localStorage === 'undefined') return;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.records));
      } catch (_) {
        // Ignore storage restrictions
      }
    }

    /** Reset per-run scoring state. */
    reset(levelDef = null) {
      this.levelDef = levelDef;
      this.liveScore = 0;
      this.accuracyPoints = 0;
      this.matchBonuses = 0;
      this.gateBonuses = 0;
      this.precisionSamples = [];
      this.awardedVesselMatches = new Set();
      this.awardedBullseyes = new Set();
      this.awardedGates = new Set();
      this.lastBreakdown = null;
    }

    /** Get best record for a level id. */
    getBestRecord(levelId) {
      return this.records[levelId] || null;
    }

    /** Return total best score summed across all recorded levels. */
    getTotalBestScore() {
      let sum = 0;
      for (const key of Object.keys(this.records)) {
        sum += this.records[key].bestScore || 0;
      }
      return sum;
    }

    /** Return whether Final Championship (Level 5) has been unlocked. */
    isChampionshipUnlocked() {
      return Boolean(this.records[5]);
    }

    /** Summarize campaign progression across all levels. */
    getCampaignSummary(totalLevels = 5) {
      const levelsCleared = Object.keys(this.records).filter((k) => Number(k) >= 1 && Number(k) <= totalLevels).length;
      return {
        levelsCleared,
        totalLevels,
        totalScore: this.getTotalBestScore(),
        championshipUnlocked: this.isChampionshipUnlocked()
      };
    }

    /**
     * Update live score during gameplay based on matched vessel accuracy and gate breaches.
     */
    update(dt, vessels, gatesList, tolerance) {
      for (let i = 0; i < vessels.length; i++) {
        const v = vessels[i];
        const err = Math.abs(v.fill - v.target);
        const closeness = Math.max(0, 1 - err / Math.max(0.01, tolerance * 3));
        this.precisionSamples.push(closeness);

        if (v.matched) {
          const isBullseye = err <= 0.015;
          const rate = isBullseye ? 42 : 24;
          this.accuracyPoints += rate * dt;

          if (!this.awardedVesselMatches.has(i)) {
            this.awardedVesselMatches.add(i);
            this.matchBonuses += 100;
          }
          if (isBullseye && !this.awardedBullseyes.has(i)) {
            this.awardedBullseyes.add(i);
            this.matchBonuses += 120;
          }
        }
      }

      for (let i = 0; i < gatesList.length; i++) {
        if (gatesList[i].breached && !this.awardedGates.has(i)) {
          this.awardedGates.add(i);
          this.gateBonuses += 250;
        }
      }

      this.liveScore = Math.round(this.accuracyPoints + this.matchBonuses + this.gateBonuses);
    }

    /**
     * Compute final score breakdown upon level win, including time & accuracy bonuses.
     */
    finalizeWin({ levelId, runTime, timeRemaining, parTime, vessels, tolerance, mistakes, timePenaltyTotal = 0, extraScorePenalty = 0 }) {
      const baseAndMatch = Math.round(this.accuracyPoints + this.matchBonuses + this.gateBonuses);

      // Final vessel precision reward (0..400 pts)
      let avgFinalAcc = 0;
      for (const v of vessels) {
        const err = Math.abs(v.fill - v.target);
        avgFinalAcc += Math.max(0, 1 - err / Math.max(0.01, tolerance));
      }
      avgFinalAcc = vessels.length > 0 ? avgFinalAcc / vessels.length : 0;
      const sampleAvg = this.precisionSamples.length > 0
        ? this.precisionSamples.reduce((a, b) => a + b, 0) / this.precisionSamples.length
        : avgFinalAcc;
      const precisionBonus = Math.round((avgFinalAcc * 0.65 + sampleAvg * 0.35) * 400);

      // Time-based bonuses: remaining seconds + under-par speed bonus
      const timeBonus = Math.round(Math.max(0, timeRemaining) * 15);
      const parBonus = parTime && runTime <= parTime ? 500 : 0;

      // Clean run vs mistake & timing penalty deductions
      const flawlessBonus = mistakes === 0 && timePenaltyTotal === 0 && extraScorePenalty === 0 ? 200 : 0;
      const mistakePenalty = mistakes * 75;
      const timingPenaltyScore = Math.round(timePenaltyTotal * 12) + extraScorePenalty;

      const totalScore = Math.max(
        0,
        baseAndMatch + precisionBonus + timeBonus + parBonus + flawlessBonus - mistakePenalty - timingPenaltyScore
      );

      const prev = this.records[levelId] || { bestScore: 0, bestTime: null };
      const isNewBestScore = totalScore > prev.bestScore;
      const isNewBestTime = prev.bestTime === null || runTime < prev.bestTime;

      this.records[levelId] = {
        bestScore: Math.max(prev.bestScore, totalScore),
        bestTime: prev.bestTime === null ? runTime : Math.min(prev.bestTime, runTime)
      };
      this._saveRecords();

      this.liveScore = totalScore;
      this.lastBreakdown = {
        baseAndMatch,
        precisionBonus,
        timeBonus,
        parBonus,
        flawlessBonus,
        mistakePenalty,
        timingPenaltyScore,
        timePenaltyTotal,
        totalScore,
        runTime,
        bestScore: this.records[levelId].bestScore,
        bestTime: this.records[levelId].bestTime,
        isNewBestScore,
        isNewBestTime
      };
      return this.lastBreakdown;
    }
  }

  ns.ScoringSystem = ScoringSystem;
})(window.HyphaeRush);
