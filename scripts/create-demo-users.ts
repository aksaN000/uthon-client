import { auth } from "../src/lib/auth";
import { DEMO_ACCOUNTS } from "../src/lib/auth-errors";

const NAMES = { volunteer: "Nusrat Jahan", organiser: "Tanvir Ahmed" } as const;

async function main() {
  for (const key of Object.keys(DEMO_ACCOUNTS) as (keyof typeof DEMO_ACCOUNTS)[]) {
    const { email, password } = DEMO_ACCOUNTS[key];
    try {
      await auth.api.signUpEmail({ body: { name: NAMES[key], email, password } });
      console.log(`created ${email}`);
    } catch (error) {
      console.log(`skipped ${email}: ${(error as Error).message}`);
    }
  }
  process.exit(0);
}

main();
