import api from "./api";
import type { Company } from "../types";

export const listCompanies = (startupOnly = false) =>
  api.get<Company[]>("/companies", { params: { startup_only: startupOnly } });

export const myCompany = () => api.get<Company>("/companies/me");

export const updateMyCompany = (data: Partial<Company>) =>
  api.put<Company>("/companies/me", data);
