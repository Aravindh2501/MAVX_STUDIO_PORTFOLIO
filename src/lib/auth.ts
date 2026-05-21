export function verifyAdminPassword(password: string): boolean {
  const adminPassword = process.env.ADMIN_PASSWORD || "Aravindh@251";
  return password === adminPassword;
}
