// ─── Seed IDFY Credentials ──────────────────────────────────────────────────────
// One-time script to encrypt and store IDFY API credentials in the database.
// Run with: npx ts-node src/scripts/seed-idfy-credentials.ts
//
// This is a TEMPORARY solution until the admin panel is built.
// In production, admins will configure credentials via the admin panel.
// ────────────────────────────────────────────────────────────────────────────────

import dotenv from 'dotenv';
dotenv.config();

import { PrismaClient } from '@prisma/client';
import { encrypt, testEncryption } from '../config/encryption';

const prisma = new PrismaClient();

async function seedIdfyCredentials() {
  console.log('🔐 Seeding IDFY credentials...\n');

  // Step 1: Verify encryption is working
  if (!testEncryption()) {
    console.error('❌ Encryption test failed! Check your ENCRYPTION_KEY in .env');
    process.exit(1);
  }
  console.log('✅ Encryption test passed\n');

  // Step 2: Read raw credentials from .env
  const apiKey = process.env.IDFY_API_KEY;
  const accountId = process.env.IDFY_ACCOUNT_ID;

  if (!apiKey || !accountId) {
    console.error('❌ Missing IDFY_API_KEY or IDFY_ACCOUNT_ID in .env');
    console.error('   Add these to your .env file:\n');
    console.error('   IDFY_API_KEY=your-api-key-here');
    console.error('   IDFY_ACCOUNT_ID=your-account-id-here');
    process.exit(1);
  }

  // Step 3: Encrypt the credentials
  const encryptedApiKey = encrypt(apiKey);
  const encryptedAccountId = encrypt(accountId);

  console.log('🔒 Encrypted API Key:    ', encryptedApiKey.substring(0, 30) + '...');
  console.log('🔒 Encrypted Account ID: ', encryptedAccountId.substring(0, 30) + '...\n');

  // Step 4: Store in database (upsert to handle re-runs)
  await (prisma as any).global_settings.upsert({
    where: { key: 'IDFY_API_KEY' },
    update: { value: encryptedApiKey },
    create: { key: 'IDFY_API_KEY', value: encryptedApiKey },
  });

  await (prisma as any).global_settings.upsert({
    where: { key: 'IDFY_ACCOUNT_ID' },
    update: { value: encryptedAccountId },
    create: { key: 'IDFY_ACCOUNT_ID', value: encryptedAccountId },
  });

  console.log('✅ IDFY credentials stored encrypted in database');
  console.log('   - global_settings.IDFY_API_KEY');
  console.log('   - global_settings.IDFY_ACCOUNT_ID\n');

  // Step 5: Verify by reading back and decrypting
  const { decrypt } = await import('../config/encryption');
  
  const storedApiKey = await (prisma as any).global_settings.findUnique({ where: { key: 'IDFY_API_KEY' } });
  const storedAccountId = await (prisma as any).global_settings.findUnique({ where: { key: 'IDFY_ACCOUNT_ID' } });

  if (storedApiKey && storedAccountId) {
    const decryptedApiKey = decrypt(storedApiKey.value);
    const decryptedAccountId = decrypt(storedAccountId.value);

    if (decryptedApiKey === apiKey && decryptedAccountId === accountId) {
      console.log('✅ Verification passed — decrypt round-trip successful');
      console.log('   API Key matches: ✅');
      console.log('   Account ID matches: ✅\n');
    } else {
      console.error('❌ Verification FAILED — decrypted values do not match originals!');
      process.exit(1);
    }
  }

  console.log('🎉 Done! IDFY credentials are securely stored.\n');
  console.log('   ⚠️  You can now REMOVE IDFY_API_KEY and IDFY_ACCOUNT_ID from .env');
  console.log('   ⚠️  Keep ENCRYPTION_KEY in .env — it\'s needed for decryption');
}

seedIdfyCredentials()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
