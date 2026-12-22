import type { SkillGroup } from "@/types/portfolio";

export const skillGroups: SkillGroup[] = [
  {
    id: "languages",
    color: "#c93c00",
    category: { en: "Languages", es: "Lenguajes" },
    items: [
      {
        name: "TypeScript",
        logo: "/logos/typescript.png",
        cover: "#22374e",
        link: "https://youtu.be/fUgxxhI_bvc?si=FP_gmO0UMxCykenj",
      },
      {
        name: "JavaScript",
        logo: "/logos/javascript.png",
        cover: "#5b552b",
        link: "https://www.aprendejavascript.dev/",
      },
      {
        name: "C#",
        logo: "/logos/csharp.png",
        cover: "#3c2b51",
        link: "https://www.tutorialesprogramacionya.com/csharpya/",
      },
      {
        name: "Python",
        logo: "/logos/python.png",
        cover: "#293d4c",
        link: "https://www.w3schools.com/python/",
      },
    ],
  },
  {
    id: "frontend",
    color: "#7358ff",
    category: { en: "Frontend", es: "Frontend" },
    items: [
      {
        name: "Next.js",
        logo: "/logos/nextjs.png",
        cover: "#414141",
        link: "https://youtu.be/jMy4pVZMyLM?si=JyWwkmxq5w1oyREl",
      },
      {
        name: "React",
        logo: "/logos/react.png",
        cover: "#30545e",
        link: "https://github.com/midudev/aprendiendo-react",
      },
      {
        name: "Sass",
        logo: "/logos/sass.png",
        cover: "#513141",
        link: "https://sass-lang.com/guide/",
      },
      {
        name: "Bootstrap",
        logo: "/logos/bootstrap.png",
        cover: "#3c2e4f",
        link: "https://getbootstrap.esdocu.com/docs/5.1/getting-started/introduction/",
      },
      {
        name: "CSS",
        logo: "/logos/css.png",
        cover: "#204356",
        link: "https://github.com/LucasButto/Resumen-HTML-CSS-JS/tree/main/CSS",
      },
      {
        name: "HTML",
        logo: "/logos/html.png",
        cover: "#572b1e",
        link: "https://github.com/LucasButto/Resumen-HTML-CSS-JS/tree/main/HTML",
      },
    ],
  },
  {
    id: "backend",
    color: "#0d7a43",
    category: { en: "Backend", es: "Backend" },
    items: [
      {
        name: ".NET Core",
        logo: "/logos/netcore.png",
        cover: "#382b53",
        link: "https://www.youtube.com/playlist?list=PL0-hIHBwsOM5tjSkf1KRvS93aT6JbL8If",
      },
      {
        name: "Node.js",
        // note: { en: "learning", es: "aprendiendo" },
        logo: "/logos/nodejs.png",
        cover: "#2f432a",
        link: "https://www.youtube.com/playlist?list=PLUofhDIg_38qm2oPOV-IRTTEKyrVBBaU7",
      },
      {
        name: "MySQL",
        logo: "/logos/mysql.png",
        cover: "#dfe9ee",
        link: "https://www.youtube.com/playlist?list=PLKZTJP_-zNEJfUwtbg2h4ewgaNK5dnzSp",
      },
      {
        name: "SQL Server",
        // Microsoft SQL Server logo, provided by Lucas. License: to be confirmed.
        logo: "/logos/sqlserver.png",
        cover: "#ffffff",
        link: "https://learn.microsoft.com/en-us/sql/sql-server/",
      },
    ],
  },
  {
    id: "tools",
    color: "#1e4fa8",
    category: { en: "Tools", es: "Herramientas" },
    items: [
      {
        name: "Git",
        logo: "/logos/git.png",
        cover: "#5b2b22",
        link: "https://git-scm.com/doc",
      },
      {
        name: "GitHub",
        logo: "/logos/github.png",
        cover: "#3d3f42",
        link: "https://github.com/",
      },
      {
        name: "Visual Studio Code",
        logo: "/logos/visualstudiocode.png",
        cover: "#204158",
        link: "https://code.visualstudio.com/docs",
      },
      {
        name: "Visual Studio 2022",
        logo: "/logos/visualstudio2022.png",
        cover: "#482f4c",
        link: "https://docs.microsoft.com/en-us/visualstudio/",
      },
      {
        name: "Jira",
        logo: "/logos/jira.png",
        cover: "#1e3a5f",
        link: "https://www.atlassian.com/es/software/jira/guides/getting-started/introduction#what-is-jira-software",
      },
      {
        name: "Trello",
        logo: "/logos/trello.png",
        cover: "#1b3e53",
        link: "https://trello.com/guide",
      },
      {
        name: "Firebase",
        logo: "/logos/firebase.png",
        cover: "#5f501f",
        link: "https://firebase.google.com/docs",
      },
      {
        name: "Postman",
        logo: "/logos/postman.png",
        cover: "#5f3323",
        link: "https://learning.postman.com/docs/getting-started/introduction/",
      },
      {
        name: "Claude",
        logo: "/logos/claude.png",
        cover: "#54372d",
        link: "https://claude.ai/",
      },
    ],
  },
  {
    id: "ai",
    color: "#b3268a",
    category: { en: "AI Tools", es: "Herramientas de IA" },
    items: [
      {
        name: "Claude Code",
        logo: "/logos/claudecode.png",
        cover: "#54372d",
        link: "https://claude.com/product/claude-code",
      },
      {
        name: "Codex",
        logo: "/logos/codex.png",
        cover: "#38385f",
        link: "https://openai.com/codex/",
      },
      {
        name: "GitHub Copilot",
        logo: "/logos/githubcopilot.png",
        cover: "#3d3f42",
        link: "https://github.com/features/copilot",
      },
    ],
  },
];

export const totalSkills = skillGroups.reduce(
  (total, group) => total + group.items.length,
  0,
);
