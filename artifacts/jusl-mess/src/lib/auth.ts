import { create } from "zustand";

interface AuthState {
  adminToken: string | null;
  convenerId: number | null;
  convenerToken: string | null;
  setAdminAuth: (token: string) => void;
  clearAdminAuth: () => void;
  setConvenerAuth: (id: number, token: string) => void;
  clearConvenerAuth: () => void;
}

const isClient = typeof window !== "undefined";

export const useAuthStore = create<AuthState>((set) => ({
  adminToken: isClient ? localStorage.getItem("adminToken") : null,
  convenerId: isClient ? Number(localStorage.getItem("convenerId")) || null : null,
  convenerToken: isClient ? localStorage.getItem("convenerToken") : null,

  setAdminAuth: (token) => {
    if (isClient) localStorage.setItem("adminToken", token);
    set({ adminToken: token });
  },
  clearAdminAuth: () => {
    if (isClient) localStorage.removeItem("adminToken");
    set({ adminToken: null });
  },
  
  setConvenerAuth: (id, token) => {
    if (isClient) {
      localStorage.setItem("convenerId", id.toString());
      localStorage.setItem("convenerToken", token);
    }
    set({ convenerId: id, convenerToken: token });
  },
  clearConvenerAuth: () => {
    if (isClient) {
      localStorage.removeItem("convenerId");
      localStorage.removeItem("convenerToken");
    }
    set({ convenerId: null, convenerToken: null });
  }
}));
