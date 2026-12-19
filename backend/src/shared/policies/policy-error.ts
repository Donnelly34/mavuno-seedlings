/**
 * Raised when code reaches a policy boundary whose business decision has not
 * been approved. This is a deliberate fail-closed error, not a bug.
 */
export class PolicyNotConfiguredError extends Error {
  readonly policyName: string;
  readonly decisionId: string;

  constructor(policyName: string, decisionId: string) {
    super(
      `Policy "${policyName}" is not configured (decision ${decisionId}).`
    );
    this.name = 'PolicyNotConfiguredError';
    this.policyName = policyName;
    this.decisionId = decisionId;
  }
}
