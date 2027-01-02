import { Children } from "react";
import { cn } from "@/lib/utils";

export function StaggeredContainer({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  // The wrappers keep inline children, such as a bare link, in the block spacing
  return (
    <div className={cn("stagger-container", className)}>
      {Children.toArray(children).map((child, index) => (
        <div key={index}>{child}</div>
      ))}
    </div>
  );
}
