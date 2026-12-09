# Neon authentication schema

Apply [`migrations/001_users_auth.sql`](./migrations/001_users_auth.sql) once to the Neon database before using registration and login. The migration creates the `users` table with a unique, lowercase email and a password hash column. Passwords are hashed in the app using Node.js `scrypt`; plaintext passwords are never written to Neon.

Set `DATABASE_URL` to the Neon connection string and `AUTH_SESSION_SECRET` to a random secret of at least 32 characters in the deployment environment and local `.env.local`. The login route issues a signed, HTTP-only, same-site cookie that expires after seven days. The session route validates the signature and resolves the current user from Neon.

Registration creates an account but does not automatically sign in. Login sets the session cookie. Logout is available through `DELETE /api/auth/login`.
