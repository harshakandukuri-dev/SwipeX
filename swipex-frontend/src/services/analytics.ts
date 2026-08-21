import api from "./api";

export const recruiterAnalytics = () => api.get("/analytics/recruiter");
export const jobSeekerAnalytics = () => api.get("/analytics/job-seeker");
