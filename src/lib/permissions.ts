import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, adminAc, userAc } from "better-auth/plugins/admin/access";

const statements = {
  ...defaultStatements,
  problem: ["create", "read", "update", "delete"],
  solution: ["create", "read", "update", "delete"]
} as const;

export const ac = createAccessControl(statements);

export const user = ac.newRole(userAc.statements);

export const admin = ac.newRole({
  ...adminAc.statements,
  problem: ["create", "read", "update", "delete"],
  solution: ["create", "read", "update", "delete"]
});
