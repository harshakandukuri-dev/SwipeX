import api from "./api";
import type { Role } from "../types";

export interface AuthResponse {
  access_token: string;
  token_type: string;
  role: Role;
  username: string;
  user_id: number;
}

export const login = (username: string, password: string, role: Role) =>
  api.post<AuthResponse>("/auth/login", { username, password, role });

export const register = (data: {
  username: string;
  email: string;
  password: string;
  full_name: string;
  role: Role;
}) => api.post<AuthResponse>("/auth/register", data);
