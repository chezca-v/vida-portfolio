import { defineConfig } from "@neon/config/v1";

// Neon services for this project. Preview with "neon config plan" and apply
// with "neon deploy". Bucket access levels cannot be changed after creation.
export default defineConfig({
  auth: {
    appName: "Vida Portfolio",
    // Only the owner has an account, so nobody can register.
    emailAndPassword: { enabled: true, disableSignUp: true },
  },
  buckets: {
    "project-media": { access: "public_read" },
    schematics: { access: "public_read" },
    certificates: { access: "public_read" },
    logos: { access: "public_read" },
    avatars: { access: "public_read" },
    "proposal-assets": { access: "private" },
  },
});
