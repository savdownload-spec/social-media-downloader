'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';

interface Props {
  children: React.ReactNode;
  isAdmin?: boolean;
  socialRole?: 'SUPER_ADMIN' | 'PUBLISHER' | 'EDITOR' | null;
}

export type AdminBadges = {
  supportUnread: number;
  commentsUnread: number;
  reviewsUnread: number;
  affiliatesUnread: number;
  paymentsUnread: number;
  subscriptionsUnread: number;
  contactsUnread: number;
  total: number;
  notifications: AdminNotificationItem[];
};

export type AdminNotificationItem = {
  id: string;
  type: string;
  section: string;
  entityId: string;
  title: string;
  message: string;
  href: string;
  createdAt: string;
};

const EMPTY_BADGES: AdminBadges = { supportUnread: 0, commentsUnread: 0, reviewsUnread: 0, affiliatesUnread: 0, paymentsUnread: 0, subscriptionsUnread: 0, contactsUnread: 0, total: 0, notifications: [] };

const POLL_INTERVAL_MS = 30_000;

export function AdminShell({ children, isAdmin = true, socialRole = 'SUPER_ADMIN' }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [badges, setBadges] = useState<AdminBadges>(EMPTY_BADGES);
  const badgeRequestInFlight = useRef(false);
  const pathname = usePathname();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Fetch badge counts from the lightweight /api/admin/badges endpoint.
  const fetchBadges = useCallback(async () => {
    if (badgeRequestInFlight.current) return;
    badgeRequestInFlight.current = true;
    try {
      const res = await fetch('/api/admin/badges', { cache: 'no-store' });
      if (!res.ok) return; // silently ignore on non-200 (e.g. session expired)
      const json = await res.json() as { ok: boolean; data?: AdminBadges };
      if (json.ok && json.data) setBadges(json.data);
    } catch {
      // Network error — keep the last known counts rather than zeroing out.
    } finally {
      badgeRequestInFlight.current = false;
    }
  }, []);

  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) void fetchBadges();
    };
    const id = window.setInterval(refresh, POLL_INTERVAL_MS);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    window.addEventListener('admin-notifications:refresh', refresh);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('admin-notifications:refresh', refresh);
    };
  }, [fetchBadges]);

  // Refresh counts when the admin navigates (for example after opening a notification).
  useEffect(() => {
    void fetchBadges();
  }, [pathname, fetchBadges]);

  function toggleCollapse() {
    // Keep the control useful during the current admin session, but always
    // start expanded after a refresh. Restoring this from localStorage in an
    // effect changed the full wordmark into the collapsed icon after hydration.
    setCollapsed((prev) => !prev);
  }

  return (
    <div className="admin-panel min-h-screen bg-[#F7F7FB] flex">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex flex-col h-screen sticky top-0">
        <AdminSidebar
          collapsed={collapsed}
          onToggleCollapse={toggleCollapse}
          badges={badges}
          isAdmin={isAdmin}
          socialRole={socialRole}
        />
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm lg:hidden transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 z-50 flex flex-col lg:hidden animate-slide-in">
            <AdminSidebar
              onClose={() => setMobileOpen(false)}
              badges={badges}
              isAdmin={isAdmin}
              socialRole={socialRole}
            />
          </div>
        </>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          onMenuClick={() => setMobileOpen(true)}
          collapsed={collapsed}
          onToggleCollapse={toggleCollapse}
          badges={badges}
        />
        {/*
          No overflow-auto here. This root is min-h-screen (not h-screen), so
          this <main> never actually gets a bounded height to scroll within —
          the window scrolls instead, matching the sticky sidebar above. But
          `overflow: auto` alone (regardless of whether it ever overflows)
          makes the browser treat this element as the nearest scrolling
          ancestor for CSS position: sticky, silently breaking every sticky
          element on every admin page (edit toolbars, sticky headers, etc.)
          since its own scrollTop never moves.
        */}
        <main className="flex-1 p-6 lg:p-8">{children}</main>

        {/* Admin footer */}
        <footer className="border-t border-border-light bg-white/80 px-6 py-3.5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 text-[11px] text-text-subtle">
            <span>&copy; {new Date().getFullYear()} SavDown</span>
            <span>Admin Panel</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
