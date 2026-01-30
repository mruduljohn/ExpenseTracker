/**
 * SMS Service - Handles reading SMS, live scanning, and background processing
 */

import { PermissionsAndroid, Platform, NativeModules, NativeEventEmitter } from 'react-native';
import { smsParser, ParsedTransaction, SMSMessage } from '../parsers/SMSParser';

// We'll use react-native-get-sms-android for reading SMS
// and create a native module for live SMS listening

export interface SMSScanProgress {
  total: number;
  processed: number;
  parsed: number;
  currentSender: string;
}

export interface SMSScanResult {
  totalMessages: number;
  parsedTransactions: number;
  transactions: ParsedTransaction[];
  errors: string[];
}

class SMSServiceClass {
  private isListening = false;
  private listeners: ((transaction: ParsedTransaction) => void)[] = [];

  /**
   * Request all necessary SMS permissions
   */
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      console.log('SMS reading is only supported on Android');
      return false;
    }

    try {
      const permissions = [
        PermissionsAndroid.PERMISSIONS.READ_SMS,
        PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
      ];

      const results = await PermissionsAndroid.requestMultiple(permissions);

      const allGranted = Object.values(results).every(
        result => result === PermissionsAndroid.RESULTS.GRANTED
      );

      if (allGranted) {
        console.log('All SMS permissions granted');
        return true;
      } else {
        console.log('Some SMS permissions denied:', results);
        return false;
      }
    } catch (error) {
      console.error('Error requesting SMS permissions:', error);
      return false;
    }
  }

  /**
   * Check if SMS permissions are granted
   */
  async hasPermissions(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;

    try {
      const readSMS = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.READ_SMS
      );
      const receiveSMS = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.RECEIVE_SMS
      );

      return readSMS && receiveSMS;
    } catch (error) {
      console.error('Error checking SMS permissions:', error);
      return false;
    }
  }

  /**
   * Read all SMS messages from device
   * Uses react-native-get-sms-android under the hood
   */
  async readAllSMS(
    onProgress?: (progress: SMSScanProgress) => void,
    maxMessages: number = 5000,
    daysBack: number = 365
  ): Promise<SMSMessage[]> {
    if (Platform.OS !== 'android') {
      return [];
    }

    const hasPerms = await this.hasPermissions();
    if (!hasPerms) {
      const granted = await this.requestPermissions();
      if (!granted) {
        throw new Error('SMS permissions not granted');
      }
    }

    // Calculate date filter (messages from last N days)
    const minDate = Date.now() - (daysBack * 24 * 60 * 60 * 1000);

    try {
      // Using SmsAndroid module
      const SmsAndroid = NativeModules.SmsAndroid;

      if (!SmsAndroid) {
        console.warn('SmsAndroid module not available, using mock data');
        return this.getMockSMSForTesting();
      }

      return new Promise((resolve, reject) => {
        const filter = {
          box: 'inbox',
          minDate: minDate,
          maxCount: maxMessages,
        };

        SmsAndroid.list(
          JSON.stringify(filter),
          (fail: string) => {
            console.error('Failed to read SMS:', fail);
            reject(new Error(fail));
          },
          (count: number, smsList: string) => {
            try {
              const messages: SMSMessage[] = JSON.parse(smsList).map((sms: any) => ({
                id: sms._id?.toString() || `sms_${Date.now()}_${Math.random()}`,
                address: sms.address || '',
                body: sms.body || '',
                date: parseInt(sms.date) || Date.now(),
              }));

              console.log(`Read ${messages.length} SMS messages`);
              resolve(messages);
            } catch (error) {
              reject(error);
            }
          }
        );
      });
    } catch (error) {
      console.error('Error reading SMS:', error);
      throw error;
    }
  }

  /**
   * Scan all SMS and parse transactions
   */
  async scanAllSMS(
    onProgress?: (progress: SMSScanProgress) => void
  ): Promise<SMSScanResult> {
    const errors: string[] = [];
    let messages: SMSMessage[] = [];

    try {
      messages = await this.readAllSMS(onProgress);
    } catch (error: any) {
      errors.push(error.message);
      // Use mock data for testing if SMS reading fails
      messages = this.getMockSMSForTesting();
    }

    const transactions: ParsedTransaction[] = [];
    let processed = 0;

    for (const sms of messages) {
      processed++;

      if (onProgress) {
        onProgress({
          total: messages.length,
          processed,
          parsed: transactions.length,
          currentSender: sms.address,
        });
      }

      if (smsParser.isBankSMS(sms.address, sms.body)) {
        try {
          const parsed = smsParser.parseTransaction(sms);
          if (parsed && parsed.confidence >= 0.5) {
            transactions.push(parsed);
          }
        } catch (error: any) {
          errors.push(`Error parsing SMS from ${sms.address}: ${error.message}`);
        }
      }
    }

    // Sort by date descending
    transactions.sort((a, b) => b.date.getTime() - a.date.getTime());

    return {
      totalMessages: messages.length,
      parsedTransactions: transactions.length,
      transactions,
      errors,
    };
  }

  /**
   * Start listening for new SMS messages
   */
  startLiveSMSListener(onNewTransaction: (transaction: ParsedTransaction) => void): void {
    if (this.isListening) {
      console.log('SMS listener already running');
      this.listeners.push(onNewTransaction);
      return;
    }

    this.listeners.push(onNewTransaction);
    this.isListening = true;

    // Setup native event listener for incoming SMS
    try {
      const SMSListener = NativeModules.SMSListener;
      if (SMSListener) {
        const eventEmitter = new NativeEventEmitter(SMSListener);

        eventEmitter.addListener('onSMSReceived', (sms: any) => {
          const message: SMSMessage = {
            id: `sms_${Date.now()}`,
            address: sms.sender || sms.address || '',
            body: sms.body || sms.message || '',
            date: Date.now(),
          };

          if (smsParser.isBankSMS(message.address, message.body)) {
            const parsed = smsParser.parseTransaction(message);
            if (parsed && parsed.confidence >= 0.5) {
              this.notifyListeners(parsed);
            }
          }
        });

        console.log('Live SMS listener started');
      } else {
        console.warn('SMSListener native module not available');
      }
    } catch (error) {
      console.error('Error starting SMS listener:', error);
    }
  }

  /**
   * Stop listening for new SMS
   */
  stopLiveSMSListener(): void {
    this.isListening = false;
    this.listeners = [];
    console.log('Live SMS listener stopped');
  }

  /**
   * Notify all listeners of new transaction
   */
  private notifyListeners(transaction: ParsedTransaction): void {
    for (const listener of this.listeners) {
      try {
        listener(transaction);
      } catch (error) {
        console.error('Error notifying listener:', error);
      }
    }
  }

  /**
   * Get mock SMS data for testing when real SMS is not available
   */
  private getMockSMSForTesting(): SMSMessage[] {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;

    return [
      {
        id: 'mock_1',
        address: 'HDFCBK',
        body: 'Rs.2,499.00 debited from A/c XX4523 on 30-01-26 at AMAZON. Avl Bal: Rs.45,230.50. If not done by you, call 18002586161.',
        date: now,
      },
      {
        id: 'mock_2',
        address: 'ICICIB',
        body: 'ICICI Bank Acct XX5821 credited with Rs.65,000.00 on 28-Jan-26. Info: NEFT from ACME CORP SALARY JAN26. Avl Bal Rs.1,25,580.50.',
        date: now - day * 2,
      },
      {
        id: 'mock_3',
        address: 'SBIINB',
        body: 'Your A/c X1234 debited by Rs.850 on 29Jan26 for UPI txn to swiggy@axisbank. UPI Ref: 402930123456. If not done by u call 18001234567.',
        date: now - day,
      },
      {
        id: 'mock_4',
        address: 'AXISBK',
        body: 'INR 4,500.00 spent on Axis Bank Credit Card XX6789 at UBER INDIA on 27-Jan-26. Avl Limit: INR 95,500.00.',
        date: now - day * 3,
      },
      {
        id: 'mock_5',
        address: 'HDFCCC',
        body: 'Rs 1,299 spent on HDFC Bank Credit Card ending 5678 at NETFLIX on 25-Jan-26. Available limit: Rs 48,701.',
        date: now - day * 5,
      },
      {
        id: 'mock_6',
        address: 'KOTAKB',
        body: 'Kotak Bank: Rs.35,000 credited to A/c XX9012 on 26Jan26 by IMPS from MR JOHN DOE. Ref 402612345678. Bal Rs.89,500.',
        date: now - day * 4,
      },
      {
        id: 'mock_7',
        address: 'PAYTM',
        body: 'Rs. 250.00 paid to ZOMATO via Paytm UPI. UPI Ref: PTM123456789. Paytm Wallet Bal: Rs. 1,250.',
        date: now - day * 6,
      },
      {
        id: 'mock_8',
        address: 'SBICRD',
        body: 'SBI Card: Rs.6,200 debited from card ending 3456 on 24Jan26 at FLIPKART. Avl Limit Rs.43,800. Not you? Call 1800111122.',
        date: now - day * 6,
      },
      {
        id: 'mock_9',
        address: 'HDFCBK',
        body: 'ATM cash withdrawal of Rs.10,000 from A/c XX4523 on 23-01-26 at ATM-KORAMANGALA. Avl Bal Rs.35,230.50.',
        date: now - day * 7,
      },
      {
        id: 'mock_10',
        address: 'GPAY',
        body: 'Received Rs.5,000 from FRIEND via Google Pay. UPI Ref: 402312345678.',
        date: now - day * 8,
      },
    ];
  }
}

export const SMSService = new SMSServiceClass();
export default SMSService;
