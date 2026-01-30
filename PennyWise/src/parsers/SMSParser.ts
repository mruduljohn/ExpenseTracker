/**
 * Comprehensive SMS Parser for Indian Bank Transactions
 * Supports: HDFC, ICICI, SBI, Axis, Kotak, Yes Bank, IndusInd,
 * IDFC, RBL, Federal, PNB, BOB, Canara, Union Bank
 * Also supports: Credit Cards, UPI, Wallets (Paytm, PhonePe, GPay)
 */

export interface ParsedTransaction {
  amount: number;
  type: 'expense' | 'income';
  accountNumber?: string;
  bankName?: string;
  cardType?: 'debit' | 'credit';
  merchant?: string;
  upiId?: string;
  referenceNumber?: string;
  balanceAfter?: number;
  date: Date;
  isUPI: boolean;
  isATM: boolean;
  isEMI: boolean;
  isRefund: boolean;
  rawMessage: string;
  confidence: number; // 0-1 confidence score
}

export interface SMSMessage {
  id: string;
  address: string; // Sender
  body: string;
  date: number; // Timestamp
}

// Bank sender IDs
const BANK_SENDERS = [
  // HDFC
  'HDFCBK', 'HDFCBN', 'HDFCCC', 'HDFC', 'HDFCCARD',
  // ICICI
  'ICICIB', 'ICICIBANK', 'ICICIC', 'ICICI', 'ICICIP',
  // SBI
  'SBIBNK', 'SBICRD', 'SBIINB', 'SBIPSG', 'SBI', 'SBISMS', 'SBIUPI',
  // Axis
  'AXISBK', 'AXISCC', 'AXIS', 'AXISBNK',
  // Kotak
  'KOTAKB', 'KOTAK', 'KMBANK', 'KOTAKCC',
  // Yes Bank
  'YESBNK', 'YESBK', 'YESBANK',
  // IndusInd
  'INDBNK', 'INDUSIND', 'IBLBNK',
  // IDFC
  'IDFCFB', 'IDFCBK', 'IDFC',
  // RBL
  'RBLBNK', 'RBLCC', 'RBL',
  // Federal Bank
  'FEDBK', 'FEDBNK', 'FEDERAL',
  // PNB
  'PNBSMS', 'PNB', 'PNBBNK',
  // Bank of Baroda
  'BOBSMS', 'BOB', 'BOBANK',
  // Canara Bank
  'CANBNK', 'CANARABNK', 'CANARA',
  // Union Bank
  'UBISMS', 'UNIONBNK', 'UBI',
  // Standard Chartered
  'SCBANK', 'SCBINDIA', 'SCB',
  // Citi
  'CITIBNK', 'CITIBANK', 'CITI',
  // AMEX
  'AMEXIN', 'AMEX',
  // DBS
  'DBSBNK', 'DBS',
  // Others
  'BOBMSG', 'BOIIND', 'CENTBK', 'IOBCHN', 'PSBSMS',
  // UPI & Wallets
  'PYTMUP', 'PAYTM', 'GPAY', 'PHONEPE', 'AMAZONPAY', 'BHIM',
  // Generic
  'ATMSMS', 'BANKSMS', 'NEFTMS', 'IMPSMS', 'UPISMS',
];

// Amount patterns for different formats
const AMOUNT_PATTERNS = [
  /(?:RS\.?|INR|₹)\s*([0-9,]+\.?\d*)/gi,
  /(?:AMOUNT|AMT|TXN)[:\s]+(?:RS\.?|INR|₹)?\s*([0-9,]+\.?\d*)/gi,
  /(?:DEBITED|CREDITED|SPENT|RECEIVED|PAID|WITHDRAWN)[^\d]*(?:RS\.?|INR|₹)?\s*([0-9,]+\.?\d*)/gi,
  /([0-9,]+\.?\d*)\s*(?:RS\.?|INR|₹)/gi,
];

// Balance patterns
const BALANCE_PATTERNS = [
  /(?:AVL\.?\s*BAL|AVBL|AVAILABLE\s*BALANCE|BAL(?:ANCE)?)[:\s]*(?:RS\.?|INR|₹)?\s*([0-9,]+\.?\d*)/gi,
  /(?:NEW\s*BALANCE|UPDATED\s*BALANCE)[:\s]*(?:RS\.?|INR|₹)?\s*([0-9,]+\.?\d*)/gi,
  /(?:A\/C\s*BAL|ACCOUNT\s*BALANCE)[:\s]*(?:RS\.?|INR|₹)?\s*([0-9,]+\.?\d*)/gi,
];

// Account number patterns
const ACCOUNT_PATTERNS = [
  /(?:A\/C|AC|ACCT|ACCOUNT)[:\s]*(?:NO\.?)?[:\s]*[X*]*(\d{4,})/gi,
  /(?:CARD|CC)[:\s]*(?:NO\.?)?[:\s]*[X*]*(\d{4})/gi,
  /[X*]+(\d{4,6})/gi,
];

// UPI patterns
const UPI_PATTERNS = [
  /(?:VIA|TO|FROM|UPI)[:\s]*([A-Za-z0-9._-]+@[A-Za-z]+)/gi,
  /([A-Za-z0-9._-]+@(?:ybl|okhdfcbank|okaxis|okicici|oksbi|paytm|upi|apl|fbl|ibl|axisbank|sbi|icici|hdfc))/gi,
];

// Reference number patterns
const REFERENCE_PATTERNS = [
  /(?:REF\.?\s*(?:NO\.?)?|REFNO|TXN\s*(?:ID|NO)|TRANS\s*(?:ID|NO)|REFERENCE)[:\s]*([A-Z0-9]+)/gi,
  /(?:UPI\s*REF|UTR)[:\s]*([A-Z0-9]+)/gi,
  /(?:IMPS|NEFT|RTGS)[:\s]*REF[:\s]*([A-Z0-9]+)/gi,
];

// Merchant extraction patterns
const MERCHANT_PATTERNS = [
  /(?:AT|TO|FROM|VIA|INFO)[:\s]*([A-Za-z0-9\s&._-]+?)(?:\s+ON|\s+REF|\s+AVL|\s+BAL|\s+A\/C|\s+UPI|\s+VIA|$)/gi,
  /(?:PAID TO|RECEIVED FROM|SENT TO|TRF TO|TRF FROM)[:\s]*([A-Za-z0-9\s&._-]+)/gi,
  /(?:MERCHANT|PAYEE|BENEFICIARY)[:\s]*([A-Za-z0-9\s&._-]+)/gi,
];

class SMSParserService {
  /**
   * Check if SMS is a bank transaction message
   */
  isBankSMS(sender: string, body: string): boolean {
    const normalizedSender = sender.toUpperCase().replace(/[^A-Z0-9]/g, '');

    // Check if sender matches known bank patterns
    const senderMatch = BANK_SENDERS.some(bankSender =>
      normalizedSender.includes(bankSender) ||
      sender.toUpperCase().includes(bankSender)
    );

    if (senderMatch) return true;

    // Check body for transaction keywords
    const bodyUpper = body.toUpperCase();
    const transactionKeywords = [
      'DEBITED', 'CREDITED', 'WITHDRAWN', 'DEPOSITED',
      'SPENT', 'RECEIVED', 'TRANSFERRED', 'PAYMENT',
      'TXN', 'TRANSACTION', 'A/C', 'ACCT',
      'UPI', 'NEFT', 'IMPS', 'RTGS',
      'ATM', 'POS', 'ECOM', 'INB',
    ];

    return transactionKeywords.some(keyword => bodyUpper.includes(keyword));
  }

  /**
   * Parse SMS message into transaction data
   */
  parseTransaction(sms: SMSMessage): ParsedTransaction | null {
    const body = sms.body;
    const bodyUpper = body.toUpperCase();

    // Skip non-transactional messages
    if (this.isPromotionalOrOTP(bodyUpper)) {
      return null;
    }

    // Determine transaction type
    const type = this.determineTransactionType(bodyUpper);
    if (!type) return null;

    // Extract amount
    const amount = this.extractAmount(body);
    if (!amount || amount <= 0) return null;

    // Extract other details
    const accountNumber = this.extractAccountNumber(body);
    const bankName = this.extractBankName(sms.address, body);
    const cardType = this.extractCardType(bodyUpper);
    const merchant = this.extractMerchant(body);
    const upiId = this.extractUPIId(body);
    const referenceNumber = this.extractReferenceNumber(body);
    const balanceAfter = this.extractBalance(body);

    // Determine special transaction types
    const isUPI = bodyUpper.includes('UPI') || !!upiId;
    const isATM = bodyUpper.includes('ATM') || bodyUpper.includes('CASH WITHDRAWAL');
    const isEMI = bodyUpper.includes('EMI');
    const isRefund = bodyUpper.includes('REFUND') || bodyUpper.includes('REVERSAL');

    // Calculate confidence score
    const confidence = this.calculateConfidence(amount, accountNumber, merchant, type);

    return {
      amount,
      type,
      accountNumber,
      bankName,
      cardType,
      merchant,
      upiId,
      referenceNumber,
      balanceAfter,
      date: new Date(sms.date),
      isUPI,
      isATM,
      isEMI,
      isRefund,
      rawMessage: body,
      confidence,
    };
  }

  /**
   * Determine if message is promotional or OTP
   */
  private isPromotionalOrOTP(bodyUpper: string): boolean {
    const skipPatterns = [
      'OTP', 'ONE TIME PASSWORD', 'VERIFICATION CODE',
      'OFFER', 'CASHBACK OFFER', 'REWARD POINTS',
      'APPLY NOW', 'CLICK HERE', 'HURRY',
      'LIMITED PERIOD', 'FESTIVE OFFER',
      'PRE-APPROVED', 'ELIGIBLE FOR LOAN',
      'STATEMENT READY', 'BILL GENERATED',
      'MINIMUM DUE', 'PAYMENT DUE DATE',
    ];

    return skipPatterns.some(pattern => bodyUpper.includes(pattern)) &&
           !bodyUpper.includes('DEBITED') &&
           !bodyUpper.includes('CREDITED') &&
           !bodyUpper.includes('WITHDRAWN');
  }

  /**
   * Determine transaction type (expense/income)
   */
  private determineTransactionType(bodyUpper: string): 'expense' | 'income' | null {
    const expenseKeywords = [
      'DEBITED', 'DEBIT', 'SPENT', 'WITHDRAWN', 'WITHDRAWAL',
      'PAID', 'PAYMENT', 'PURCHASE', 'SENT', 'TRANSFER TO',
      'TRF TO', 'CHARGED', 'USED AT', 'POS', 'ECOM',
    ];

    const incomeKeywords = [
      'CREDITED', 'CREDIT', 'RECEIVED', 'DEPOSITED', 'DEPOSIT',
      'REFUND', 'REVERSAL', 'TRANSFER FROM', 'TRF FROM',
      'CASHBACK', 'INTEREST', 'SALARY', 'NEFT CR', 'IMPS CR',
    ];

    const isExpense = expenseKeywords.some(k => bodyUpper.includes(k));
    const isIncome = incomeKeywords.some(k => bodyUpper.includes(k));

    // Handle conflicting cases
    if (isExpense && isIncome) {
      // Check for specific patterns
      if (bodyUpper.includes('REFUND') || bodyUpper.includes('REVERSAL')) {
        return 'income';
      }
      if (bodyUpper.includes('DEBITED') && !bodyUpper.includes('CREDITED')) {
        return 'expense';
      }
      if (bodyUpper.includes('CREDITED') && !bodyUpper.includes('DEBITED')) {
        return 'income';
      }
    }

    if (isExpense) return 'expense';
    if (isIncome) return 'income';
    return null;
  }

  /**
   * Extract amount from SMS
   */
  private extractAmount(body: string): number | null {
    for (const pattern of AMOUNT_PATTERNS) {
      pattern.lastIndex = 0; // Reset regex
      const matches = [...body.matchAll(pattern)];
      for (const match of matches) {
        const amountStr = match[1].replace(/,/g, '');
        const amount = parseFloat(amountStr);
        if (!isNaN(amount) && amount > 0 && amount < 100000000) {
          return amount;
        }
      }
    }
    return null;
  }

  /**
   * Extract balance from SMS
   */
  private extractBalance(body: string): number | null {
    for (const pattern of BALANCE_PATTERNS) {
      pattern.lastIndex = 0;
      const match = pattern.exec(body);
      if (match) {
        const balanceStr = match[1].replace(/,/g, '');
        const balance = parseFloat(balanceStr);
        if (!isNaN(balance) && balance >= 0) {
          return balance;
        }
      }
    }
    return null;
  }

  /**
   * Extract account number from SMS
   */
  private extractAccountNumber(body: string): string | null {
    for (const pattern of ACCOUNT_PATTERNS) {
      pattern.lastIndex = 0;
      const match = pattern.exec(body);
      if (match) {
        return match[1];
      }
    }
    return null;
  }

  /**
   * Extract bank name from sender and body
   */
  private extractBankName(sender: string, body: string): string | null {
    const bankPatterns: [RegExp, string][] = [
      [/HDFC/i, 'HDFC Bank'],
      [/ICICI/i, 'ICICI Bank'],
      [/SBI|STATE BANK/i, 'State Bank of India'],
      [/AXIS/i, 'Axis Bank'],
      [/KOTAK/i, 'Kotak Mahindra Bank'],
      [/YES\s*BANK|YESBNK/i, 'Yes Bank'],
      [/INDUS|INDUSIND/i, 'IndusInd Bank'],
      [/IDFC/i, 'IDFC First Bank'],
      [/RBL/i, 'RBL Bank'],
      [/FEDERAL/i, 'Federal Bank'],
      [/PNB|PUNJAB NATIONAL/i, 'Punjab National Bank'],
      [/BOB|BANK OF BARODA/i, 'Bank of Baroda'],
      [/CANARA/i, 'Canara Bank'],
      [/UNION/i, 'Union Bank of India'],
      [/SCB|STANDARD CHARTERED/i, 'Standard Chartered'],
      [/CITI/i, 'Citibank'],
      [/AMEX|AMERICAN EXPRESS/i, 'American Express'],
      [/DBS/i, 'DBS Bank'],
      [/BOI|BANK OF INDIA/i, 'Bank of India'],
      [/CENTRAL BANK/i, 'Central Bank of India'],
      [/IOB|INDIAN OVERSEAS/i, 'Indian Overseas Bank'],
      [/PSB|PUNJAB SIND/i, 'Punjab & Sind Bank'],
    ];

    const combined = `${sender} ${body}`;
    for (const [pattern, name] of bankPatterns) {
      if (pattern.test(combined)) {
        return name;
      }
    }
    return null;
  }

  /**
   * Extract card type
   */
  private extractCardType(bodyUpper: string): 'debit' | 'credit' | undefined {
    if (bodyUpper.includes('CREDIT CARD') || bodyUpper.includes('CC ')) {
      return 'credit';
    }
    if (bodyUpper.includes('DEBIT CARD') || bodyUpper.includes('DC ')) {
      return 'debit';
    }
    if (bodyUpper.includes('CARD') && !bodyUpper.includes('A/C')) {
      return 'credit'; // Assume credit if just "card" mentioned
    }
    return undefined;
  }

  /**
   * Extract merchant/payee name
   */
  private extractMerchant(body: string): string | null {
    for (const pattern of MERCHANT_PATTERNS) {
      pattern.lastIndex = 0;
      const match = pattern.exec(body);
      if (match) {
        let merchant = match[1].trim();
        // Clean up merchant name
        merchant = merchant.replace(/\s+/g, ' ').trim();
        if (merchant.length > 3 && merchant.length < 50) {
          return merchant;
        }
      }
    }

    // Try to extract from UPI format
    const upiMatch = body.match(/(?:VPA|UPI)[:\s]*([^\s@]+)@/i);
    if (upiMatch) {
      return upiMatch[1].replace(/[._-]/g, ' ').trim();
    }

    return null;
  }

  /**
   * Extract UPI ID
   */
  private extractUPIId(body: string): string | null {
    for (const pattern of UPI_PATTERNS) {
      pattern.lastIndex = 0;
      const match = pattern.exec(body);
      if (match) {
        return match[1].toLowerCase();
      }
    }
    return null;
  }

  /**
   * Extract reference number
   */
  private extractReferenceNumber(body: string): string | null {
    for (const pattern of REFERENCE_PATTERNS) {
      pattern.lastIndex = 0;
      const match = pattern.exec(body);
      if (match) {
        return match[1];
      }
    }
    return null;
  }

  /**
   * Calculate confidence score for parsed transaction
   */
  private calculateConfidence(
    amount: number | null,
    accountNumber: string | null,
    merchant: string | null,
    type: 'expense' | 'income' | null
  ): number {
    let score = 0;

    if (amount && amount > 0) score += 0.4;
    if (type) score += 0.25;
    if (accountNumber) score += 0.2;
    if (merchant) score += 0.15;

    return Math.min(score, 1);
  }

  /**
   * Batch parse multiple SMS messages
   */
  parseMultiple(messages: SMSMessage[]): ParsedTransaction[] {
    const transactions: ParsedTransaction[] = [];

    for (const sms of messages) {
      if (this.isBankSMS(sms.address, sms.body)) {
        const parsed = this.parseTransaction(sms);
        if (parsed && parsed.confidence >= 0.5) {
          transactions.push(parsed);
        }
      }
    }

    // Sort by date descending
    transactions.sort((a, b) => b.date.getTime() - a.date.getTime());

    return transactions;
  }
}

export const smsParser = new SMSParserService();
export default smsParser;
