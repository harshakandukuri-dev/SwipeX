import api from "./api";
import type { Profile } from "../types";

export const getMyProfile = () => api.get<Profile>("/profile/me");

export const updateMyProfile = (data: Partial<Profile>) =>
  api.put<Profile>("/profile/me", data);

export interface TasteWeight {
  label: string;
  weight: number;
}

export interface TasteProfileResponse {
  top_skills: TasteWeight[];
  top_locations: TasteWeight[];
  has_learned_signal: boolean;
}

export const getTasteProfile = () =>
  api.get<TasteProfileResponse>("/profile/me/taste-profile");
