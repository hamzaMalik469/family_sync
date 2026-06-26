/**
 * FamilySync — Appwrite Database Auto Setup Script
 * ─────────────────────────────────────────────────
 * Creates all collections, attributes, and indexes
 * Run once: node setup-database.js
 */

require('dotenv').config();
const sdk = require('node-appwrite');

// ── Config ───────────────────────────────────────────────────────
const ENDPOINT    = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT;
const PROJECT_ID  = process.env.EXPO_PUBLIC_PROJECT_ID;
const API_KEY     = process.env.APPWRITE_SERVER_KEY;
const DATABASE_ID = process.env.EXPO_PUBLIC_DATABASE_ID;

// ── Validate env ─────────────────────────────────────────────────
if (!ENDPOINT || !PROJECT_ID || !API_KEY || !DATABASE_ID) {
  console.error('❌  Missing environment variables in .env file');
  console.error('    Required: EXPO_PUBLIC_APPWRITE_ENDPOINT');
  console.error('              EXPO_PUBLIC_PROJECT_ID');
  console.error('              EXPO_PUBLIC_DATABASE_ID');
  console.error('              APPWRITE_SERVER_KEY');
  process.exit(1);
}

// ── Init Appwrite SDK ─────────────────────────────────────────────
const client = new sdk.Client()
  .setEndpoint(ENDPOINT)
  .setProject(PROJECT_ID)
  .setKey(API_KEY);

const databases = new sdk.Databases(client);

// ── Helpers ───────────────────────────────────────────────────────
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

const log = {
  info:    (msg) => console.log(`  ℹ️   ${msg}`),
  success: (msg) => console.log(`  ✅  ${msg}`),
  error:   (msg) => console.error(`  ❌  ${msg}`),
  section: (msg) => console.log(`\n${'─'.repeat(50)}\n  📁  ${msg}\n${'─'.repeat(50)}`),
  done:    (msg) => console.log(`\n${'═'.repeat(50)}\n  🎉  ${msg}\n${'═'.repeat(50)}\n`),
};

// ── Safe create attribute (handles already-exists errors) ─────────
const safeCreate = async (fn, label) => {
  try {
    await fn();
    log.success(`Created: ${label}`);
    await sleep(300); // Appwrite needs a small delay between attribute creations
  } catch (err) {
    if (err.code === 409) {
      log.info(`Already exists (skipped): ${label}`);
    } else {
      log.error(`Failed: ${label} → ${err.message}`);
    }
  }
};

// ── Safe create collection ────────────────────────────────────────
const safeCreateCollection = async (collectionId, name, permissions) => {
  try {
    const col = await databases.createCollection(
      DATABASE_ID,
      collectionId,
      name,
      permissions,
      true  // documentSecurity = true (per-document permissions)
    );
    log.success(`Collection created: "${name}" (${collectionId})`);
    await sleep(500);
    return col;
  } catch (err) {
    if (err.code === 409) {
      log.info(`Collection already exists (skipped): "${name}"`);
    } else {
      log.error(`Failed to create collection "${name}": ${err.message}`);
    }
  }
};

// ── Safe create index ─────────────────────────────────────────────
const safeCreateIndex = async (collectionId, indexKey, type, attributes, orders) => {
  try {
    await databases.createIndex(
      DATABASE_ID,
      collectionId,
      indexKey,
      type,
      attributes,
      orders
    );
    log.success(`Index created: ${indexKey}`);
    await sleep(500);
  } catch (err) {
    if (err.code === 409) {
      log.info(`Index already exists (skipped): ${indexKey}`);
    } else {
      log.error(`Failed to create index "${indexKey}": ${err.message}`);
    }
  }
};

// ════════════════════════════════════════════════════════════════
// COLLECTION DEFINITIONS
// ════════════════════════════════════════════════════════════════

// ── 1. FAMILIES Collection ───────────────────────────────────────
const setupFamilies = async () => {
  log.section('Collection: families');

  await safeCreateCollection('families', 'families', [
    sdk.Permission.read(sdk.Role.users()),
    sdk.Permission.create(sdk.Role.users()),
    sdk.Permission.update(sdk.Role.users()),
    sdk.Permission.delete(sdk.Role.users()),
  ]);

  // String attributes
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'families', 'name', 100, true),
    'families.name'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'families', 'adminId', 50, true),
    'families.adminId'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'families', 'inviteCode', 10, true),
    'families.inviteCode'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'families', 'codeExpiry', 50, true),
    'families.codeExpiry'
  );

  // Integer attributes
  await safeCreate(() =>
    databases.createIntegerAttribute(DATABASE_ID, 'families', 'memberCount', true, 0, 9999, 1),
    'families.memberCount'
  );

  // Indexes
  await sleep(1000); // Wait for attributes to be ready before indexing
  await safeCreateIndex('families', 'idx_invite_code', 'key', ['inviteCode'], ['ASC']);
  await safeCreateIndex('families', 'idx_admin',       'key', ['adminId'],    ['ASC']);
};

// ── 2. MEMBERS Collection ────────────────────────────────────────
const setupMembers = async () => {
  log.section('Collection: members');

  await safeCreateCollection('members', 'members', [
    sdk.Permission.read(sdk.Role.users()),
    sdk.Permission.create(sdk.Role.users()),
    sdk.Permission.update(sdk.Role.users()),
    sdk.Permission.delete(sdk.Role.users()),
  ]);

  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'members', 'familyId', 50, true),
    'members.familyId'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'members', 'userId', 50, true),
    'members.userId'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'members', 'name', 100, true),
    'members.name'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'members', 'role', 20, true, 'other'),
    'members.role'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'members', 'avatarColor', 10, true, '#4A90E2'),
    'members.avatarColor'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'members', 'avatarUrl', 500, false),
    'members.avatarUrl'
  );
  await safeCreate(() =>
    databases.createBooleanAttribute(DATABASE_ID, 'members', 'isOnline', true, false),
    'members.isOnline'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'members', 'lastSeen', 50, false),
    'members.lastSeen'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'members', 'joinedAt', 50, true),
    'members.joinedAt'
  );

  // Indexes
  await sleep(1000);
  await safeCreateIndex('members', 'idx_family_members', 'key', ['familyId'], ['ASC']);
  await safeCreateIndex('members', 'idx_user_family',    'key', ['userId', 'familyId'], ['ASC', 'ASC']);
  await safeCreateIndex('members', 'idx_online_status',  'key', ['familyId', 'isOnline'], ['ASC', 'ASC']);
};

// ── 3. LISTS Collection ──────────────────────────────────────────
const setupLists = async () => {
  log.section('Collection: lists');

  await safeCreateCollection('lists', 'lists', [
    sdk.Permission.read(sdk.Role.users()),
    sdk.Permission.create(sdk.Role.users()),
    sdk.Permission.update(sdk.Role.users()),
    sdk.Permission.delete(sdk.Role.users()),
  ]);

  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'lists', 'familyId', 50, true),
    'lists.familyId'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'lists', 'name', 100, true),
    'lists.name'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'lists', 'icon', 10, true, '📋'),
    'lists.icon'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'lists', 'color', 10, true, '#4A90E2'),
    'lists.color'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'lists', 'creatorId', 50, true),
    'lists.creatorId'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'lists', 'memberIds', 50, false, null, true),
    'lists.memberIds (array)'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'lists', 'addPermission', 20, true, 'everyone'),
    'lists.addPermission'
  );
  await safeCreate(() =>
    databases.createIntegerAttribute(DATABASE_ID, 'lists', 'totalItems', true, 0, 99999, 0),
    'lists.totalItems'
  );
  await safeCreate(() =>
    databases.createIntegerAttribute(DATABASE_ID, 'lists', 'takenItems', true, 0, 99999, 0),
    'lists.takenItems'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'lists', 'updatedAt', 50, false),
    'lists.updatedAt'
  );

  // Indexes
  await sleep(1000);
  await safeCreateIndex('lists', 'idx_family_lists',   'key',      ['familyId'],  ['ASC']);
  await safeCreateIndex('lists', 'idx_list_creator',   'key',      ['creatorId'], ['ASC']);
  await safeCreateIndex('lists', 'idx_list_updated',   'key',      ['familyId', 'updatedAt'], ['ASC', 'DESC']);
};

// ── 4. ITEMS Collection ──────────────────────────────────────────
const setupItems = async () => {
  log.section('Collection: items');

  await safeCreateCollection('items', 'items', [
    sdk.Permission.read(sdk.Role.users()),
    sdk.Permission.create(sdk.Role.users()),
    sdk.Permission.update(sdk.Role.users()),
    sdk.Permission.delete(sdk.Role.users()),
  ]);

  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'items', 'listId', 50, true),
    'items.listId'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'items', 'familyId', 50, true),
    'items.familyId'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'items', 'name', 200, true),
    'items.name'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'items', 'details', 500, false, ''),
    'items.details'
  );
  await safeCreate(() =>
    databases.createIntegerAttribute(DATABASE_ID, 'items', 'quantity', true, 1, 9999, 1),
    'items.quantity'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'items', 'category', 50, false, ''),
    'items.category'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'items', 'priority', 10, true, 'normal'),
    'items.priority'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'items', 'status', 20, true, 'pending'),
    'items.status'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'items', 'creatorId', 50, true),
    'items.creatorId'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'items', 'creatorName', 100, true),
    'items.creatorName'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'items', 'takenById', 50, false, ''),
    'items.takenById'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'items', 'takenByName', 100, false, ''),
    'items.takenByName'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'items', 'takenAt', 50, false),
    'items.takenAt'
  );

  // Indexes
  await sleep(1000);
  await safeCreateIndex('items', 'idx_list_items',     'key', ['listId'],              ['ASC']);
  await safeCreateIndex('items', 'idx_family_items',   'key', ['familyId'],            ['ASC']);
  await safeCreateIndex('items', 'idx_item_status',    'key', ['listId', 'status'],    ['ASC', 'ASC']);
  await safeCreateIndex('items', 'idx_item_creator',   'key', ['listId', 'creatorId'], ['ASC', 'ASC']);
  await safeCreateIndex('items', 'idx_item_created',   'key', ['listId', '$createdAt'],['ASC', 'DESC']);
};

// ── 5. NOTIFICATIONS Collection ──────────────────────────────────
const setupNotifications = async () => {
  log.section('Collection: notifications');

  await safeCreateCollection('notifications', 'notifications', [
    sdk.Permission.read(sdk.Role.users()),
    sdk.Permission.create(sdk.Role.users()),
    sdk.Permission.update(sdk.Role.users()),
    sdk.Permission.delete(sdk.Role.users()),
  ]);

  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'notifications', 'familyId', 50, true),
    'notifications.familyId'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'notifications', 'type', 30, true),
    'notifications.type'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'notifications', 'actorId', 50, true),
    'notifications.actorId'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'notifications', 'actorName', 100, true),
    'notifications.actorName'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'notifications', 'targetId', 50, true),
    'notifications.targetId'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'notifications', 'targetType', 20, true),
    'notifications.targetType'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'notifications', 'targetName', 200, true),
    'notifications.targetName'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'notifications', 'message', 500, true),
    'notifications.message'
  );
  await safeCreate(() =>
    databases.createStringAttribute(DATABASE_ID, 'notifications', 'readBy', 50, false, null, true),
    'notifications.readBy (array)'
  );

  // Indexes
  await sleep(1000);
  await safeCreateIndex('notifications', 'idx_family_notifs',  'key', ['familyId'],                   ['ASC']);
  await safeCreateIndex('notifications', 'idx_notif_created',  'key', ['familyId', '$createdAt'],      ['ASC', 'DESC']);
  await safeCreateIndex('notifications', 'idx_notif_type',     'key', ['familyId', 'type'],            ['ASC', 'ASC']);
};

// ── Verify database exists ────────────────────────────────────────
const verifyDatabase = async () => {
  try {
    const db = await databases.get(DATABASE_ID);
    log.success(`Database found: "${db.name}" (${DATABASE_ID})`);
    return true;
  } catch (err) {
    if (err.code === 404) {
      log.error(`Database not found with ID: "${DATABASE_ID}"`);
      log.error('Please create the database manually in Appwrite Console first:');
      log.error('Console → Databases → Create Database → copy the ID to .env');
    } else {
      log.error(`Cannot connect to Appwrite: ${err.message}`);
      log.error('Check your APPWRITE_SERVER_KEY and EXPO_PUBLIC_APPWRITE_ENDPOINT');
    }
    return false;
  }
};

// ── Print summary ─────────────────────────────────────────────────
const printSummary = () => {
  console.log('\n');
  console.log('  📊  SETUP SUMMARY');
  console.log('  ─────────────────────────────────────────────');
  console.log('  Collection     Attributes    Indexes');
  console.log('  ──────────     ──────────    ───────');
  console.log('  families       5             2');
  console.log('  members        9             3');
  console.log('  lists          10            3');
  console.log('  items          13            5');
  console.log('  notifications  9             3');
  console.log('  ─────────────────────────────────────────────');
  console.log('  TOTAL          46 attrs      16 indexes');
  console.log('  ─────────────────────────────────────────────');
  console.log('\n  ✅  Your FamilySync database is ready!');
  console.log('  ✅  You can now run: npx expo start');
  console.log('\n  ⚠️   Remember to:');
  console.log('      1. Enable Realtime on each collection in Appwrite Console');
  console.log('         (Collection → Settings → enable "Realtime")');
  console.log('      2. Delete APPWRITE_SERVER_KEY from .env when done');
  console.log('      3. Never commit .env to git (already in .gitignore)\n');
};

// ════════════════════════════════════════════════════════════════
// MAIN — Run everything
// ════════════════════════════════════════════════════════════════
const main = async () => {
  console.log('\n');
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║      FamilySync — Appwrite Database Setup        ║');
  console.log('╚══════════════════════════════════════════════════╝');
  console.log(`\n  Endpoint:    ${ENDPOINT}`);
  console.log(`  Project ID:  ${PROJECT_ID}`);
  console.log(`  Database ID: ${DATABASE_ID}\n`);

  // 1. Verify database connection
  const dbExists = await verifyDatabase();
  if (!dbExists) process.exit(1);

  // 2. Create all collections & attributes
  try {
    await setupFamilies();
    await setupMembers();
    await setupLists();
    await setupItems();
    await setupNotifications();

    log.done('All collections, attributes & indexes created!');
    printSummary();

  } catch (err) {
    log.error(`Unexpected error: ${err.message}`);
    console.error(err);
    process.exit(1);
  }
};

main();