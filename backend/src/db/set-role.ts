import { ROLES } from "../plugins/auth/index.js";
import { openAccounts } from "./accounts-cli.js";

const [username, role] = process.argv.slice(2);
if (!username || (role !== ROLES.user && role !== ROLES.admin)) {
  console.error(`Usage: npm run db:set-role -w backend -- <username> <${ROLES.user}|${ROLES.admin}>`);
  process.exit(1);
}

const { accounts, close } = openAccounts();
try {
  const user = await accounts.findUserByUsername(username);
  if (!user) {
    console.error(`No user named ${username}.`);
    process.exitCode = 1;
  } else {
    await accounts.setRole(user.id, role);
    console.log(`${user.username} is now ${role}.`);
  }
} finally {
  close();
}
