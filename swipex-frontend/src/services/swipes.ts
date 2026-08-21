import api from "./api";

export const swipeJob = (job_id: number, direction: "LEFT" | "RIGHT") =>
  api.post("/swipes", { job_id, direction });
