import { DashboardShell } from '@/components/layout/DashboardShell';

export default function AdminLayout({ children }) {
  return <DashboardShell allowedRole="admin">{children}</DashboardShell>;
}
