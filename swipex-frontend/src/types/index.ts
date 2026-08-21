export type Role = "job_seeker" | "recruiter" | "admin";

export interface Notification {
  id: number;
  type: "NEW_APPLICANT" | "STATUS_CHANGE" | "NEW_MATCH" | "SYSTEM";
  title: string;
  message: string;
  link: string;
  is_read: boolean;
  created_at: string;
}

export interface Company {
  id: number;
  name: string;
  description: string;
  industry: string;
  location: string;
  website: string;
  is_startup: boolean;
  logo_letter: string;
}

export interface Job {
  id: number;
  title: string;
  description: string;
  location: string;
  job_type: "FULL_TIME" | "PART_TIME" | "INTERNSHIP" | "REMOTE";
  experience_level: "FRESHER" | "MID" | "SENIOR";
  skills: string[];
  salary_min: number;
  salary_max: number;
  is_remote: boolean;
  is_active: boolean;
  applicant_count: number;
  competition_level: "LOW" | "MEDIUM" | "HIGH";
  posted_at: string;
  company: Company;
}

export interface JobRecommendation {
  job: Job;
  match_score: number;
  reasons: string[];
}

export interface Application {
  id: number;
  status: "APPLIED" | "SHORTLISTED" | "INTERVIEW" | "REJECTED" | "HIRED";
  applied_at: string;
  job: Job;
}

export interface Applicant {
  id: number;
  status: Application["status"];
  applied_at: string;
  applicant: {
    id: number;
    username: string;
    email: string;
    full_name: string;
    role: Role;
  };
}

export interface Profile {
  id: number;
  display_name: string;
  bio: string;
  location: string;
  experience_level: string;
  skills: string[];
  resume_text: string;
}

export interface Resume {
  id: number;
  label: string;
  content: string;
  is_primary: boolean;
  created_at: string;
}

export interface ATSAnalysis {
  job_id: number;
  job_title: string;
  score: number;
  matched_skills: string[];
  missing_skills: string[];
  keyword_matches: number;
  total_keywords: number;
  suggestions: string[];
}
