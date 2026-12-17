/**
 * migrateAiChatIndexes — one-time index migration for the AI chat history.
 *
 * The AiChatSession model moved from ONE conversation per user (unique
 * userId) to MANY conversations per user. MongoDB keeps the old unique
 * index until it is explicitly dropped, so this script:
 *   1. drops the legacy unique index  `userId_1`
 *   2. ensures the non-unique index   `userId_1` (userId: 1)
 *   3. ensures the listing index      `userId_1_updatedAt_-1`
 *
 * Safe to run repeatedly (idempotent). Run once after pulling the update:
 *
 *   cd src/backend && node scripts/migrateAiChatIndexes.js
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

const migrate = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const coll = mongoose.connection.collection('aichatsessions');

  const indexes = await coll.indexes();
  const legacy = indexes.find((ix) => ix.key && ix.key.userId === 1 && ix.unique === true);

  if (legacy) {
    await coll.dropIndex(legacy.name);
    console.log(`✅ Dropped legacy unique index: ${legacy.name}`);
  } else {
    console.log('• No legacy unique index found (already migrated)');
  }

  await coll.createIndex({ userId: 1 }, { name: 'userId_1' });
  console.log('✅ Ensured index: userId_1 (non-unique)');

  await coll.createIndex({ userId: 1, updatedAt: -1 }, { name: 'userId_1_updatedAt_-1' });
  console.log('✅ Ensured index: userId_1_updatedAt_-1 (history listing)');

  await mongoose.disconnect();
  console.log('Migration complete.');
};

migrate().catch((err) => {
  console.error('❌ Migration failed:', err.message);
  process.exit(1);
});
