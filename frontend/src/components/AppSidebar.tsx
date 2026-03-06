import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard,
  TrendingUp,
  CalendarDays,
  Users,
  FileText,
  DollarSign,
  MessageSquare,
  MessagesSquare,
  FolderOpen,
  BarChart3,
  Building2,
  Package,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { UserRole } from "@/types/auth";

const navGroups = [
  {
    label: "Overview",
    items: [
      { to: "/", icon: LayoutDashboard, label: "Dashboard" },
    ],
  },
  {
    label: "Sales",
    items: [
      { to: "/pipeline", icon: TrendingUp, label: "Deals Pipeline" },
      { to: "/schedule", icon: CalendarDays, label: "My Schedule" },
    ],
  },
  {
    label: "Clients",
    items: [
      { to: "/clients", icon: Users, label: "All Clients" },
      { to: "/policies", icon: FileText, label: "Policies & Renewals" },
      { to: "/commissions", icon: DollarSign, label: "Commissions" },
    ],
  },
  {
    label: "Communication",
    items: [
      { to: "/messages", icon: MessageSquare, label: "Messages" },
      { to: "/team-chat", icon: MessagesSquare, label: "Team Chat" },
    ],
  },
  {
    label: "Resources",
    items: [
      { to: "/documents", icon: FolderOpen, label: "Documents" },
      { to: "/reports", icon: BarChart3, label: "Reports", allowedRoles: ["admin", "manager"] as UserRole[] },
    ],
  },
  {
    label: "Admin",
    items: [
      { to: "/carriers", icon: Building2, label: "Carrier Access", allowedRoles: ["admin", "manager"] as UserRole[] },
      { to: "/products", icon: Package, label: "Products", allowedRoles: ["admin", "manager"] as UserRole[] },
    ],
    allowedRoles: ["admin", "manager"] as UserRole[],
  },
];

const navItems = navGroups.flatMap((group) => group.items);

function useFilteredNavItems() {
  const { user } = useAuth();

  return navItems.filter((item) => {
    if (!item.allowedRoles) return true;
    if (!user) return false;
    return item.allowedRoles.includes(user.role);
  });
}

function useFilteredNavGroups() {
  const { user } = useAuth();

  return navGroups
    .filter((group) => {
      if (!group.allowedRoles) return true;
      if (!user) return false;
      return group.allowedRoles.includes(user.role);
    })
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (!item.allowedRoles) return true;
        if (!user) return false;
        return item.allowedRoles.includes(user.role);
      }),
    }))
    .filter((group) => group.items.length > 0);
}

export function AppSidebar() {
  const location = useLocation();
  const filteredNavItems = useFilteredNavItems();

  return (
    <aside
      className={cn(
        "hidden sm:block fixed bottom-6 left-1/2 z-30 w-[min(90vw,1280px)] -translate-x-1/2",
        "rounded-[15px] border border-gray-500/30 px-2 py-1.5",
        "backdrop-blur-3xl"
      )}
    >
      <nav className="flex items-center gap-4 overflow-x-auto px-1 sm:justify-center sm:gap-7">
        {filteredNavItems.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              aria-label={item.label}
              className={cn(
                "group relative flex h-12 w-12 items-center justify-center rounded-[18px] text-[14.5px] font-medium transition-all duration-200 sm:h-[60px] sm:w-[60px] sm:rounded-[24px]",
                "hover:-translate-y-1 hover:scale-110",
                isActive
                  ? "bg-white/12 text-white"
                  : "text-white/60 hover:text-white hover:bg-white/8"
              )}
              style={isActive ? { background: "rgba(255,255,255,0.12)" } : undefined}
            >
              <item.icon className="h-5 w-5 sm:h-[28px] sm:w-[28px]" style={{ color: "#191F39" }} />
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export function MobileSidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();
  const groups = useFilteredNavGroups();

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <div key={group.label} className="space-y-2">
          <div className="px-3 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
            {group.label}
          </div>
          <div className="space-y-1">
            {group.items.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] transition-colors",
                    isActive
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
