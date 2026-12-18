import { mkdir, writeFile } from "node:fs/promises";

const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("GITHUB_TOKEN is required");

const login = process.env.GITHUB_LOGIN || "nerored";
const query = `query($login:String!){
  user(login:$login){
    contributionsCollection{
      contributionCalendar{ weeks{ contributionDays{ date contributionCount } } }
    }
  }
}`;
const response = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: {
    Authorization: `bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ query, variables: { login } }),
});
const payload = await response.json();
if (!response.ok || payload.errors?.length) {
  const messages = payload.errors?.map((error) => error.message).join("; ");
  throw new Error(`GitHub GraphQL request failed: ${messages || response.status}`);
}

const weeks = payload.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
if (!weeks?.length) throw new Error(`No contribution calendar for ${login}`);

const today = new Date();
const synced = today.toISOString().slice(0, 10);
const totals = new Map();
for (const week of weeks) {
  for (const day of week.contributionDays) {
    const key = day.date.slice(0, 7);
    totals.set(key, (totals.get(key) ?? 0) + day.contributionCount);
  }
}
const months = Array.from({ length: 12 }, (_, index) => {
  const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 11 + index, 1));
  const key = date.toISOString().slice(0, 7);
  return { key, total: totals.get(key) ?? 0 };
});

const peak = Math.max(1, ...months.map(({ total }) => total));
const bars = months.map(({ key, total }, index) => {
  const height = Math.round(92 * total / peak);
  const color = index === months.length - 1 ? "#ba391c" : "#192e33";
  return `  <g transform="translate(${62 + index * 76} 180)" fill="${color}">
    <text y="${-height - 10}" font-weight="bold">${total}</text>
    <rect x="-20" y="${-height}" width="40" height="${height}"/>
    <text y="32">${key.slice(5)}</text>
  </g>`;
}).join("\n");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 232" role="img" aria-labelledby="title desc" font-family="Arial, sans-serif" font-size="26" text-anchor="middle" fill="#192e33">
  <title id="title">Monthly GitHub contributions through ${synced}</title>
  <desc id="desc">${months.map(({ key, total }) => `${key}: ${total}`).join(", ")}</desc>
  <rect width="960" height="232" fill="#f6f3ea"/>
  <text x="32" y="40" text-anchor="start" font-weight="bold">Monthly contributions</text>
  <text x="928" y="40" text-anchor="end">${months[0].key} — ${synced}</text>
  <path d="M32 180H928" stroke="#89918d"/>
${bars}
</svg>
`;

const outputPath = new URL("../assets/dashboard.svg", import.meta.url);
await mkdir(new URL("../assets/", import.meta.url), { recursive: true });
await writeFile(outputPath, svg, "utf8");
console.log(`wrote: ${outputPath.pathname}`);
