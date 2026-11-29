import {
  GitCompare,
  History,
  LayoutDashboard,
  Map,
  PlayCircle,
  User,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/map", label: "Map & cities", icon: Map },
  { to: "/simulations/new", label: "New simulation", icon: PlayCircle },
  { to: "/history", label: "History", icon: History },
  { to: "/compare", label: "Compare", icon: GitCompare },
  { to: "/profile", label: "Profile", icon: User },
];
