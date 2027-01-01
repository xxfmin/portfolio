import { ExperienceProps } from "@/lib/data";
import Link from "next/link";

export default function ExperienceCard({
  experience,
}: {
  experience: ExperienceProps;
}) {
  return (
    <div className="flex flex-col gap-1.5 hover:bg-card -mx-3 px-3 py-2 rounded-lg transition-colors duration-300">
      <div className="flex items-center gap-1.5">
        <span className="body-text text-foreground">
          {experience.title}
        </span>
        <span className="text-body text-muted tracking-tight">@</span>
        <Link
          href={experience.companyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-link transition-[color,transform] active:scale-[0.97]"
        >
          {experience.company}
        </Link>
      </div>
      <span className="text-xs text-muted font-mono">{experience.date}</span>
    </div>
  );
}
