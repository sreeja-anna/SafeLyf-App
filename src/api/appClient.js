const db = globalThis.__B44_DB__ || {
  auth: {
    isAuthenticated: async () => false,
    me: async () => null,
    register: async () => ({}),
    verifyOtp: async () => ({}),
    setToken: () => {},
    resendOtp: async () => ({}),
    loginWithProvider: () => {},
    resetPasswordRequest: async () => ({}),
    resetPassword: async () => ({}),
    logout: () => {},
    redirectToLogin: () => {},
  },
  entities: new Proxy({}, {
    get: () => ({
      filter: async () => [],
      get: async () => null,
      create: async () => ({}),
      update: async () => ({}),
      delete: async () => ({}),
    }),
  }),
  integrations: {
    Core: {
      UploadFile: async () => ({ file_url: '' }),
    },
  },
};

export { db };
export default db;
