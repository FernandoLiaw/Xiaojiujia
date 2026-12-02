// Accounts can use a plain username. Supabase still needs an email,
// so a username is stored as "<username>@xiaojiujia.local" behind the scenes.
const DOMAIN = "@xiaojiujia.local";

export function toEmail(input) {
  const v = (input || "").trim().toLowerCase();
  return v.includes("@") ? v : v + DOMAIN;
}

export function displayName(email) {
  return (email || "").endsWith(DOMAIN) ? email.slice(0, -DOMAIN.length) : email;
}
