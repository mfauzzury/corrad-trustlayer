import type { Component } from "vue";
import {
  Activity,
  FileText,
  Gauge,
  Image,
  LayoutGrid,
  Menu,
  Settings,
  Shield,
} from "lucide-vue-next";

export type MenuChild = {
  label: string;
  to: string;
};

export type MenuItemDef = {
  id: string;
  label: string;
  to: string;
  icon: Component;
  children?: MenuChild[];
};

export type MenuGroupDef = {
  id: string;
  label: string;
  items: MenuItemDef[];
};

export type AdminMenuPrefs = {
  groupOrder: string[];
  itemOrder: Record<string, string[]>;
  hidden: string[];
  hiddenGroups: string[];
};

export const DEFAULT_MENU: MenuGroupDef[] = [
  {
    id: "portal",
    label: "Portal",
    items: [
      { id: "dashboard", label: "General Dashboard", to: "/dashboard", icon: Gauge },
      { id: "portal-dashboard", label: "Portal Dashboard", to: "/portal/dashboard", icon: Gauge },
      {
        id: "posts",
        label: "Posts",
        to: "/posts",
        icon: FileText,
        children: [
          { label: "All Posts", to: "/posts" },
          { label: "Add New", to: "/posts/new" },
          { label: "Categories", to: "/categories" },
        ],
      },
      {
        id: "pages",
        label: "Pages",
        to: "/pages",
        icon: FileText,
        children: [
          { label: "All Pages", to: "/pages" },
          { label: "Add New", to: "/pages/new" },
        ],
      },
      {
        id: "media",
        label: "Media",
        to: "/media",
        icon: Image,
        children: [{ label: "Library", to: "/media" }],
      },
    ],
  },
  {
    id: "administration",
    label: "Administration",
    items: [
      { id: "menus", label: "Menus", to: "/menus", icon: Menu },
      {
        id: "settings",
        label: "Settings",
        to: "/settings",
        icon: Settings,
        children: [
          { label: "General", to: "/settings" },
          { label: "API Explorer", to: "/settings/api-explorer" },
          { label: "System", to: "/settings/system" },
        ],
      },
    ],
  },
  {
    id: "access-control",
    label: "Access Control",
    items: [
      { id: "access-users", label: "Users", to: "/access/users", icon: Shield },
      { id: "access-roles", label: "Roles", to: "/access/roles", icon: Shield },
    ],
  },
  {
    id: "api-suite",
    label: "API Suite",
    items: [
      {
        id: "api-monitoring",
        label: "API Monitoring",
        to: "/platform/monitoring",
        icon: Activity,
      },
      {
        id: "api-attendance",
        label: "Attendance",
        to: "/platform/attendance",
        icon: FileText,
      },
      {
        id: "api-registry",
        label: "API Registry",
        to: "/platform/api-registry",
        icon: FileText,
        children: [
          { label: "Dashboard", to: "/platform/api-registry" },
          { label: "Register API", to: "/platform/api-registry/new" },
        ],
      },
      {
        id: "api-audit-trail",
        label: "Audit Trail",
        to: "/platform/audit-trail",
        icon: FileText,
        children: [
          { label: "Events", to: "/platform/audit-trail/events" },
          { label: "Policies", to: "/platform/audit-trail/policies" },
          { label: "Exports", to: "/platform/audit-trail/exports" },
        ],
      },
      {
        id: "api-gateway-policies",
        label: "Gateway Policies",
        to: "/platform/gateway-policies",
        icon: Shield,
      },
      {
        id: "api-logging",
        label: "Logging",
        to: "/platform/logging",
        icon: FileText,
      },
    ],
  },
  {
    id: "development",
    label: "Development",
    items: [
      {
        id: "kitchen-sink",
        label: "Kitchen Sink",
        to: "/kitchen-sink",
        icon: LayoutGrid,
        children: [
          { label: "Components", to: "/kitchen-sink" },
          { label: "Forms", to: "/kitchen-sink/forms" },
          { label: "Charts", to: "/kitchen-sink/charts" },
        ],
      },
    ],
  },
];
