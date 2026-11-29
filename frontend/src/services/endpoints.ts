import { api } from "./api";
import type {
  AuthResponse,
  City,
  CompareItem,
  CompareResponse,
  Region,
  RunResponse,
  SimulationCreate,
  SimulationDetail,
  SimulationInput,
  SimulationSummary,
  StatsOut,
  User,
} from "../types";

export const authApi = {
  register: (data: { email: string; full_name: string; password: string }) =>
    api.post<AuthResponse>("/api/auth/register", data).then((r) => r.data),
  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>("/api/auth/login", data).then((r) => r.data),
};

export const usersApi = {
  me: () => api.get<User>("/api/users/me").then((r) => r.data),
  update: (data: { full_name: string }) =>
    api.patch<User>("/api/users/me", data).then((r) => r.data),
  changePassword: (data: { current_password: string; new_password: string }) =>
    api.post("/api/users/me/password", data).then(() => undefined),
};

export const geoApi = {
  regions: () => api.get<Region[]>("/api/regions").then((r) => r.data),
  cities: (regionId?: number) =>
    api
      .get<City[]>("/api/cities", { params: regionId ? { region_id: regionId } : undefined })
      .then((r) => r.data),
  city: (slug: string) => api.get<City>(`/api/cities/${slug}`).then((r) => r.data),
};

export const simulationsApi = {
  run: (data: SimulationInput) =>
    api.post<RunResponse>("/api/simulations/run", data).then((r) => r.data),
  create: (data: SimulationCreate) =>
    api.post<SimulationDetail>("/api/simulations", data).then((r) => r.data),
  list: (limit = 50, offset = 0) =>
    api.get<SimulationSummary[]>("/api/simulations", { params: { limit, offset } }).then((r) => r.data),
  stats: () => api.get<StatsOut>("/api/simulations/stats").then((r) => r.data),
  get: (id: number) => api.get<SimulationDetail>(`/api/simulations/${id}`).then((r) => r.data),
  remove: (id: number) => api.delete(`/api/simulations/${id}`).then(() => undefined),
  compare: (items: CompareItem[]) =>
    api.post<CompareResponse>("/api/simulations/compare", { items }).then((r) => r.data),
};
