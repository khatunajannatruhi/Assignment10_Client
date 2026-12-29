'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Leaf,
  Menu,
  X,
  Home,
  LogOut,
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  Receipt,
  User,
  Recycle,
  Layers,
  Users,
  MapPin,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/shared/PageLoader';
import { NotificationBell } from '@/components/shared/NotificationBell';
import { Button } from '@/components/ui/button';
import { cn, getInitials } from '@/lib/utils';

const NAV_BY_ROLE = {
  customer: [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard, exact: true },
    { href: '/dashboard/request-pickup', label: 'Request Pickup', icon: PlusCircle },
    { href: '/dashboard/requests', label: 'My Requests', icon: ClipboardList },
    { href: '/dashboard/payments', label: 'Payment History', icon: Receipt },
    { href: '/dashboard/profile', label: 'Profile', icon: User },
  ],
  operator: [
    { href: '/operator/dashboard', label: 'Overview', icon: LayoutDashboard, exact: true },
    { href: '/operator/requests', label: 'Assigned Requests', icon: ClipboardList },
    { href: '/operator/recycling', label: 'Waste Recycling', icon: Recycle },
    { href: '/operator/profile', label: 'Profile', icon: User },
  ],
  admin: [
    { href: '/admin/dashboard', label: 'Overview & Analytics', icon: LayoutDashboard, exact: true },
    { href: '/admin/requests', label: 'Collection Requests', icon: ClipboardList },
    { href: '/admin/categories', label: 'Waste Categories', icon: Layers },
    { href: '/admin/operators', label: 'Manage Operators', icon: Users },
    { href: '/admin/areas', label: 'Areas & Centers', icon: MapPin },
    { href: '/admin/profile', label: 'Profile', icon: User },
  ],
};

export function DashboardShell({ allowedRole, children }) {
  const { user, loading, deactivatedError, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (deactivatedError) return;
    if (!user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }
    if (allowedRole && user.role !== allowedRole) {
      router.replace('/access-denied');
    }
  }, [user, loading, deactivatedError, allowedRole, pathname, router]);

  if (loading) {
    return <PageLoader fullScreen label="Loading EcoSort workspace..." />;
  }

  if (deactivatedError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-red-200 bg-white p-8 text-center shadow-elevated space-y-4">
          <h1 className="font-display text-2xl font-bold text-red-700">Account Deactivated</h1>
          <p className="text-sm text-muted-foreground">{deactivatedError}</p>
          <Button
            variant="outline"
            onClick={async () => {
              await signOut();
              router.push('/');
            }}
          >
            Return Home
          </Button>
        </div>
      </div>
    );
  }

  if (!user || (allowedRole && user.role !== allowedRole)) {
    return <PageLoader fullScreen label="Verifying permissions..." />;
  }

  const navItems = NAV_BY_ROLE[user.role] || [];

  const handleLogout = async () => {
    await signOut();
    toast.success('Logged out successfully.');
    router.push('/');
  };

  const SidebarBody = () => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-20 items-center justify-between border-b border-border px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
              <Leaf className="h-4 w-4 text-emerald-200" />
            </div>
            <div>
              <span className="font-display text-xl font-bold text-forest-900">
                Eco<span className="text-secondary">Sort</span>
              </span>
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {user.role} Portal
              </p>
            </div>
          </Link>
          <button className="lg:hidden p-1.5" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="p-4 space-y-1.5">
          {navItems.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                  active
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-foreground/80 hover:bg-forest-50 hover:text-forest-900'
                )}
              >
                <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-emerald-200' : 'text-primary')} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-border p-4 space-y-3">
        <div className="flex items-center gap-3 rounded-xl bg-alabaster p-3 border border-border/70">
          {user.image ? (
            <img src={user.image} alt={user.name} referrerPolicy="no-referrer" className="h-9 w-9 rounded-full object-cover" />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-100 text-xs font-bold text-forest-800">
              {getInitials(user.name)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/">
              <Home className="h-3.5 w-3.5" /> Site
            </Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-red-600 hover:bg-red-50">
            <LogOut className="h-3.5 w-3.5" /> Logout
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background">
      <aside className="hidden lg:block w-72 shrink-0 border-r border-border bg-white sticky top-0 h-screen overflow-y-auto">
        <SidebarBody />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/45" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 h-full w-72 bg-white shadow-2xl">
            <SidebarBody />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-white/90 px-4 sm:px-8 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-white"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground hidden sm:inline">
              EcoSort &middot; {user.role} workspace
            </span>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <Link href="/" className="text-xs font-medium text-primary hover:underline">
              Public Site
            </Link>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
