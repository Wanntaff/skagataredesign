import { notFound } from "next/navigation";
import HeroPreviewClient from "./HeroPreviewClient";
import { resolveHeroPhoto } from "@/lib/heroMedia.server";

export default function PreviewHeroPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const photoConfig = resolveHeroPhoto();
  return <HeroPreviewClient photoConfig={photoConfig} />;
}
