const storageKey = 'retailtrack-password-reset';
const verifiedLifetime = 15 * 60 * 1000;

/** The reset token is a credential, so it is only kept in memory, never in browser storage. */
let resetTokenInMemory = '';

/**
 * Progress of a password recovery, kept in sessionStorage so a page reload does not lose it.
 * Only the email and timing are stored; the code is checked by the server and the reset token stays
 * in memory (after a reload the user verifies a code again).
 * @typedef {{ email: string, code: string, expiresAt: number, attempts: number, verified: boolean, verifiedAt?: number, resetToken?: string }} RecoveryProgress
 */

/** @returns {RecoveryProgress | null} */
export function readRecoveryProgress() {
    try {
        const value = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
        if (!value || typeof value.email !== 'string') return null;
        const flow = {email: value.email, code: '', expiresAt: Number(value.expiresAt) || 0, attempts: Number(value.attempts) || 0, verified: false};
        if (value.verified && resetTokenInMemory) Object.assign(flow, {verified: true, verifiedAt: Number(value.verifiedAt) || 0, resetToken: resetTokenInMemory});
        return flow;
    } catch {
        return null;
    }
}

/** @param {RecoveryProgress} flow */
export function saveRecoveryProgress(flow) {
    resetTokenInMemory = flow.resetToken || '';
    const {email, expiresAt, attempts, verified, verifiedAt} = flow;
    try {
        sessionStorage.setItem(storageKey, JSON.stringify({email, expiresAt, attempts, verified, verifiedAt}));
    } catch { /* The current page can still complete the recovery flow. */
    }
    return flow;
}

/** @param {RecoveryProgress | null} flow */
export function isRecoveryVerified(flow) {
    return Boolean(flow?.verified && flow.resetToken && flow.verifiedAt && Date.now() - flow.verifiedAt < verifiedLifetime);
}

export function clearRecoveryProgress() {
    resetTokenInMemory = '';
    try {
        sessionStorage.removeItem(storageKey);
    } catch { /* No persistent cleanup is required when storage is blocked. */
    }
}
