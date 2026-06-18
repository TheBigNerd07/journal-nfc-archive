import { createHash, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "journal_archive_session";

function configuredUsername() {
  return process.env.APP_USERNAME || "archive";
}

function configuredPassword() {
  return process.env.APP_PASSWORD || "change-this-password";
}

function configuredSecret() {
  return process.env.SESSION_SECRET || "development-only-secret";
}

export function makeSessionToken() {
  return createHash("sha256")
    .update(
      `${configuredSecret()}\0${configuredUsername()}\0${configuredPassword()}`,
    )
    .digest("hex");
}

export function credentialsAreValid(username: string, password: string) {
  const provided = Buffer.from(`${username}\0${password}`);
  const expected = Buffer.from(
    `${configuredUsername()}\0${configuredPassword()}`,
  );

  return (
    provided.length === expected.length && timingSafeEqual(provided, expected)
  );
}
