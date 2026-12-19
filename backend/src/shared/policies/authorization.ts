/**
 * DECISION ID: BD-17
 * DECISION: Administrative roles and permissions
 * STATUS: PENDING OWNER APPROVAL
 *
 * PURPOSE:
 * Centralize authorization decisions so routes and services never hardcode
 * role names or privilege checks.
 *
 * AFFECTED COMPONENTS:
 * Identity/administration module, every administrative endpoint, audit log.
 *
 * AVAILABLE OPTIONS:
 * A single administrator; a minimal role set; a fine-grained permission
 * matrix with multiple roles per user.
 *
 * IMPLEMENTATION BOUNDARY:
 * The actor type, permission string type and a deny-all policy may exist.
 * Final roles and permissions are not implemented in B0.
 *
 * BLOCKING CONSEQUENCE:
 * Administrative features cannot be exposed until BD-17 is approved.
 *
 * EXPECTED RESPONSIBILITIES:
 * `can(actor, permission)` is the single authorization gate; future
 * implementations map roles to permissions and enforce ownership separately.
 *
 * DO NOT:
 * Do not rely on frontend route protection. Do not invent role names or grant
 * permissions by default.
 */
export interface Actor {
  type: 'customer' | 'guest' | 'admin' | 'system';
  id: string | null;
}

export interface AuthorizationPolicy {
  can(actor: Actor, permission: string): boolean;
}

/** Default until BD-17 is approved: deny everything. */
export class DenyAllAuthorizationPolicy implements AuthorizationPolicy {
  can(_actor: Actor, _permission: string): boolean {
    return false;
  }
}

/**
 * Single-owner model for the first release. The owner is identified by the
 * authenticated admin email from a server-side session, never by a client
 * header. BD-17 (roles and permissions) remains unresolved; this policy
 * deliberately grants only the configured owner and denies everyone else.
 */
export class OwnerAuthorizationPolicy implements AuthorizationPolicy {
  private readonly ownerId: string;

  constructor(ownerId: string) {
    this.ownerId = ownerId.trim().toLowerCase();
  }

  can(actor: Actor, _permission: string): boolean {
    return (
      actor.type === 'admin' &&
      actor.id !== null &&
      actor.id.trim().toLowerCase() === this.ownerId
    );
  }
}
