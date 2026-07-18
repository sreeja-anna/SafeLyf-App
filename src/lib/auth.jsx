import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

const USER_KEY = 'safelyf_user';
const USERS_KEY = 'safelyf_users';
const SCHEDULE_KEY = 'safelyf_schedule';
const DEVICES_KEY = 'safelyf_devices';
const SETUP_KEY = 'safelyf_setup_complete';
const PLAN_KEY = 'safelyf_plan';
const CHILDREN_KEY = 'safelyf_children';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(USER_KEY);
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch {}
    }
    setLoading(false);
  }, []);

  const login = (username, password) => {
    const u = { username, fullName: username, email: '', phone: '', createdAt: Date.now() };
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
    return u;
  };

  const signup = (data) => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    users.push(data);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    const u = {
      username: data.username, fullName: data.name, email: data.email,
      phone: data.phone, createdAt: Date.now(),
    };
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

  const updateUser = (data) => {
    const updated = { ...user, ...data };
    localStorage.setItem(USER_KEY, JSON.stringify(updated));
    setUser(updated);
  };

  // helpers stored globally
  const getSchedule = () => JSON.parse(localStorage.getItem(SCHEDULE_KEY) || 'null');
  const setSchedule = (s) => localStorage.setItem(SCHEDULE_KEY, JSON.stringify(s));
  const getDevices = () => JSON.parse(localStorage.getItem(DEVICES_KEY) || '[]');
  const setDevices = (d) => localStorage.setItem(DEVICES_KEY, JSON.stringify(d));
  const getPlan = () => localStorage.getItem(PLAN_KEY) || 'free';
  const setPlan = (p) => localStorage.setItem(PLAN_KEY, p);
  const getChildren = () => JSON.parse(localStorage.getItem(CHILDREN_KEY) || '[]');
  const setChildren = (c) => localStorage.setItem(CHILDREN_KEY, JSON.stringify(c));
  const isSetupComplete = () => localStorage.getItem(SETUP_KEY) === 'true';
  const markSetupComplete = () => localStorage.setItem(SETUP_KEY, 'true');

  return (
    <AuthContext.Provider value={{
      user, loading, login, signup, logout, updateUser,
      getSchedule, setSchedule, getDevices, setDevices,
      getPlan, setPlan, getChildren, setChildren,
      isSetupComplete, markSetupComplete,
    }}>
      {children}
    </AuthContext.Provider>
  );
}