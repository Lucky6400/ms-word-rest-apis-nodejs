import type { Application } from 'express';
import { createApp } from '@/app.js';

let appInstance: Application | null = null;

export function getTestApp(): Application {
  if (!appInstance) {
    appInstance = createApp();
  }
  return appInstance;
}

export function resetTestApp(): void {
  appInstance = null;
}
