import { createContext, useContext, type ReactNode, createElement } from "react";
import { db } from "./db";
import { ProfileStatus, type ProfileStatusValue } from "./constants";

type AuthUser = { id: string; email: string };
type Profile = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  city: string;
  zip: string;
  certState: string;
  certStatus: string;
  yearsExperience: string;
  hoursAvailable: string;
  status: ProfileStatusValue;
};

export type AuthGate =
  | { state: "loading" }
  | { state: "signedOut" }
  | { state: "noProfile"; user: AuthUser }
  | { state: "signedIn"; user: AuthUser; profile: Profile; status: ProfileStatusValue }
  | { state: "error"; message: string };

const AuthContext = createContext<AuthGate>({ state: "loading" });

function computeGate(
  authLoading: boolean,
  user: AuthUser | null | undefined,
  authError: { message: string } | undefined,
  profileLoading: boolean,
  profile: Profile | undefined,
  profileError: { message: string } | undefined
): AuthGate {
  if (authError) return { state: "error", message: authError.message };
  if (authLoading) return { state: "loading" };
  if (!user) return { state: "signedOut" };
  if (profileError) return { state: "error", message: profileError.message };
  if (profileLoading) return { state: "loading" };
  if (!profile) return { state: "noProfile", user };
  return {
    state: "signedIn",
    user,
    profile,
    status: (profile.status ?? ProfileStatus.Pending) as ProfileStatusValue,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { isLoading: authLoading, user, error: authError } = db.useAuth();

  const profileQ = db.useQuery(
    user ? { profiles: { $: { where: { "user.id": user.id } } } } : null
  );

  const gate = computeGate(
    authLoading,
    user as AuthUser | null | undefined,
    authError,
    profileQ.isLoading,
    profileQ.data?.profiles?.[0] as Profile | undefined,
    profileQ.error
  );

  return createElement(AuthContext.Provider, { value: gate }, children);
}

export function useAuthGate(): AuthGate {
  return useContext(AuthContext);
}

export async function sendCode(email: string) {
  await db.auth.sendMagicCode({ email });
}

export async function verifyCode(email: string, code: string) {
  await db.auth.signInWithMagicCode({ email, code });
}

export async function signOut() {
  await db.auth.signOut();
}
