import type { Role, User } from "@prisma/client";
import prisma from "@/lib/prisma";

const PHONE_PATTERN = /^09\d{8}$/;

export function isValidPhone(phone: string): boolean {
  return PHONE_PATTERN.test(phone.replace(/[-\s]/g, ""));
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[-\s]/g, "");
}

export async function findUserByLineId(lineId: string): Promise<User | null> {
  return prisma.user.findUnique({ where: { lineId } });
}

export async function registerUser(input: {
  lineId: string;
  name: string;
  phone: string;
  role: Role;
}): Promise<{ user: User; created: boolean }> {
  const phone = normalizePhone(input.phone);
  const existing = await findUserByLineId(input.lineId);

  if (existing) {
    const user = await prisma.user.update({
      where: { lineId: input.lineId },
      data: {
        name: input.name.trim(),
        phone,
        role: input.role,
      },
    });
    return { user, created: false };
  }

  const user = await prisma.user.create({
    data: {
      lineId: input.lineId,
      name: input.name.trim(),
      phone,
      role: input.role,
    },
  });
  return { user, created: true };
}

export function roleLabel(role: Role): string {
  switch (role) {
    case "CLIENT":
      return "客戶";
    case "CLEANER":
      return "清潔員";
    case "ADMIN":
      return "管理員";
    default:
      return role;
  }
}
