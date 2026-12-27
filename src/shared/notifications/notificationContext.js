import { createContext } from 'react';

export const NotificationContext = createContext(null);

// The notices and messages shown in this tab, newest first (owner,
// 2026-12-26: the notification list). Its own context, so a new notice
// does not re-render every user of useNotifications().
export const NoticeHistoryContext = createContext(null);
