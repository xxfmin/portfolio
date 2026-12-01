export interface ExperienceProps {
  company: string;
  title: string;
  date: string;
  companyUrl: string;
}

export const experiences: ExperienceProps[] = [
  {
    company: "JPMorganChase",
    title: "Software Engineer",
    date: "Jul 2026 — Present",
    companyUrl: "https://www.jpmorganchase.com",
  },
  {
    company: "Intel",
    title: "Offensive Security Research Intern",
    date: "May — Aug 2024",
    companyUrl: "https://www.intel.com",
  },
  {
    company: "Intel",
    title: "Research Intern",
    date: "May — Aug 2023",
    companyUrl: "https://www.intel.com",
  },
  {
    company: "Accenture",
    title: "Solutions Architect Intern",
    date: "Sep — Dec 2022",
    companyUrl: "https://www.accenture.com",
  },
];

export interface ProjectProps {
  title: string;
  titleIcon?: string;
  titleSuffix?: string;
  description: string;
  slug: string;
}

export const projects: ProjectProps[] = [
  {
    title: "ucfSpots",
    description:
      "Live classroom availability for UCF students to find open study spots across campus. Reached 3,500+ users in the first month.",
    slug: "ucf-spots",
  },
  {
    title: "Mirai Arcade's Inventory Management System",
    titleIcon: "/icons/mirai.webp",
    titleSuffix: "'s Inventory Management System",
    description:
      "Inventory platform with microservices architecture, Kafka event streaming, and demand forecasting. Finalist at the UCF Senior Design showcase.",
    slug: "mirai-arcade",
  },
  {
    title: "MCP Doc Server",
    description:
      "Fully local MCP server for semantic document search. Index PDFs, HTML, and Markdown with vector embeddings for LLM access to project-specific context.",
    slug: "mcp-doc-server",
  },
  {
    title: "Delta Palette",
    description:
      "Colorblind accessibility tool using Oklab and distance-maximization to generate palettes distinguishable for people with color vision deficiency.",
    slug: "delta-palette",
  },
  {
    title: "Sous",
    description:
      "Multi-agent AI cooking assistant that personalizes recipes based on identified ingredients from images, dietary restrictions, and cooking preferences.",
    slug: "sous",
  },
];

export interface Song {
  audioSrc: string;
  coverImage: string;
  artist: string;
  title: string;
  startTime?: number;
  songUrl: string;
  bg: string;
}

export const songs: Song[] = [
  {
    audioSrc: "/songs/split.mp3",
    coverImage: "/songs/split.webp",
    artist: "88rising, NIKI",
    title: "Split",
    startTime: 0.25,
    songUrl:
      "https://open.spotify.com/track/4Bz72Fo4teXVMvDUi8xuw7?si=27a6ea5278da4407",
    bg: "1A237E",
  },
  {
    audioSrc: "/songs/the-dress.mp3",
    coverImage: "/songs/the-dress.webp",
    artist: "Dijon",
    title: "The Dress",
    startTime: 0,
    songUrl:
      "https://open.spotify.com/track/0YMe6PHRbeDcN7KJdCG0bW?si=865a92b45d8f4450",
    bg: "223311",
  },
  {
    audioSrc: "/songs/fantasmas.mp3",
    coverImage: "/songs/fantasmas.webp",
    artist: "HUMBE",
    title: "fantasmas",
    startTime: 91,
    songUrl:
      "https://open.spotify.com/track/4mmt6QpIOOn5ySzKWB6qOB?si=6350ef7e691c4ee6",
    bg: "2B4D5B",
  },
  {
    audioSrc: "/songs/love-songs.mp3",
    coverImage: "/songs/love-songs.webp",
    artist: "Prospa, Kosmo Kint",
    title: "Love Songs",
    startTime: 22.5,
    songUrl:
      "https://open.spotify.com/track/0aNPB23MLFcGGYaMNN7DCf?si=a03532a2ac5d4a10",
    bg: "9F0000",
  },
];
