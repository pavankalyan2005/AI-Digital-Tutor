import React, { createContext, useState, useEffect, useCallback, useRef } from "react";
import { api } from "../utils/api";
import { signOutFromFirebase, subscribeToFirebaseAuth } from "../utils/firebase";
import { studyTracker } from "../services/studyTracker";

interface User {
  id: string | number;
  email: string;
  full_name?: string;
  onboarding_completed?: number | boolean;
  assessment_completed?: number | boolean;
  profile?: {
    full_name?: string;
    avatar?: string;
    current_level?: number;
    points?: number;
    streak_days?: number;
    interests?: string[];
  };
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<any>;
  signup: (email: string, password: string) => Promise<any>;
  loginWithGoogle: (googleUser: { email: string; displayName?: string; photoURL?: string; uid: string; idToken?: string }) => Promise<any>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setupProfile: (fullName: string, avatar: string, interests: string[]) => Promise<any>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_CACHE_KEY = "auth_user_cache";
const LAST_ROUTE_KEY = "last_authenticated_route";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const token = localStorage.getItem("token");
      const cached = localStorage.getItem(USER_CACHE_KEY);
      if (token && cached) {
        return JSON.parse(cached);
      }
    } catch {}
    return null;
  });
  const [loading, setLoading] = useState(true);
  const firebaseUserRef = useRef<any>(null);

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const userData = await api.auth.getMe();
      setUser(userData);
      try {
        localStorage.setItem(USER_CACHE_KEY, JSON.stringify(userData));
      } catch {}
    } catch (error: any) {
      const status = error?.status;
      const msg = String(error?.message || "").toLowerCase();
      const isExplicitAuthFailure =
        status === 401 ||
        status === 403 ||
        msg.includes("401") ||
        msg.includes("unauthorized") ||
        msg.includes("invalid token") ||
        msg.includes("expired") ||
        msg.includes("user not found");

      if (isExplicitAuthFailure) {
        console.warn("Session rejected by server, clearing stored token:", error?.message);
        localStorage.removeItem("token");
        localStorage.removeItem(USER_CACHE_KEY);
        localStorage.removeItem(LAST_ROUTE_KEY);
        setUser(null);
      } else {
        // Keep cached session on transient network/orientation reconnects
        console.warn("Transient fetchUser error; preserving cached session:", error?.message);
        try {
          const cached = localStorage.getItem(USER_CACHE_KEY);
          if (cached) setUser(JSON.parse(cached));
        } catch {}
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();

    // Single Firebase Auth state listener to restore/keep Google session synchronized
    const unsubscribe = subscribeToFirebaseAuth((fbUser) => {
      firebaseUserRef.current = fbUser;
    });

    return () => {
      unsubscribe();
    };
  }, [fetchUser]);

  const login = async (email: string, password: string) => {
    const response = await api.auth.login(email, password);
    if (response.token) {
      await fetchUser();
    }
    return response;
  };

  const signup = async (email: string, password: string) => {
    const response = await api.auth.signup(email, password);
    if (response.token) {
      await fetchUser();
    }
    return response;
  };

  const loginWithGoogle = async (googleUser: { email: string; displayName?: string; photoURL?: string; uid: string; idToken?: string }) => {
    const response = await api.auth.loginWithGoogle(googleUser);
    if (response.token) {
      await fetchUser();
    }
    return response;
  };

  const logout = () => {
    studyTracker.stopOnLogout().catch(() => {});
    signOutFromFirebase().catch(() => {});
    localStorage.removeItem(USER_CACHE_KEY);
    localStorage.removeItem(LAST_ROUTE_KEY);
    api.auth.logout();
    setUser(null);
  };

  const refreshUser = async () => {
    await fetchUser();
  };

  const setupProfile = async (fullName: string, avatar: string, interests: string[]) => {
    const response = await api.auth.setupProfile(fullName, avatar, interests);
    await fetchUser();
    return response;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, loginWithGoogle, logout, refreshUser, setupProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

