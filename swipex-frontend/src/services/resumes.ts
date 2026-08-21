import api from "./api";
import type { Resume, ATSAnalysis } from "../types";

export const listResumes = () => api.get<Resume[]>("/resumes");

export const createResume = (data: { label: string; content: string; is_primary: boolean }) =>
  api.post<Resume>("/resumes", data);

export const deleteResume = (id: number) => api.delete(`/resumes/${id}`);

export const analyzeResume = (job_id: number, resume_text?: string) =>
  api.post<ATSAnalysis>("/resumes/analyze", { job_id, resume_text });

export const uploadResume = (file: File) => {
  const form = new FormData();
  form.append("file", file);
  return api.post<Resume>("/resumes/upload", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
