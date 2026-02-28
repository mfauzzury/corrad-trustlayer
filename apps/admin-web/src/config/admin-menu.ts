import type { Component } from "vue";
import {
  Activity,
  FileText,
  Gauge,
  Image,
  LayoutGrid,
  Menu,
  Settings,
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
      { id: "dashboard", label: "Dashboard", to: "/", icon: Gauge },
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
          { label: "Users", to: "/settings/users" },
          { label: "Roles", to: "/settings/roles" },
          { label: "API Explorer", to: "/settings/api-explorer" },
          { label: "System", to: "/settings/system" },
        ],
      },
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
        id: "api-registry",
        label: "API Registry",
        to: "/platform/api-registry",
        icon: FileText,
      },
      {
        id: "api-audit-trail",
        label: "Audit Trail",
        to: "/platform/audit-trail",
        icon: FileText,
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
