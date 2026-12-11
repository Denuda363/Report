// Salted SHA-256 credential & session management for secret Developer Mode access
// Default credentials are stored purely as precomputed salted SHA-256 digests.

import { sha256Hex } from './pinSecurity';

const DEV_USER_SALT = 'drp_v3_dev_user::';
const DEV_PASS_SALT = 'drp_v3_dev_pass::';

const DEV_CREDS_STORAGE_KEY = 'drp_dev_auth_creds_v1';

// Precomputed salted SHA-256 digests for initial developer account
const DEFAULT_DEV_USERNAME_HASH = 'd9fd9ed07d96a98ac44b94f06c560e1306330cfe606bf40e9fc3f9e739270a2e';
const DEFAULT_DEV_PASSWORD_HASH = '41838a42698771de566e20fc5db8c5702bbc96239f7736fe28e9a4e625ce2e4d';

export interface StoredDevCredentials {
  usernameHash: string;
  passwordHash: string;
  usernameLabel?: string;
  isCustom: boolean;
  updatedAt: number;
}

export function hashDevUsername(username: string): string {
  return sha256Hex(`${DEV_USER_SALT}${username.trim().toLowerCase()}`);
}

export function hashDevPassword(password: string): string {
  return sha256Hex(`${DEV_PASS_SALT}${password}`);
}

export function loadStoredDevCredentials(): StoredDevCredentials {
  const fallback: StoredDevCredentials = {
    usernameHash: DEFAULT_DEV_USERNAME_HASH,
    passwordHash: DEFAULT_DEV_PASSWORD_HASH,
    isCustom: false,
    updatedAt: 0
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = localStorage.getItem(DEV_CREDS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.usernameHash === 'string' &&
      parsed.usernameHash.length === 64 &&
      typeof parsed.passwordHash === 'string' &&
      parsed.passwordHash.length === 64
    ) {
      return {
        usernameHash: parsed.usernameHash,
        passwordHash: parsed.passwordHash,
        usernameLabel: typeof parsed.usernameLabel === 'string' ? parsed.usernameLabel : undefined,
        isCustom: Boolean(parsed.isCustom),
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now()
      };
    }
  } catch {
    // Fall back to default credentials if storage is unreadable
  }

  return fallback;
}

export function verifyDevCredentials(username: string, password: string): boolean {
  const cleanUser = username.trim().toLowerCase();
  if (!cleanUser || !password) return false;

  const active = loadStoredDevCredentials();
  return (
    hashDevUsername(cleanUser) === active.usernameHash &&
    hashDevPassword(password) === active.passwordHash
  );
}

export function saveCustomDevCredentials(params: {
  newUsername: string;
  newPassword: string;
}): StoredDevCredentials {
  const cleanUser = params.newUsername.trim();
  if (cleanUser.length < 3) {
    throw new Error('Username developer minimal 3 karakter.');
  }
  if (params.newPassword.length < 4) {
    throw new Error('Password developer minimal 4 karakter.');
  }

  const next: StoredDevCredentials = {
    usernameHash: hashDevUsername(cleanUser),
    passwordHash: hashDevPassword(params.newPassword),
    usernameLabel: cleanUser,
    isCustom: true,
    updatedAt: Date.now()
  };

  if (typeof window !== 'undefined') {
    localStorage.setItem(DEV_CREDS_STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export function updateDevPasswordOnly(newPassword: string): StoredDevCredentials {
  if (newPassword.length < 4) {
    throw new Error('Password developer minimal 4 karakter.');
  }
  const current = loadStoredDevCredentials();
  const next: StoredDevCredentials = {
    ...current,
    passwordHash: hashDevPassword(newPassword),
    isCustom: true,
    updatedAt: Date.now()
  };
  if (typeof window !== 'undefined') {
    localStorage.setItem(DEV_CREDS_STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export function updateDevUsernameOnly(newUsername: string): StoredDevCredentials {
  const cleanUser = newUsername.trim();
  if (cleanUser.length < 3) {
    throw new Error('Username developer minimal 3 karakter.');
  }
  const current = loadStoredDevCredentials();
  const next: StoredDevCredentials = {
    ...current,
    usernameHash: hashDevUsername(cleanUser),
    usernameLabel: cleanUser,
    isCustom: true,
    updatedAt: Date.now()
  };
  if (typeof window !== 'undefined') {
    localStorage.setItem(DEV_CREDS_STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export function resetDevCredentialsToDefault(): StoredDevCredentials {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(DEV_CREDS_STORAGE_KEY);
  }
  return loadStoredDevCredentials();
}
