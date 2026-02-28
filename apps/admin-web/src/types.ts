export type PublishStatus = "draft" | "published" | "archived";
export type ThemeColor = "violet" | "blue" | "green" | "red" | "black-white" | "grey";

export type ApiError = { error: { code: string; message: string; details?: unknown } };

export type ApiResponse<T> = { data: T; meta?: Record<string, unknown> };

export type User = {
  id: number;
  email: string;
  name: string;
  photoUrl?: string;
  role?: string;
};

export type PostInput = {
  title: string;
  slug?: string;
  excerpt?: string;
  content: string;
  status: PublishStatus;
  featuredImageId?: number | null;
  categoryIds?: number[];
};

export type Post = PostInput & {
  id: number;
  slug: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  featuredImage?: Media | null;
  categories?: Category[];
};

export type CategoryInput = {
  name: string;
  slug?: string;
  description?: string;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { posts: number };
};

export type PageInput = {
  title: string;
  slug?: string;
  content: string;
  status: PublishStatus;
  featuredImageId?: number | null;
};

export type Page = PageInput & {
  id: number;
  slug: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  featuredImage?: Media | null;
};

export type Media = {
  id: number;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  width: number | null;
  height: number | null;
  altText: string | null;
  path: string;
  url: string;
  createdAt: string;
};

export type SettingsPayload = {
  siteTitle: string;
  tagline: string;
  titleFormat: string;
  metaDescription: string;
  siteIconUrl: string;
  sidebarLogoUrl: string;
  faviconUrl: string;
  language: string;
  timezone: string;
  footerText: string;
};

export type Role = {
  id: number;
  name: string;
  description: string;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
};

export type RoleInput = {
  name: string;
  description: string;
  permissions: string[];
};

export type UserDetail = {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UserInput = {
  name: string;
  email: string;
  password?: string;
  role: string;
  isActive: boolean;
};

export type ApiEndpointDoc = {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  group: string;
  auth: "public" | "session";
  csrf: boolean;
  description: string;
};

export type MonitoringWindow = "15m" | "1h" | "6h" | "24h";
export type MonitoringStep = "15s" | "30s" | "60s" | "300s";

export type MonitoringMetricKey =
  | "gatewayRps"
  | "gatewayErrorPct"
  | "gatewayP95Ms"
  | "gateway401Rps"
  | "gateway403Rps"
  | "gateway429Rps"
  | "apiRps"
  | "apiErrorPct"
  | "apiP95Ms";

export type MonitoringWarning = {
  metric: MonitoringMetricKey;
  message: string;
};

export type MonitoringSeriesPoint = {
  ts: string;
  value: number | null;
};

export type MonitoringOverviewResponse = {
  summary: Record<MonitoringMetricKey, number | null>;
  series: Record<MonitoringMetricKey, MonitoringSeriesPoint[]>;
  warnings: MonitoringWarning[];
  meta: {
    window: MonitoringWindow;
    step: MonitoringStep;
    generatedAt: string;
    source: string;
  };
};

export type ServiceRegistryRoute = {
  route_name: string;
  uri: string;
  methods: string[];
  auth_required: boolean;
};

export type ServiceRegistryService = {
  service_id: string;
  service_name: string;
  owner_team: string;
  upstream_base_url: string;
  healthcheck_path: string;
  auth_mode: string;
  routes: ServiceRegistryRoute[];
  source: "contracts" | "internal";
};

export type ServiceRegistryEndpoint = ApiEndpointDoc & {
  service_id: string;
};
