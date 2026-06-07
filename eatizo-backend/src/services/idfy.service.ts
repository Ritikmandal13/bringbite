// ─── Bank Account Verification Service ──────────────────────────────────────────
// Supports multiple providers (IDFY, Cashfree).
// Reads the active provider from the database, then:
//   1. Fetches encrypted API credentials from the database
//   2. Decrypts them in memory
//   3. Calls the appropriate API for bank account verification
//   4. Returns the result
//
// Credentials are NEVER logged or exposed — only decrypted at call time.
// ────────────────────────────────────────────────────────────────────────────────

import prisma from '../config/database';
import { decrypt } from '../config/encryption';

// API endpoints
const IDFY_SYNC_URL = 'https://eve.idfy.com/v3/tasks/sync/verify_with_source/bank_account';
const CASHFREE_VERIFY_URL = 'https://api.cashfree.com/verification/bank-account/verify';

interface BankVerificationResult {
  verified: boolean;
  accountName?: string;
  bankName?: string;
  message: string;
  provider?: string;
  rawResponse?: any; // Only in dev mode
}

/**
 * Get the currently active verification method from the database.
 * Returns 'IDFY', 'CASHFREE', or null if none configured.
 */
async function getActiveMethod(): Promise<string | null> {
  const setting = await (prisma as any).global_settings.findUnique({
    where: { key: 'VERIFICATION_ACTIVE_METHOD' },
  });

  if (!setting || !setting.value) return null;

  // Also check if that provider is enabled
  const statusSetting = await (prisma as any).global_settings.findUnique({
    where: { key: `VERIFICATION_STATUS_${setting.value}` },
  });

  if (statusSetting?.value !== 'true') return null;

  return setting.value;
}

/**
 * Fetch and decrypt credentials for a given provider.
 */
async function getCredentials(keys: string[]): Promise<Record<string, string>> {
  const settings = await (prisma as any).global_settings.findMany({
    where: { key: { in: keys } },
  });

  const result: Record<string, string> = {};
  for (const setting of settings) {
    result[setting.key] = decrypt(setting.value);
  }

  // Check all keys are present
  for (const key of keys) {
    if (!result[key]) {
      throw new Error(`Missing credential: ${key}. Please configure via admin panel.`);
    }
  }

  return result;
}

// ─── IDFY Provider ──────────────────────────────────────────────────────────────

async function verifyViaIdfy(
  accountNumber: string,
  ifscCode: string
): Promise<BankVerificationResult> {
  const creds = await getCredentials(['IDFY_API_KEY', 'IDFY_ACCOUNT_ID']);

  const requestBody = {
    task_id: `bank_verify_${Date.now()}`,
    group_id: `eatizo_delivery_${Date.now()}`,
    data: {
      account_number: accountNumber,
      ifsc: ifscCode.toUpperCase(),
    },
  };

  const response = await fetch(IDFY_SYNC_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': creds.IDFY_API_KEY,
      'account-id': creds.IDFY_ACCOUNT_ID,
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error('[IDFY] API error:', response.status, errorBody);
    if (response.status === 401 || response.status === 403) {
      throw new Error('IDFY authentication failed. Please check API credentials.');
    }
    throw new Error(`IDFY API returned status ${response.status}`);
  }

  const result = await response.json();
  return parseIdfyResponse(result);
}

function parseIdfyResponse(response: any): BankVerificationResult {
  try {
    const result = response?.result || response;
    const status = result?.source_output?.status
      || result?.status
      || response?.status;

    const sourceOutput = result?.source_output || result;

    if (
      status === 'completed' ||
      status === 'id_found' ||
      status === 'success' ||
      sourceOutput?.account_exists === 'YES' ||
      sourceOutput?.account_status === 'active' ||
      sourceOutput?.name_at_bank
    ) {
      return {
        verified: true,
        accountName: sourceOutput?.name_at_bank
          || sourceOutput?.registered_name
          || sourceOutput?.beneficiary_name
          || undefined,
        bankName: sourceOutput?.bank_name || undefined,
        message: 'Bank account verified successfully',
        provider: 'IDFY',
      };
    }

    if (
      status === 'id_not_found' ||
      status === 'failed' ||
      sourceOutput?.account_exists === 'NO'
    ) {
      return {
        verified: false,
        message: 'Bank account verification failed. Please check your account number and IFSC code.',
        provider: 'IDFY',
      };
    }

    if (status === 'in_progress' || status === 'pending') {
      return {
        verified: false,
        message: 'Verification is still processing. Please try again in a few seconds.',
        provider: 'IDFY',
      };
    }

    console.warn('[IDFY] Unexpected response structure:', JSON.stringify(response));
    return {
      verified: false,
      message: 'Unable to verify bank account at this time. Please try again later.',
      provider: 'IDFY',
    };
  } catch (error) {
    console.error('[IDFY] Error parsing response:', error);
    return {
      verified: false,
      message: 'Unable to verify bank account at this time. Please try again later.',
      provider: 'IDFY',
    };
  }
}

// ─── Cashfree Provider ──────────────────────────────────────────────────────────

async function verifyViaCashfree(
  accountNumber: string,
  ifscCode: string
): Promise<BankVerificationResult> {
  const creds = await getCredentials(['CASHFREE_APP_ID', 'CASHFREE_SECRET_KEY']);

  const requestBody = {
    bank_account: accountNumber,
    ifsc: ifscCode.toUpperCase(),
  };

  const response = await fetch(CASHFREE_VERIFY_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-client-id': creds.CASHFREE_APP_ID,
      'x-client-secret': creds.CASHFREE_SECRET_KEY,
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error('[Cashfree] API error:', response.status, errorBody);
    if (response.status === 401 || response.status === 403) {
      throw new Error('Cashfree authentication failed. Please check API credentials.');
    }
    throw new Error(`Cashfree API returned status ${response.status}`);
  }

  const result = await response.json();
  return parseCashfreeResponse(result);
}

function parseCashfreeResponse(response: any): BankVerificationResult {
  try {
    if (
      response?.account_status === 'VALID' ||
      response?.account_exists === 'YES' ||
      response?.valid === true
    ) {
      return {
        verified: true,
        accountName: response?.registered_name
          || response?.name_at_bank
          || undefined,
        bankName: response?.bank_name || undefined,
        message: 'Bank account verified successfully',
        provider: 'CASHFREE',
      };
    }

    return {
      verified: false,
      message: response?.message || 'Bank account verification failed. Please check your details.',
      provider: 'CASHFREE',
    };
  } catch (error) {
    console.error('[Cashfree] Error parsing response:', error);
    return {
      verified: false,
      message: 'Unable to verify bank account at this time. Please try again later.',
      provider: 'CASHFREE',
    };
  }
}

// ─── Public API ─────────────────────────────────────────────────────────────────

/**
 * Verify a bank account using the currently active verification provider.
 * Reads the active method from the database, fetches + decrypts credentials,
 * and calls the appropriate third-party API.
 *
 * @param accountNumber - Bank account number to verify
 * @param ifscCode - IFSC code of the bank branch
 * @returns Verification result with account holder name if successful
 */
export async function verifyBankAccount(
  accountNumber: string,
  ifscCode: string
): Promise<BankVerificationResult> {
  // Determine which provider to use
  const activeMethod = await getActiveMethod();

  if (!activeMethod) {
    throw new Error(
      'No verification provider is configured and enabled. Please set up credentials via admin panel.'
    );
  }

  let result: BankVerificationResult;

  switch (activeMethod) {
    case 'IDFY':
      result = await verifyViaIdfy(accountNumber, ifscCode);
      break;
    case 'CASHFREE':
      result = await verifyViaCashfree(accountNumber, ifscCode);
      break;
    default:
      throw new Error(`Unknown verification provider: ${activeMethod}`);
  }

  // In development, include the raw response for debugging
  if (process.env.NODE_ENV === 'development') {
    // rawResponse is set inside each provider's parser if needed
  }

  return result;
}
