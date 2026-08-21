import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Role } from "../types";

export interface AuthState {
  token: string | null;
  username: string | null;
  role: Role | null;
  userId: number | null;
}

function loadInitialState(): AuthState {
  const raw = localStorage.getItem("swipex_user");
  const token = localStorage.getItem("swipex_token");
  if (raw && token) {
    const parsed = JSON.parse(raw);
    return { token, ...parsed };
  }
  return { token: null, username: null, role: null, userId: null };
}

const initialState: AuthState = loadInitialState();

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ token: string; username: string; role: Role; userId: number }>
    ) => {
      state.token = action.payload.token;
      state.username = action.payload.username;
      state.role = action.payload.role;
      state.userId = action.payload.userId;
      localStorage.setItem("swipex_token", action.payload.token);
      localStorage.setItem(
        "swipex_user",
        JSON.stringify({ username: action.payload.username, role: action.payload.role, userId: action.payload.userId })
      );
    },
    logout: (state) => {
      state.token = null;
      state.username = null;
      state.role = null;
      state.userId = null;
      localStorage.removeItem("swipex_token");
      localStorage.removeItem("swipex_user");
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
