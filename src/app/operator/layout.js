import { DashboardShell } from '@/components/layout/DashboardShell';

export default function OperatorLayout({ children }) {
  return <DashboardShell allowedRole="operator">{children}</DashboardShell>;
}
