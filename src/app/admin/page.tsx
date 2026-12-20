"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/store/useStore";
import { sampleProducts, sampleCategories, sampleCustomers, sampleOrders, sampleDiscountCodes, sampleAnnouncements } from "@/data/seed";
import AdminLogin from "@/components/pages/AdminLogin";
import AdminPanel from "@/components/pages/AdminPanel";
import Toast from "@/components/Toast";
import Logo from "@/components/Logo";

export default function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    useStore.getState().seedCatalog({
      products: sampleProducts,
      categories: sampleCategories,
      customers: sampleCustomers,
      orders: sampleOrders,
      discountCodes: sampleDiscountCodes,
      announcements: sampleAnnouncements,
    });
    fetch("/api/admin/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => setLoggedIn(!!data.authenticated))
      .catch(() => setLoggedIn(false))
      .finally(() => setLoading(false));
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      const data = await response.json();
      if (response.ok && data.authenticated) {
        setLoggedIn(true);
        return { ok: true };
      }
      return { ok: false, message: data.message };
    } catch {
      return { ok: false, message: "ارتباط با سرور برقرار نشد" };
    }
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => undefined);
    setLoggedIn(false);
  };

  if (loading) return <div className="flex min-h-dvh items-center justify-center bg-forest-950"><Logo size={62} className="animate-pulse" /></div>;
  return <><Toast />{loggedIn ? <AdminPanel onLogout={logout} onReturnToStore={() => { window.location.href = "/"; }} /> : <AdminLogin onLogin={login} onBackToStore={() => { window.location.href = "/"; }} />}</>;
}
