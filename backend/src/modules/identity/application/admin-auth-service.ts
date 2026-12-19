import { timingSafeEqual } from 'node:crypto';

import { verifyPassword } from '../../../platform/auth/password.js';
import {
  createSessionToken,
  hashToken,
} from '../../../platform/auth/session-token.js';
import type { AdminSessionRepository } from '../infrastructure/admin-session-repository.js';

export interface AdminCredentials {
  email: string;
  passwordHash: string;
  sessionTtlMinutes: number;
}

export type LoginResult =
  | { ok: true; token: string; expiresAt: Date; email: string }
  | { ok: false; reason: 'NOT_CONFIGURED' | 'INVALID_CREDENTIALS' };

export interface LoginInput {
  email: string;
  password: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

/**
 * Owner administrator authentication.
 * Fails closed when credentials are not configured. No default password.
 */
export class AdminAuthService {
  private readonly repository: AdminSessionRepository;
  private readonly credentials: AdminCredentials | null;

  constructor(
    repository: AdminSessionRepository,
    credentials: AdminCredentials | null
  ) {
    this.repository = repository;
    this.credentials = credentials;
  }

  get configured(): boolean {
    return this.credentials !== null;
  }

  async login(input: LoginInput): Promise<LoginResult> {
    const credentials = this.credentials;
    if (!credentials) {
      return { ok: false, reason: 'NOT_CONFIGURED' };
    }

    const email = input.email.trim().toLowerCase();
    const configuredEmail = credentials.email.trim().toLowerCase();

    // Always verify the hash to keep failure timing uniform.
    const passwordOk = await verifyPassword(
      input.password,
      credentials.passwordHash
    );

    const a = Buffer.from(email);
    const b = Buffer.from(configuredEmail);
    const emailOk = a.length === b.length && timingSafeEqual(a, b);

    if (!emailOk || !passwordOk) {
      return { ok: false, reason: 'INVALID_CREDENTIALS' };
    }

    const { token, hash } = createSessionToken();
    const expiresAt = new Date(
      Date.now() + credentials.sessionTtlMinutes * 60_000
    );

    await this.repository.create({
      tokenHash: hash,
      adminEmail: configuredEmail,
      expiresAt,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent ?? null,
    });

    return { ok: true, token, expiresAt, email: configuredEmail };
  }

  async authenticate(token: string | undefined): Promise<{ email: string } | null> {
    if (!token) return null;

    const session = await this.repository.findValid(hashToken(token));
    if (!session) return null;

    void this.repository.touch(session.id).catch(() => undefined);
    return { email: session.adminEmail };
  }

  async logout(token: string | undefined): Promise<void> {
    if (!token) return;
    await this.repository.revoke(hashToken(token));
  }
}
