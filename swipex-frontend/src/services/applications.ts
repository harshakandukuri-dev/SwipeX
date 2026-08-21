import api from "./api";
import type { Application, Applicant } from "../types";

export const myApplications = () => api.get<Application[]>("/applications/mine");

export const applicantsForJob = (jobId: number) =>
  api.get<Applicant[]>(`/applications/job/${jobId}`);

export const allMyApplicants = () => api.get<Applicant[]>("/applications/mine/all");

export const updateApplicationStatus = (id: number, status: Applicant["status"]) =>
  api.put<Applicant>(`/applications/${id}/status`, { status });
