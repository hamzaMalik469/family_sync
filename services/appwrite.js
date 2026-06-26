import { Client, Account, Databases, Storage, Functions } from 'appwrite';
import { APPWRITE_ENDPOINT, APPWRITE_PROJECT } from '../constants/appwrite';

// ── Initialize Appwrite Client ───────────────────────────────────
const client = new Client()
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT);

// ── Export service instances ─────────────────────────────────────
export const account   = new Account(client);
export const databases = new Databases(client);
export const storage   = new Storage(client);
export const functions = new Functions(client);

export { ID, Query, Permission, Role } from 'appwrite';
export default client;