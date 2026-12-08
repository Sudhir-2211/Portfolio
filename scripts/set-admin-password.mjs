import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { createClient } from "@supabase/supabase-js";

const ownerEmail = "sudhirkumarjpml@gmail.com";

async function main() {
  if (!stdin.isTTY || !stdout.isTTY) {
    throw new Error("Run this command in an interactive terminal.");
  }

  const url = new URL(process.env.SUPABASE_URL ?? "");
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url.protocol !== "https:" || !key) {
    throw new Error("Configure SUPABASE_URL and a server key in .env.local first.");
  }

  const client = createClient(url.origin, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  let owner;
  let page = 1;
  while (page) {
    const { data, error } = await client.auth.admin.listUsers({ page, perPage: 100 });
    if (error) throw new Error("Supabase could not list Auth users.");
    owner = data.users.find(user => user.email?.toLowerCase() === ownerEmail);
    if (owner) break;
    page = data.nextPage ?? 0;
  }
  if (!owner?.email_confirmed_at) {
    throw new Error("Create and confirm the administrator account in Supabase first.");
  }

  stdout.write(`Supabase project: ${url.hostname}\nAdministrator: ${ownerEmail}\n`);
  const output = new Writable({ write(_chunk, _encoding, done) { done(); } });
  const terminal = createInterface({ input: stdin, output, terminal: true, historySize: 0 });
  const cancel = new AbortController();
  terminal.on("SIGINT", () => cancel.abort());

  async function prompt(label) {
    stdout.write(label);
    try {
      return await terminal.question("", { signal: cancel.signal });
    } finally {
      stdout.write("\n");
    }
  }

  let password;
  try {
    password = await prompt("New password (hidden, at least 16 characters): ");
    if (password.length < 16 || password.length > 256) {
      throw new Error("Use a password between 16 and 256 characters.");
    }
    if (password !== await prompt("Confirm new password (hidden): ")) {
      throw new Error("Passwords do not match.");
    }
  } finally {
    terminal.close();
  }

  const { error } = await client.auth.admin.updateUserById(owner.id, { password });
  if (error) throw new Error("Supabase rejected the password or the update could not be saved.");
  stdout.write("Password saved. Sign in at http://localhost:3000/admin.\n");
}

try {
  await main();
} catch (error) {
  console.error(error.name === "AbortError" ? "Cancelled." : error.message);
  process.exitCode = 1;
}
