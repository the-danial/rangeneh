"use client";

import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { useStore } from "@/store/useStore";

export interface ApiAuthUser {
  id: string;
  username: string | null;
  name: string;
  email: string | null;
  emailVerified: boolean;
  phone: string | null;
  phoneVerified: boolean;
  avatarUrl: string | null;
  role: string;
  isAdmin: boolean;
  hasPassword: boolean;
  authMethods: string[];
  lastLoginAt?: string | null;
  createdAt?: string;
}

export function mapAuthUserToStoreUser(authUser: ApiAuthUser) {
  return {
    id: authUser.id,
    name: authUser.name,
    username: authUser.username,
    email: authUser.email ?? "",
    phone: authUser.phone ?? "",
    avatar: authUser.avatarUrl ?? undefined,
    isAdmin: authUser.isAdmin,
    isGuest: false,
    authMethods: authUser.authMethods,
  };
}

export default function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let active = true;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { authenticated?: boolean; user?: ApiAuthUser | null } | null) => {
        if (!active || !data) return;
        const setUser = useStore.getState().setUser;
        if (data.authenticated && data.user) {
          setUser(mapAuthUserToStoreUser(data.user));
        } else {
          setUser(null);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
