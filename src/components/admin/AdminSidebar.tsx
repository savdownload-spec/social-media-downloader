'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Star,
  Wrench,
  BarChart3,
  Coins,
  Sparkles,
  CreditCard,
  DollarSign,
  Tag,
  Share2,
  FileText,
  Flag,
  Settings,
  ClipboardList,
  MessageCircle,
  MessageSquare,
  X,
  ShieldCheck,
  ChevronLeft,
  ExternalLink,
  DatabaseBackup,
  UserRound,
  CalendarDays,
  Send,
  Image as ImageIcon,
  Mail,
  Activity,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { roleLabel, type SocialRole } from '@/lib/social/permissions';

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  badge?: number;
  superAdminOnly?: boolean;
}

interface NavGroup {
  section: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    section: 'Overview',
    items: [
      { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    ],
  },
  {
    section: 'User Management',
    items: [
      { label: 'Users', href: '/admin/users', icon: Users },
      { label: 'Reviews', href: '/admin/reviews', icon: Star },
      { label: 'Support', href: '/admin/support', icon: MessageCircle },
      { label: 'Contact Enquiries', href: '/admin/contacts', icon: Mail },
    ],
  },
  {
    section: 'Product',
    items: [
      { label: 'Tools', href: '/admin/tools', icon: Wrench },
      { label: 'Health', href: '/admin/health', icon: Activity },
      { label: 'AI Image Generator', href: '/admin/ai-image', icon: Sparkles },
      { label: 'Usage', href: '/admin/usage', icon: BarChart3 },
      { label: 'Credits', href: '/admin/credits', icon: Coins },
    ],
  },
  {
    section: 'Billing',
    items: [
      { label: 'Subscriptions', href: '/admin/subscriptions', icon: CreditCard },
      { label: 'Payments', href: '/admin/payments', icon: DollarSign },
      { label: 'Pricing', href: '/admin/pricing', icon: Tag },
    ],
  },
  {
    section: 'Growth',
    items: [
      { label: 'Affiliates', href: '/admin/affiliates', icon: Share2 },
    ],
  },
  {
    section: 'Social Media',
    items: [
      { label: 'Overview', href: '/admin/social', icon: LayoutDashboard },
      { label: 'Create Post', href: '/admin/social/compose', icon: Send },
      { label: 'Calendar', href: '/admin/social/calendar', icon: CalendarDays },
      { label: 'Posts', href: '/admin/social/posts', icon: FileText },
      { label: 'Media Library', href: '/admin/social/media', icon: ImageIcon },
      { label: 'Social Accounts', href: '/admin/social/accounts', icon: Share2 },
      { label: 'Analytics', href: '/admin/social/analytics', icon: BarChart3 },
      { label: 'Settings', href: '/admin/social/settings', icon: Settings, superAdminOnly: true },
      { label: 'Publishing Logs', href: '/admin/social/logs', icon: ClipboardList },
    ],
  },
  {
    section: 'Content',
    items: [
      { label: 'Content', href: '/admin/content', icon: FileText },
      { label: 'Authors', href: '/admin/authors', icon: UserRound },
      { label: 'Comments', href: '/admin/comments', icon: MessageSquare },
    ],
  },
  {
    section: 'Analytics',
    items: [
      { label: 'Reports', href: '/admin/reports', icon: Flag },
    ],
  },
  {
    section: 'System',
    items: [
      { label: 'Audit Log', href: '/admin/audit', icon: ClipboardList },
      { label: 'Backup & Restore', href: '/admin/backups', icon: DatabaseBackup },
      { label: 'Settings', href: '/admin/settings', icon: Settings },
    ],
  },
];

import type { AdminBadges } from './AdminShell';

interface Props {
  onClose?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  badges?: AdminBadges;
  isAdmin?: boolean;
  socialRole?: SocialRole | null;
}

export function AdminSidebar({ onClose, collapsed, onToggleCollapse, badges, isAdmin = true, socialRole = null }: Props) {
  const pathname = usePathname();

  // Resolve live badge counts for each section.
  // Static badge values in NAV_GROUPS are intentionally left as undefined so
  // they are overridden here rather than duplicated in two places.
  const liveBadge: Record<string, number | undefined> = {
    '/admin/support': badges?.supportUnread || undefined,
    '/admin/reviews': badges?.reviewsUnread || undefined,
    '/admin/comments': badges?.commentsUnread || undefined,
    '/admin/affiliates': badges?.affiliatesUnread || undefined,
    '/admin/payments': badges?.paymentsUnread || undefined,
    '/admin/subscriptions': badges?.subscriptionsUnread || undefined,
    '/admin/contacts': badges?.contactsUnread || undefined,
  };

  function isActive(href: string) {
    if (href === '/admin') return pathname === '/admin';
    if (href === '/admin/social') return pathname === '/admin/social';
    if (href === '/admin/authors') return pathname.startsWith('/admin/authors');
    return pathname.startsWith(href);
  }

  // Social-only users get a focused sidebar; every other admin page is denied
  // by the layout, so showing those links would only lead to redirects.
  const groups = isAdmin ? NAV_GROUPS : NAV_GROUPS.filter((group) => group.section === 'Social Media');

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-white border-r border-border shrink-0 transition-all duration-300 ease-in-out',
        collapsed ? 'w-[68px]' : 'w-64',
      )}
    >
      {/* Logo */}
      <div className={cn(
        'flex items-center h-16 border-b border-border shrink-0',
        collapsed ? 'justify-center px-2' : 'justify-between px-5',
      )}>
        <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
          {collapsed ? (
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4.5 h-4.5 text-white" />
            </div>
          ) : (
            <Logo variant="black" height={28} linked={false} />
          )}
        </Link>
        {onClose && !collapsed && (
          <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg hover:bg-surface text-text-muted transition-colors">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className={cn(
        'flex-1 overflow-y-auto py-4 space-y-5',
        collapsed ? 'px-2' : 'px-3',
      )}>
        {groups.map((group) => (
          <div key={group.section}>
            {!collapsed && (
              <p className="px-3 py-2 mb-2 text-[10px] font-bold text-[#7C3AED] uppercase tracking-[0.1em] bg-[#F3E8FF] border-l-[3px] border-l-[#7C3AED] border border-[#E9D5FF] rounded-md dark:bg-purple-500/15 dark:border-purple-500/30 dark:border-l-purple-400">
                {group.section}
              </p>
            )}
            {collapsed && (
              <div className="w-full h-px bg-border-light mb-2 mt-1" />
            )}
            <div className="space-y-0.5">
              {group.items.filter((item) => isAdmin || !item.superAdminOnly).map(({ label, href, icon: Icon, badge: _staticBadge }) => {
                const active = isActive(href);
                const badge = liveBadge[href] ?? _staticBadge;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={onClose}
                    title={collapsed ? label : undefined}
                    className={cn(
                      'group relative flex items-center gap-3 rounded-xl text-[13px] font-medium transition-all duration-150',
                      collapsed ? 'justify-center p-2.5' : 'px-3 py-2',
                      active
                        ? 'bg-primary/[0.08] text-primary'
                        : 'text-text-muted hover:text-text hover:bg-surface/80',
                    )}
                  >
                    <Icon className={cn(
                      'w-[18px] h-[18px] shrink-0 transition-colors',
                      active ? 'text-primary' : 'text-text-subtle group-hover:text-text-muted',
                    )} />
                    {!collapsed && (
                      <>
                        <span className="truncate">{label}</span>
                        {badge !== undefined && badge > 0 && (
                          <span className="ml-auto text-[10px] font-bold bg-primary text-white rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                            {badge > 99 ? '99+' : badge}
                          </span>
                        )}
                      </>
                    )}
                    {/* Collapsed: show a small dot when there's a badge */}
                    {collapsed && badge !== undefined && badge > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className={cn(
        'border-t border-border shrink-0',
        collapsed ? 'p-2' : 'px-3 py-3',
      )}>
        {!isAdmin && !collapsed && socialRole && (
          <p className="px-3 pb-2 text-[10px] font-semibold text-text-subtle uppercase tracking-[0.1em]">
            {roleLabel(socialRole)} access
          </p>
        )}
        {/* Collapse toggle (desktop only) */}
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className={cn(
              'hidden lg:flex items-center gap-2 w-full rounded-xl text-[13px] font-medium text-text-muted hover:text-text hover:bg-surface/80 transition-all duration-150 mb-1',
              collapsed ? 'justify-center p-2.5' : 'px-3 py-2',
            )}
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            <ChevronLeft className={cn(
              'w-[18px] h-[18px] shrink-0 transition-transform duration-300',
              collapsed && 'rotate-180',
            )} />
            {!collapsed && <span>Collapse</span>}
          </button>
        )}
        <Link
          href="/"
          target="_blank"
          className={cn(
            'flex items-center gap-2 rounded-xl text-[13px] font-medium text-text-subtle hover:text-primary transition-colors',
            collapsed ? 'justify-center p-2.5' : 'px-3 py-2',
          )}
          title={collapsed ? 'Back to Site' : undefined}
        >
          <ExternalLink className="w-[18px] h-[18px] shrink-0" />
          {!collapsed && <span>Back to Site</span>}
        </Link>
      </div>
    </aside>
  );
}
