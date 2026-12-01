import { mkdir, writeFile } from "node:fs/promises";

const token = process.env.GITHUB_TOKEN;
if (!token) {
  throw new Error("GITHUB_TOKEN is required");
}

const login = process.env.GITHUB_LOGIN || "nerored";
const endpoint = "https://api.github.com/graphql";
const query = `query($login:String!){
  user(login:$login){
    followers{ totalCount }
    publicRepositories: repositories(privacy:PUBLIC, ownerAffiliations:OWNER){ totalCount }
    ownedRepositories: repositories(privacy:PUBLIC, isFork:false, first:100){ nodes{ stargazerCount } }
    contributionsCollection{ contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } }
  }
}`;

const response = await fetch(endpoint, {
  method: "POST",
  headers: {
    Authorization: `bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ query, variables: { login } }),
});

const payload = await response.json();
if (!response.ok || payload.errors?.length) {
  const messages = payload.errors?.map((error) => error.message).join("; ") || `${response.status} ${response.statusText}`;
  throw new Error(`GitHub GraphQL request failed: ${messages}`);
}

const user = payload.data?.user;
if (!user) {
  throw new Error(`GitHub GraphQL request returned no user for ${login}`);
}

const calendar = user.contributionsCollection.contributionCalendar;
const today = new Date();
const currentMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
const months = Array.from({ length: 12 }, (_, index) => {
  const date = new Date(Date.UTC(currentMonth.getUTCFullYear(), currentMonth.getUTCMonth() - 11 + index, 1));
  return {
    key: `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`,
    label: date.toLocaleString("en-US", { month: "short", timeZone: "UTC" }).toUpperCase(),
    total: 0,
  };
});
const monthIndex = new Map(months.map((month, index) => [month.key, index]));
for (const week of calendar.weeks) {
  for (const day of week.contributionDays) {
    const index = monthIndex.get(day.date.slice(0, 7));
    if (index !== undefined) months[index].total += day.contributionCount;
  }
}

const stars = user.ownedRepositories.nodes.reduce((sum, repository) => sum + repository.stargazerCount, 0);
const maxMonth = Math.max(...months.map((month) => month.total), 1);
const outputPath = new URL("../assets/dashboard.svg", import.meta.url);
const outputFile = outputPath.pathname;
const synced = today.toISOString().slice(0, 10);
const esc = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const barStart = 506;
const barWidth = 46;
const barGap = 10;
const baseline = 250;
const maxHeight = 170;
const bars = months.map((month, index) => {
  const x = barStart + index * (barWidth + barGap);
  const height = Math.max(10, Math.round((month.total / maxMonth) * maxHeight));
  const y = baseline - height;
  const color = index % 3 === 0 ? "url(#cyan)" : index % 3 === 1 ? "url(#magenta)" : "url(#lime)";
  return `    <rect x="${x}" y="${y}" width="${barWidth}" height="${height}" rx="${barWidth / 2}" fill="${color}" opacity="0.94"/>\n    <text x="${x + barWidth / 2}" y="280" text-anchor="middle" class="month">${esc(month.label)}</text>`;
}).join("\n");

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="380" viewBox="0 0 1280 380" role="img" aria-labelledby="title desc">
  <title id="title">GitHub profile metrics and contribution activity</title>
  <desc id="desc">Public repositories, followers, owned repository stars, and contributions over the last twelve calendar months for ${esc(login)}.</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0B1220"/><stop offset="1" stop-color="#0F172A"/></linearGradient>
    <linearGradient id="cyan" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#0891B2"/><stop offset="1" stop-color="#22D3EE"/></linearGradient>
    <linearGradient id="magenta" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#DB2777"/><stop offset="1" stop-color="#F472B6"/></linearGradient>
    <linearGradient id="lime" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#65A30D"/><stop offset="1" stop-color="#A3E635"/></linearGradient>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#1E293B" stroke-width="1" opacity="0.48"/></pattern>
    <style>
      text{font-family:"JetBrains Mono","SFMono-Regular",Consolas,"Liberation Mono",Menlo,monospace}
      .eyebrow{font-size:16px;letter-spacing:3px;fill:#22D3EE;font-weight:700}
      .value{font-size:52px;letter-spacing:-2px;fill:#E5E7EB;font-weight:700}
      .label{font-size:15px;letter-spacing:2px;fill:#94A3B8;font-weight:700}
      .heading{font-size:18px;letter-spacing:3px;fill:#E5E7EB;font-weight:700}
      .month{font-size:14px;letter-spacing:1px;fill:#94A3B8;font-weight:700}
      .footer{font-size:14px;letter-spacing:2px;fill:#94A3B8}
      @media (prefers-reduced-motion: reduce){.live{animation:none!important}}
      .live{animation:breathe 3.5s ease-in-out infinite}
      @keyframes breathe{0%,100%{opacity:.45}50%{opacity:1}}
    </style>
  </defs>
  <rect width="1280" height="380" rx="8" fill="url(#bg)"/>
  <rect x="1" y="1" width="1278" height="378" rx="8" fill="url(#grid)" stroke="#1E293B" stroke-width="2"/>
  <path d="M464 42V304" stroke="#1E293B" stroke-width="1"/>
  <text x="32" y="45" class="eyebrow">PROFILE / NERORED</text>
  <g transform="translate(32 78)">
    <text x="0" y="0" class="value">${user.publicRepositories.totalCount}</text><text x="0" y="30" class="label">PUBLIC REPOS</text>
    <text x="224" y="0" class="value">${user.followers.totalCount}</text><text x="224" y="30" class="label">FOLLOWERS</text>
    <text x="0" y="104" class="value">${stars}</text><text x="0" y="134" class="label">OWNED STARS</text>
    <text x="224" y="104" class="value">${calendar.totalContributions}</text><text x="224" y="134" class="label">CONTRIBUTIONS / 365D</text>
  </g>
  <g aria-label="Contribution activity chart">
    <text x="506" y="45" class="heading">ACTIVITY / LAST 12 MONTHS</text>
    <path d="M506 250H1178" stroke="#94A3B8" stroke-width="1" opacity="0.34"/>
${bars}
  </g>
  <path d="M32 320H1248" stroke="#1E293B" stroke-width="1"/>
  <circle cx="33" cy="348" r="5" fill="#A3E635" class="live"/>
  <text x="48" y="353" class="footer">SYNCED ${synced} · VIA GITHUB ACTIONS</text>
</svg>
`;

await mkdir(new URL("../assets/", import.meta.url), { recursive: true });
await writeFile(outputPath, svg, "utf8");
console.log(`public repos: ${user.publicRepositories.totalCount}`);
console.log(`followers: ${user.followers.totalCount}`);
console.log(`owned stars: ${stars}`);
console.log(`contributions: ${calendar.totalContributions}`);
console.log(`wrote: ${outputFile}`);
