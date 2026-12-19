import { and, eq, gt, isNull } from 'drizzle-orm';

import type { Database } from '../../../platform/db/client.js';
import { adminSessions } from './schema.js';

export interface AdminSessionRecord {
  id: string;
  adminEmail: string;
  expiresAt: Date;
}

export interface CreateAdminSession {
  tokenHash: string;
  adminEmail: string;
  expiresAt: Date;
  ipAddress?: string | null;
  userAgent?: string | null;
}

/** Persistence for owner sessions. Only token hashes are stored. */
export class AdminSessionRepository {
  private readonly db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  async create(input: CreateAdminSession): Promise<void> {
    await this.db.insert(adminSessions).values({
      tokenHash: input.tokenHash,
      adminEmail: input.adminEmail,
      expiresAt: input.expiresAt,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent ?? null,
    });
  }

  async findValid(
    tokenHash: string,
    now = new Date()
  ): Promise<AdminSessionRecord | null> {
    const rows = await this.db
      .select({
        id: adminSessions.id,
        adminEmail: adminSessions.adminEmail,
        expiresAt: adminSessions.expiresAt,
      })
      .from(adminSessions)
      .where(
        and(
          eq(adminSessions.tokenHash, tokenHash),
          isNull(adminSessions.revokedAt),
          gt(adminSessions.expiresAt, now)
        )
      )
      .limit(1);

    return rows[0] ?? null;
  }

  async touch(id: string): Promise<void> {
    await this.db
      .update(adminSessions)
      .set({ lastSeenAt: new Date() })
      .where(eq(adminSessions.id, id));
  }

  async revoke(tokenHash: string): Promise<void> {
    await this.db
      .update(adminSessions)
      .set({ revokedAt: new Date() })
      .where(
        and(
          eq(adminSessions.tokenHash, tokenHash),
          isNull(adminSessions.revokedAt)
        )
      );
  }
}
