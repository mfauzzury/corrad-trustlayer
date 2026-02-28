import { createRouter, createWebHistory } from "vue-router";

import DashboardView from "@/views/DashboardView.vue";
import GeneralDashboardView from "@/views/GeneralDashboardView.vue";
import KitchenChartsView from "@/views/KitchenChartsView.vue";
import KitchenFormsView from "@/views/KitchenFormsView.vue";
import LoginView from "@/views/LoginView.vue";
import MediaLibraryView from "@/views/MediaLibraryView.vue";
import KitchenSinkView from "@/views/KitchenSinkView.vue";
import PageEditorView from "@/views/PageEditorView.vue";
import PagesListView from "@/views/PagesListView.vue";
import PostEditorView from "@/views/PostEditorView.vue";
import PostsListView from "@/views/PostsListView.vue";
import CategoriesListView from "@/views/CategoriesListView.vue";
import CategoryEditorView from "@/views/CategoryEditorView.vue";
import MenusView from "@/views/MenusView.vue";
import RolesView from "@/views/RolesView.vue";
import SettingsView from "@/views/SettingsView.vue";
import SystemInfoView from "@/views/SystemInfoView.vue";
import ApiExplorerView from "@/views/ApiExplorerView.vue";
import ApiMonitoringView from "@/views/ApiMonitoringView.vue";
import AttendanceView from "@/views/AttendanceView.vue";
import AuditTrailView from "@/views/AuditTrailView.vue";
import AuditPoliciesView from "@/views/AuditPoliciesView.vue";
import AuditExportsView from "@/views/AuditExportsView.vue";
import LoggingView from "@/views/LoggingView.vue";
import GatewayPoliciesView from "@/views/GatewayPoliciesView.vue";
import ApiRegistryDashboardView from "@/views/ApiRegistryDashboardView.vue";
import ApiRegistryDetailView from "@/views/ApiRegistryDetailView.vue";
import ApiRegistryRegisterView from "@/views/ApiRegistryRegisterView.vue";
import UsersView from "@/views/UsersView.vue";
import UserEditView from "@/views/UserEditView.vue";
import { useAuthStore } from "@/stores/auth";
import { useSiteStore } from "@/stores/site";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: "/login", name: "login", component: LoginView, meta: { guestOnly: true, title: "Login" } },
    { path: "/", redirect: "/dashboard" },
    { path: "/dashboard", name: "dashboard", component: GeneralDashboardView, meta: { requiresAuth: true, title: "General Dashboard" } },
    { path: "/portal/dashboard", name: "portal-dashboard", component: DashboardView, meta: { requiresAuth: true, title: "Portal Dashboard" } },
    { path: "/posts", name: "posts", component: PostsListView, meta: { requiresAuth: true, title: "Posts" } },
    { path: "/posts/new", name: "post-create", component: PostEditorView, meta: { requiresAuth: true, title: "New Post" } },
    { path: "/posts/:id", name: "post-edit", component: PostEditorView, meta: { requiresAuth: true, title: "Edit Post" } },
    { path: "/categories", name: "categories", component: CategoriesListView, meta: { requiresAuth: true, title: "Categories" } },
    { path: "/categories/new", name: "category-create", component: CategoryEditorView, meta: { requiresAuth: true, title: "New Category" } },
    { path: "/categories/:id", name: "category-edit", component: CategoryEditorView, meta: { requiresAuth: true, title: "Edit Category" } },
    { path: "/pages", name: "pages", component: PagesListView, meta: { requiresAuth: true, title: "Pages" } },
    { path: "/pages/new", name: "page-create", component: PageEditorView, meta: { requiresAuth: true, title: "New Page" } },
    { path: "/pages/:id", name: "page-edit", component: PageEditorView, meta: { requiresAuth: true, title: "Edit Page" } },
    { path: "/media", name: "media", component: MediaLibraryView, meta: { requiresAuth: true, title: "Media" } },
    { path: "/menus", name: "menus", component: MenusView, meta: { requiresAuth: true, title: "Menus" } },
    { path: "/kitchen-sink", name: "kitchen-sink", component: KitchenSinkView, meta: { requiresAuth: true, title: "Kitchen Sink" } },
    { path: "/kitchen-sink/forms", name: "kitchen-forms", component: KitchenFormsView, meta: { requiresAuth: true, title: "Forms" } },
    { path: "/kitchen-sink/charts", name: "kitchen-charts", component: KitchenChartsView, meta: { requiresAuth: true, title: "Charts" } },
    {
      path: "/profile",
      name: "profile",
      meta: { requiresAuth: true },
      beforeEnter: async () => {
        const auth = useAuthStore();
        await auth.initialize();
        if (auth.user?.id) return `/access/users/${auth.user.id}`;
        return { name: "login" };
      },
      component: { template: "" },
    },
    { path: "/settings", name: "settings", component: SettingsView, meta: { requiresAuth: true, title: "Settings" } },
    { path: "/access/users", name: "access-users", component: UsersView, meta: { requiresAuth: true, title: "Users" } },
    { path: "/access/users/new", name: "access-user-create", component: UserEditView, meta: { requiresAuth: true, title: "New User" } },
    { path: "/access/users/:id", name: "access-user-edit", component: UserEditView, meta: { requiresAuth: true, title: "Edit User" } },
    { path: "/access/roles", name: "access-roles", component: RolesView, meta: { requiresAuth: true, title: "Roles" } },
    { path: "/settings/users", redirect: "/access/users" },
    { path: "/settings/users/new", redirect: "/access/users/new" },
    { path: "/settings/users/:id", redirect: (to) => `/access/users/${to.params.id}` },
    { path: "/settings/roles", redirect: "/access/roles" },
    { path: "/settings/system", name: "settings-system", component: SystemInfoView, meta: { requiresAuth: true, title: "System Info" } },
    { path: "/settings/api-explorer", name: "settings-api-explorer", component: ApiExplorerView, meta: { requiresAuth: true, title: "API Explorer" } },
    { path: "/platform/monitoring", name: "platform-monitoring", component: ApiMonitoringView, meta: { requiresAuth: true, title: "API Monitoring" } },
    { path: "/platform/attendance", name: "platform-attendance", component: AttendanceView, meta: { requiresAuth: true, title: "Attendance" } },
    { path: "/platform/api-registry", name: "platform-api-registry-dashboard", component: ApiRegistryDashboardView, meta: { requiresAuth: true, title: "API Registry Dashboard" } },
    { path: "/platform/api-registry/new", name: "platform-api-registry-new", component: ApiRegistryRegisterView, meta: { requiresAuth: true, title: "Register API Service" } },
    { path: "/platform/api-registry/:serviceId", name: "platform-api-registry-detail", component: ApiRegistryDetailView, meta: { requiresAuth: true, title: "API Service Detail" } },
    { path: "/platform/audit-trail", redirect: (to) => ({ path: "/platform/audit-trail/events", query: to.query }) },
    { path: "/platform/audit-trail/events", name: "platform-audit-trail-events", component: AuditTrailView, meta: { requiresAuth: true, title: "Audit Events" } },
    { path: "/platform/audit-trail/policies", name: "platform-audit-trail-policies", component: AuditPoliciesView, meta: { requiresAuth: true, title: "Audit Policies" } },
    { path: "/platform/audit-trail/exports", name: "platform-audit-trail-exports", component: AuditExportsView, meta: { requiresAuth: true, title: "Audit Exports" } },
    { path: "/platform/gateway-policies", name: "platform-gateway-policies", component: GatewayPoliciesView, meta: { requiresAuth: true, title: "Gateway Policies" } },
    { path: "/platform/logging", name: "platform-logging", component: LoggingView, meta: { requiresAuth: true, title: "Logging" } },
  ],
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  await auth.initialize();

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: "login" };
  }

  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { name: "dashboard" };
  }

  return true;
});

router.afterEach((to) => {
  const site = useSiteStore();
  const pageTitle = (to.meta.title as string) || "Admin";
  site.setDocumentTitle(pageTitle);
});

export default router;
