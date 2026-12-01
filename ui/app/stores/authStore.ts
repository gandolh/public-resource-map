import { create } from "zustand";

import { authClient, type PrmUser } from "~/lib/authApi";
import { queryClient } from "~/lib/queryClient";
import type { SessionState } from "../../vendor/ward/ward-auth-react.js";

type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated";

interface AuthState {
  user: PrmUser | null;
  status: AuthStatus;
  isAdmin: boolean;
  reason: string | null;
  bootstrap: () => Promise<void>;
}

function fromSession(state: SessionState): Omit<AuthState, "bootstrap"> {
  switch (state.status) {
    case "loading":
      return { user: null, isAdmin: false, reason: null, status: "loading" };
    case "signed_in": {
      const isAdmin = state.user.role === "admin";
      return {
        user: { id: state.user.id, username: state.user.username, isAdmin },
        isAdmin,
        reason: null,
        status: "authenticated",
      };
    }
    case "signed_out":
      return { user: null, isAdmin: false, reason: state.reason ?? null, status: "unauthenticated" };
    case "error":
      return { user: null, isAdmin: false, reason: null, status: "unauthenticated" };
  }
}

let following = false;
let lastUserId: string | null = null;

function forgetPersonalData(userId: string | null): void {
  if (userId === lastUserId) return;
  lastUserId = userId;
  queryClient.removeQueries({ queryKey: ["me"] });
  queryClient.removeQueries({ queryKey: ["archive", "mine"] });
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "idle",
  isAdmin: false,
  reason: null,

  bootstrap: async () => {
    if (!following) {
      following = true;
      authClient.subscribe(() => {
        const next = fromSession(authClient.getState());
        if (next.status !== "loading") forgetPersonalData(next.user?.id ?? null);
        set(next);
      });
    }
    set({ status: "loading" });
    await authClient.refresh();
  },
}));
