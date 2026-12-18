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
const points = months.map(({ total }, index) => ({
  x: 51 + index * 78,
  y: 160 - Math.round(66 * total / peak),
}));
const trace = points.map(({ x, y }) => `${x},${y}`).join(" ");
const labels = months.map(({ key, total }, index) => {
  const { x, y } = points[index];
  const current = index === months.length - 1;
  return `  <g transform="translate(${x} 0)">
    <text y="${y - 16}" fill="${current ? "#61f5c3" : "#e5edf6"}">${total}</text>
    <circle cy="${y}" r="5" stroke="#61f5c3" stroke-width="3" fill="${current ? "#61f5c3" : "#090d12"}"/>
    <text y="200">${key.slice(5)}</text>
  </g>`;
}).join("\n");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 224" role="img" aria-labelledby="title desc" font-family="Consolas, 'Liberation Mono', monospace" font-size="25" text-anchor="middle" fill="#aab8c8">
  <title id="title">Monthly GitHub contributions through ${synced}</title>
  <desc id="desc">${months.map(({ key, total }) => `${key}: ${total}`).join(", ")}</desc>
  <rect width="960" height="224" rx="16" fill="#090d12"/>
  <text x="36" y="42" text-anchor="start" fill="#e5edf6">monthly contributions</text>
  <text x="924" y="42" text-anchor="end">${months[0].key} → ${synced}</text>
  <path d="M51 94H909M51 127H909M51 160H909" stroke="#2b3743" stroke-dasharray="3 6"/>
  <polyline points="${trace}" fill="none" stroke="#61f5c3" stroke-width="3" stroke-linejoin="round"/>
${labels}
</svg>
`;

const outputPath = new URL("../assets/dashboard.svg", import.meta.url);
await mkdir(new URL("../assets/", import.meta.url), { recursive: true });
await writeFile(outputPath, svg, "utf8");
console.log(`wrote: ${outputPath.pathname}`);
