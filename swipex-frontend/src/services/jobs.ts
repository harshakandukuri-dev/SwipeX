import api from "./api";
import type { Job, JobRecommendation } from "../types";

export interface JobFilters {
  search?: string;
  location?: string;
  job_type?: string;
  experience_level?: string;
  is_remote?: boolean;
  startups_only?: boolean;
  low_competition_only?: boolean;
}

export const listJobs = (filters: JobFilters = {}) =>
  api.get<Job[]>("/jobs", { params: filters });

export const getRecommendations = (limit = 20) =>
  api.get<JobRecommendation[]>("/jobs/recommendations", { params: { limit } });

export const getSimilarJobs = (jobId: number, limit = 6) =>
  api.get<JobRecommendation[]>(`/jobs/${jobId}/similar`, { params: { limit } });

export const getMyJobs = () => api.get<Job[]>("/jobs/mine/list");

export const createJob = (data: Partial<Job>) => api.post<Job>("/jobs", data);

export const updateJob = (id: number, data: Partial<Job>) =>
  api.put<Job>(`/jobs/${id}`, data);

export const deleteJob = (id: number) => api.delete(`/jobs/${id}`);
