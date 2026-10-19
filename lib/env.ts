// Only a real production deploy fails closed; CI and previews run in demo mode without these.
export const isProduction = () => process.env.VERCEL_ENV === "production";

export function requireInProduction(name: string) {
  const value = process.env[name];
  if (!value && isProduction()) throw new Error(`${name} is not set`);
  return value;
}
