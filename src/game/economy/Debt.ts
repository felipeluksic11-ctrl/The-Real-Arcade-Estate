import type { LoanState, MarketState } from "@game/state/GameStore";

/**
 * Interest rates vary by market cycle phase.
 * During bust, rates are low (encourages buying the dip).
 * During peak, rates are high (discourages over-leverage).
 */
const INTEREST_RATES: Record<string, number> = {
  recovery: 0.08,
  boom: 0.11,
  peak: 0.13,
  bust: 0.07,
};

/** Maximum loan-to-value ratio */
export const MAX_LTV = 0.75;

/** Loan term in months (turns) */
export const LOAN_TERM_MONTHS = 36;

/**
 * Get the current annual interest rate based on market cycle.
 */
export function getInterestRate(market: MarketState): number {
  return INTEREST_RATES[market.cyclePhase] ?? 0.10;
}

/**
 * Calculate the maximum loan amount for a property purchase.
 */
export function getMaxLoanAmount(propertyValue: number): number {
  return Math.floor(propertyValue * MAX_LTV);
}

/**
 * Calculate monthly payment for a loan (fixed-rate amortization).
 * Uses standard mortgage formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
 */
export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  termMonths: number,
): number {
  const monthlyRate = annualRate / 12;
  if (monthlyRate === 0) return principal / termMonths;
  const factor = Math.pow(1 + monthlyRate, termMonths);
  return Math.round((principal * monthlyRate * factor) / (factor - 1));
}

/**
 * Create a new loan for a property purchase.
 */
export function createLoan(
  propertyId: string,
  propertyValue: number,
  market: MarketState,
): LoanState {
  const principal = getMaxLoanAmount(propertyValue);
  const rate = getInterestRate(market);
  const monthly = calculateMonthlyPayment(principal, rate, LOAN_TERM_MONTHS);

  return {
    principal,
    interestRate: rate,
    monthlyPayment: monthly,
    turnsRemaining: LOAN_TERM_MONTHS,
    propertyId,
  };
}

/**
 * Process one month of loan payments.
 * Returns the updated loans array and total payment amount.
 * Loans with 0 turns remaining are removed (paid off).
 */
export function processLoanPayments(
  loans: LoanState[],
): { updatedLoans: LoanState[]; totalPayment: number; paidOff: string[] } {
  let totalPayment = 0;
  const paidOff: string[] = [];
  const updatedLoans: LoanState[] = [];

  for (const loan of loans) {
    if (loan.turnsRemaining <= 1) {
      // Final payment
      totalPayment += loan.monthlyPayment;
      paidOff.push(loan.propertyId);
    } else {
      totalPayment += loan.monthlyPayment;
      updatedLoans.push({
        ...loan,
        turnsRemaining: loan.turnsRemaining - 1,
      });
    }
  }

  return { updatedLoans, totalPayment, paidOff };
}

/**
 * Get total outstanding debt across all loans.
 */
export function getTotalDebt(loans: LoanState[]): number {
  return loans.reduce((sum, loan) => sum + loan.monthlyPayment * loan.turnsRemaining, 0);
}

/**
 * Get total monthly debt service.
 */
export function getMonthlyDebtService(loans: LoanState[]): number {
  return loans.reduce((sum, loan) => sum + loan.monthlyPayment, 0);
}
