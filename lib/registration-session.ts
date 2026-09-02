import type { Role } from "@prisma/client";

export type RegistrationStep = "awaiting_name" | "awaiting_phone";

export type RegistrationSession = {
  role: Role;
  step: RegistrationStep;
  name?: string;
  updatedAt: number;
};

const SESSION_TTL_MS = 15 * 60 * 1000;

const globalForSessions = globalThis as unknown as {
  lineRegistrationSessions?: Map<string, RegistrationSession>;
};

const sessions =
  globalForSessions.lineRegistrationSessions ??
  new Map<string, RegistrationSession>();

if (process.env.NODE_ENV !== "production") {
  globalForSessions.lineRegistrationSessions = sessions;
}

function isExpired(session: RegistrationSession): boolean {
  return Date.now() - session.updatedAt > SESSION_TTL_MS;
}

export function getRegistrationSession(
  lineId: string,
): RegistrationSession | undefined {
  const session = sessions.get(lineId);
  if (!session) return undefined;
  if (isExpired(session)) {
    sessions.delete(lineId);
    return undefined;
  }
  return session;
}

export function startRegistration(
  lineId: string,
  role: Exclude<Role, "ADMIN">,
): void {
  sessions.set(lineId, {
    role,
    step: "awaiting_name",
    updatedAt: Date.now(),
  });
}

export function updateRegistrationSession(
  lineId: string,
  patch: Partial<Omit<RegistrationSession, "updatedAt">>,
): RegistrationSession | undefined {
  const current = getRegistrationSession(lineId);
  if (!current) return undefined;

  const next: RegistrationSession = {
    ...current,
    ...patch,
    updatedAt: Date.now(),
  };
  sessions.set(lineId, next);
  return next;
}

export function clearRegistrationSession(lineId: string): void {
  sessions.delete(lineId);
}
