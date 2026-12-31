import type { ReactNode } from "react";

export function SectionIntro({
  align = "start",
  description,
  title,
}: {
  align?: "start" | "center";
  description: ReactNode;
  title: ReactNode;
}) {
  return (
    <div className="story-intro" data-align={align} data-reveal="up">
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}
