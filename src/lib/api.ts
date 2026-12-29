import { http } from './http';
import type {
  Admin,
  AdminInput,
  Catalog,
  CreatedAdmin,
  Dashboard,
  Integration,
  ListingInput,
  Question,
  Vehicle,
  VehicleInput,
  VehiclePage,
  VehicleQuery,
} from './types';

const get = async <T>(path: string, params?: object) =>
  (await http.get<T>(path, { params })).data;
const post = async <T = void>(path: string, body?: object) =>
  (await http.post<T>(path, body)).data;

export const api = {
  auth: {
    login: (login: string, password: string) =>
      post<{ token: string; admin: Admin }>('/auth/login', { login, password }),
    me: () => get<Admin>('/auth/me'),
    changePassword: (currentPassword: string, newPassword: string) =>
      post('/auth/password', { currentPassword, newPassword }),
  },
  dashboard: () => get<Dashboard>('/dashboard'),
  vehicles: {
    list: (query: VehicleQuery) => get<VehiclePage>('/vehicles', query),
    catalog: () => get<Catalog>('/vehicles/catalog'),
    find: (id: string) => get<Vehicle>(`/vehicles/${id}`),
    create: (data: VehicleInput) => post<Vehicle>('/vehicles', data),
    update: async (id: string, data: Partial<VehicleInput>) =>
      (await http.patch<Vehicle>(`/vehicles/${id}`, data)).data,
    remove: async (id: string) => {
      await http.delete(`/vehicles/${id}`);
    },
    sell: (id: string) => post<Vehicle>(`/vehicles/${id}/sale`),
    undoSale: async (id: string) =>
      (await http.delete<Vehicle>(`/vehicles/${id}/sale`)).data,
    saveListing: async (id: string, data: ListingInput) =>
      (await http.put<Vehicle>(`/vehicles/${id}/listing`, data)).data,
    publish: (id: string) => post<Vehicle>(`/vehicles/${id}/listing/publish`),
    closeListing: (id: string) =>
      post<Vehicle>(`/vehicles/${id}/listing/close`),
  },
  questions: {
    list: (vehicleId?: string) => get<Question[]>('/questions', { vehicleId }),
    answer: (id: string, text: string) =>
      post(`/questions/${id}/answer`, { text }),
  },
  integration: {
    status: () => get<Integration>('/integration'),
    authorize: () => post<{ url: string }>('/integration/authorize'),
    connect: (code: string, state: string) =>
      post<Integration>('/integration/connect', { code, state }),
    disconnect: async () => {
      await http.delete('/integration');
    },
  },
  admins: {
    list: () => get<Admin[]>('/admins'),
    create: (data: AdminInput) => post<CreatedAdmin>('/admins', data),
    update: async (id: string, data: Partial<Omit<AdminInput, 'login'>>) =>
      (await http.patch<Admin>(`/admins/${id}`, data)).data,
    remove: async (id: string) => {
      await http.delete(`/admins/${id}`);
    },
  },
};
