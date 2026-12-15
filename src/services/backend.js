// Isolated connection point for future backend integration.
// Replace local handlers below with fetch() calls when an API is attached.

export const backend = {
  async authenticateEmail(email, mode) {
    await new Promise((r) => setTimeout(r, 420));
    const base = email.split('@')[0].replace(/[._-]+/g, ' ');
    const name = base ? base.charAt(0).toUpperCase() + base.slice(1) : 'Creator';
    return { name, email, credits: mode === 'signup' ? 300 : 240 };
  },

  async authenticateOAuth(account) {
    await new Promise((r) => setTimeout(r, 380));
    return { name: account.name, email: account.email, credits: 300 };
  },

  async submitGeneration(payload) {
    await new Promise((r) => setTimeout(r, 950));
    return { accepted: true, payload };
  },
};
