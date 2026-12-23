import type { Access, FieldAccess } from "payload";

export function checkAdminUser(
  user?: { email?: string | null; role?: string | null } | null,
): boolean {
  if (!user) return false;
  if (user.role !== "student") return true;
  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return Boolean(user.email && adminEmails.includes(user.email.toLowerCase()));
}

export const isAdmin: Access = ({ req }) => {
  return checkAdminUser(req.user);
};

export const isAdminField: FieldAccess = ({ req }) => {
  return checkAdminUser(req.user);
};

export const isAdminOrOwner: Access = ({ req }) => {
  if (!req.user) return false;
  if (checkAdminUser(req.user)) return true;
  return {
    user: {
      equals: req.user.id,
    },
  };
};
