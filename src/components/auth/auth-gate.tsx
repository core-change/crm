"use client";

import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppStore } from "@/store/app-store";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const authReady = useAppStore((state) => state.authReady);
  const currentUser = useAppStore((state) => state.currentUser);

  useEffect(() => {
    if (!authReady) {
      return;
    }

    if (!currentUser) {
      navigate("/", { replace: true, state: { from: location.pathname } });
    }
  }, [authReady, currentUser, location.pathname, navigate]);

  if (!authReady) {
    return <div className="min-h-screen bg-background" />;
  }

  if (!currentUser) {
    return null;
  }

  return <>{children}</>;
}
