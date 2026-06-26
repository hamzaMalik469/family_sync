import client from './appwrite';
import {
  DATABASE_ID,
  getItemsChannel,
  getMembersChannel,
  getNotificationsChannel,
} from '../constants/appwrite';

// ── Subscribe to items changes in a list ──────────────────────────
export const subscribeToItems = (onEvent) => {
  const channel = getItemsChannel(DATABASE_ID);
  return client.subscribe(channel, onEvent);
};

// ── Subscribe to member changes ───────────────────────────────────
export const subscribeToMembers = (onEvent) => {
  const channel = getMembersChannel(DATABASE_ID);
  return client.subscribe(channel, onEvent);
};

// ── Subscribe to notifications ────────────────────────────────────
export const subscribeToNotifications = (onEvent) => {
  const channel = getNotificationsChannel(DATABASE_ID);
  return client.subscribe(channel, onEvent);
};

// ── Realtime event type helpers ───────────────────────────────────
export const isCreateEvent = (events) =>
  events?.some((e) => e.includes('.create'));

export const isUpdateEvent = (events) =>
  events?.some((e) => e.includes('.update'));

export const isDeleteEvent = (events) =>
  events?.some((e) => e.includes('.delete'));