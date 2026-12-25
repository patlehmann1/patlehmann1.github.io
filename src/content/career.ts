export interface CareerStop {
  id: "gas" | "bootcamp" | "homes" | "global-payments" | "opm";
  name: string;
  role: string;
  period: string;
  mapLabel: string;
  /** Where the stop sits on the timeline. The first stop has no exact start date, so it only marks the left edge. */
  start: string;
  /** Height of the terrain at this stop, from 0 to 1. */
  elevation: number;
  story: string;
  skills: string[];
  postSlug: string;
}

export const CAREER_STOPS: CareerStop[] = [
  {
    id: "gas",
    name: "Natural Gas",
    role: "Field Work",
    period: "Before 2018",
    mapLabel: "Pre-2018",
    start: "2012-01-01",
    elevation: 0,
    story: "Six-plus years of turning wrenches and 70-hour weeks. You pressure test every connection before you call it done. I still work that way.",
    skills: ["Craftsmanship", "Work ethic"],
    postSlug: "natural-gas-to-dotnet-clean-code",
  },
  {
    id: "bootcamp",
    name: "Coding Bootcamp",
    role: "University of Richmond",
    period: "2018",
    mapLabel: "2018",
    start: "2018-04-01",
    elevation: 0.25,
    story: "I made the jump into tech at 30, with no computer science background and a lot to prove.",
    skills: ["JavaScript", "Node.js", "Express.js", "React", "MySQL"],
    postSlug: "eight-years-later-bootcamp-to-federal-government",
  },
  {
    id: "homes",
    name: "Homes.com",
    role: "Software Developer",
    period: "2019 - 2022",
    mapLabel: "2019",
    start: "2019-01-01",
    elevation: 0.45,
    story: "My first developer job. I started on Node.js microservices, then moved to C# and .NET after CoStar Group acquired the company.",
    skills: ["Node.js", "C#", ".NET", "MongoDB", "SQL Server", "Kubernetes"],
    postSlug: "typescript-to-csharp-transition-guide",
  },
  {
    id: "global-payments",
    name: "Global Payments",
    role: "Software Developer",
    period: "2022 - 2026",
    mapLabel: "2022",
    start: "2022-04-01",
    elevation: 0.7,
    story: "Retail point-of-sale software for more than 22,000 merchants. I grew from backend to full stack and became the team's GitHub Copilot expert.",
    skills: ["TypeScript", "Angular", "React", "AWS", "Azure AD B2C"],
    postSlug: "pendo-onetrust-integration-dotnet",
  },
  {
    id: "opm",
    name: "OPM",
    role: "Federal Software Engineer",
    period: "2026 - Present",
    mapLabel: "2026",
    start: "2026-09-01",
    elevation: 1,
    story: "I joined government through US Tech Force. My team is building Janus, a claim annuity calculator for federal retirement.",
    skills: ["React", "Redux", "TypeScript", "MSSQL"],
    postSlug: "eight-years-later-bootcamp-to-federal-government",
  },
];
