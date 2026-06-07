// ─── Verification Credentials Controller (Admin) ────────────────────────────────
// Manages IDFY / Cashfree API credentials:
//   GET    /api/admin/settings/verification-apis — get all (masked)
//   POST   /api/admin/settings/verification-apis — save/update credentials (encrypted)
//   DELETE /api/admin/settings/verification-apis/:provider — remove a provider's credentials
//
// Credentials are encrypted before storage, masked when retrieved.
// ────────────────────────────────────────────────────────────────────────────────

import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';
import { encrypt, decrypt, testEncryption } from '../../../config/encryption';
import { AppError } from '../../../middlewares/error.middleware';

// Supported verification providers
const PROVIDERS: Record<string, { name: string; keys: string[]; labels: Record<string, string> }> = {
  IDFY: {
    name: 'IDFY',
    keys: ['IDFY_API_KEY', 'IDFY_ACCOUNT_ID'],
    labels: { IDFY_API_KEY: 'API Key', IDFY_ACCOUNT_ID: 'Account ID' },
  },
  CASHFREE: {
    name: 'Cashfree',
    keys: ['CASHFREE_APP_ID', 'CASHFREE_SECRET_KEY'],
    labels: { CASHFREE_APP_ID: 'App ID', CASHFREE_SECRET_KEY: 'Secret Key' },
  },
};

// Settings keys for status and active method
const ACTIVE_METHOD_KEY = 'VERIFICATION_ACTIVE_METHOD';
const STATUS_KEY_PREFIX = 'VERIFICATION_STATUS_';

/**
 * Mask a credential value for display.
 * Shows only last 4 characters, rest replaced with bullets.
 */
function maskValue(value: string): string {
  if (value.length <= 4) return '●'.repeat(value.length);
  return '●'.repeat(value.length - 4) + value.slice(-4);
}

class VerificationApisController {

  /**
   * GET /api/admin/settings/verification-apis
   * Returns all providers with their masked credentials, status, and active method.
   */
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Verify encryption is working
      if (!testEncryption()) {
        throw new AppError('Encryption system error. Check ENCRYPTION_KEY.', 500);
      }

      // Fetch all verification-related settings from DB
      const allKeys: string[] = [];
      for (const providerConfig of Object.values(PROVIDERS)) {
        allKeys.push(...providerConfig.keys);
      }
      allKeys.push(ACTIVE_METHOD_KEY, `${STATUS_KEY_PREFIX}IDFY`, `${STATUS_KEY_PREFIX}CASHFREE`);

      const allSettings = await (prisma as any).global_settings.findMany({
        where: { key: { in: allKeys } },
      });

      const settingsMap = new Map<string, string>(
        allSettings.map((s: any) => [s.key, s.value] as [string, string])
      );

      // Build response for each provider
      const providers: any[] = [];

      for (const [providerKey, providerConfig] of Object.entries(PROVIDERS)) {
        const credentials: any = {};
        let hasCredentials = false;

        for (const key of providerConfig.keys) {
          const encryptedValue = settingsMap.get(key);
          if (encryptedValue) {
            try {
              const decrypted = decrypt(encryptedValue);
              credentials[key] = {
                label: providerConfig.labels[key],
                masked: maskValue(decrypted),
                configured: true,
              };
              hasCredentials = true;
            } catch {
              credentials[key] = {
                label: providerConfig.labels[key],
                masked: '',
                configured: false,
              };
            }
          } else {
            credentials[key] = {
              label: providerConfig.labels[key],
              masked: '',
              configured: false,
            };
          }
        }

        // Get status (enabled/disabled)
        const statusValue = settingsMap.get(`${STATUS_KEY_PREFIX}${providerKey}`);
        const enabled = statusValue === 'true';

        providers.push({
          id: providerKey,
          name: providerConfig.name,
          credentials,
          hasCredentials,
          enabled,
        });
      }

      // Get active verification method
      const activeMethod = settingsMap.get(ACTIVE_METHOD_KEY) || '';

      res.status(200).json({
        success: true,
        data: {
          providers,
          activeMethod,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/admin/settings/verification-apis
   * Save or update credentials for a provider.
   * Body: { provider: 'IDFY'|'CASHFREE', credentials: { KEY: 'value', ... }, enabled: boolean }
   */
  async save(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { provider, credentials, enabled, activeMethod } = req.body;

      // Verify encryption is working
      if (!testEncryption()) {
        throw new AppError('Encryption system error. Check ENCRYPTION_KEY.', 500);
      }

      // Validate provider
      if (provider && !PROVIDERS[provider]) {
        throw new AppError(`Invalid provider: ${provider}. Must be one of: ${Object.keys(PROVIDERS).join(', ')}`, 400);
      }

      const upsertPromises: Promise<any>[] = [];

      // Encrypt and store each credential
      if (provider && credentials) {
        const providerConfig = PROVIDERS[provider];

        for (const key of providerConfig.keys) {
          const value = credentials[key];
          if (value && value.trim()) {
            const encrypted = encrypt(value.trim());
            upsertPromises.push(
              (prisma as any).global_settings.upsert({
                where: { key },
                update: { value: encrypted },
                create: { key, value: encrypted },
              })
            );
          }
        }

        // Update enabled status
        if (typeof enabled === 'boolean') {
          upsertPromises.push(
            (prisma as any).global_settings.upsert({
              where: { key: `${STATUS_KEY_PREFIX}${provider}` },
              update: { value: String(enabled) },
              create: { key: `${STATUS_KEY_PREFIX}${provider}`, value: String(enabled) },
            })
          );
        }
      }

      // Update active method if provided
      if (activeMethod !== undefined) {
        if (activeMethod && !PROVIDERS[activeMethod]) {
          throw new AppError(`Invalid active method: ${activeMethod}`, 400);
        }
        upsertPromises.push(
          (prisma as any).global_settings.upsert({
            where: { key: ACTIVE_METHOD_KEY },
            update: { value: activeMethod || '' },
            create: { key: ACTIVE_METHOD_KEY, value: activeMethod || '' },
          })
        );
      }

      await Promise.all(upsertPromises);

      console.log(`[Admin] Verification API credentials updated for: ${provider || 'activeMethod'}`);

      res.status(200).json({
        success: true,
        message: `Verification credentials ${provider ? `for ${provider} ` : ''}saved successfully`,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/admin/settings/verification-apis/:provider
   * Remove all credentials for a provider.
   */
  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const providerKey = req.params.provider as string;

      if (!PROVIDERS[providerKey]) {
        throw new AppError(`Invalid provider: ${providerKey}`, 400);
      }

      const providerConfig = PROVIDERS[providerKey];

      // Delete all credential keys + status key for this provider
      await (prisma as any).global_settings.deleteMany({
        where: {
          key: {
            in: [...providerConfig.keys, `${STATUS_KEY_PREFIX}${providerKey}`],
          },
        },
      });

      // If this was the active method, clear it
      const activeSetting = await (prisma as any).global_settings.findUnique({
        where: { key: ACTIVE_METHOD_KEY },
      });
      if (activeSetting?.value === providerKey) {
        await (prisma as any).global_settings.update({
          where: { key: ACTIVE_METHOD_KEY },
          data: { value: '' },
        });
      }

      console.log(`[Admin] Verification API credentials removed for: ${providerKey}`);

      res.status(200).json({
        success: true,
        message: `Credentials for ${providerConfig.name} removed successfully`,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new VerificationApisController();
