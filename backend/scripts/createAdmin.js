/*
  Creates (or resets the password of) an ADMIN account.
  Admins can't register on the website, this script is the only way in.

  Run it from the backend folder (it uses MONGODB_URI from your .env):

      npm run create-admin
      npm run create-admin -- you@example.com "Your Name"

  It asks for the password (hidden while you type). On Render, open the
  service's Shell tab and run the same command there to create the admin on
  the live database.
*/
import "dotenv/config";
import readline from "readline";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { User } from "../src/models/User.js";
import { generateUniqueUserCode } from "../src/controllers/authController.js";
import { getPasswordProblem } from "../src/utils/passwordRules.js";
import { placeholderMobile } from "../src/utils/userHelpers.js";

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer.trim());
    });
    if (hidden) {
      // print * instead of the typed characters
      rl._writeToOutput = () => rl.output.write("*");
    }
  });
}

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is missing. Put it in backend/.env first.");
    process.exit(1);
  }

  const [, , emailArg, ...nameParts] = process.argv;
  const email = (emailArg || (await ask("Admin email: "))).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("That is not a valid email address.");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);

  const existing = await User.findOne({ email });
  if (existing && existing.role !== "admin") {
    console.error(`${email} already belongs to a ${existing.role} account. Use a different email for the admin.`);
    await mongoose.disconnect();
    process.exit(1);
  }

  const password = process.env.ADMIN_PASSWORD || (await ask("Admin password: ", { hidden: true }));
  const problem = getPasswordProblem(password);
  if (problem) {
    console.error(problem);
    await mongoose.disconnect();
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  if (existing) {
    existing.passwordHash = passwordHash;
    existing.hasPassword = true;
    existing.tokenVersion = (existing.tokenVersion || 0) + 1; // logs out old sessions
    await existing.save();
    console.log(`Password updated for admin ${email} (${existing.userCode}). Old sessions are logged out.`);
  } else {
    const name = nameParts.join(" ").trim() || (await ask("Admin name: ")) || "Admin";
    const admin = await User.create({
      role: "admin",
      userCode: await generateUniqueUserCode("admin"),
      name,
      email,
      mobile: placeholderMobile(), // required + unique field, admins have no phone
      passwordHash,
      hasPassword: true
    });
    console.log(`Admin created: ${email} (${admin.userCode}). Log in at /admin/login`);
  }

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error("Failed:", err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
