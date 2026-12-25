import Image from "next/image";
import { ViewTransition } from "react";
import type { Project } from "@/server/data";
import { Cover } from "./cover";

type Props = { project: Pick<Project, "slug" | "images">; sizes: string; morph?: boolean; priority?: boolean };
export function ProjectMedia({ project, sizes, morph = true, priority }: Props) {
  const image = project.images[0];
  const tall = image ? image.height > image.width * 1.6 : false;
  // Charts from notebooks are small and lose meaning when cropped.
  const plot = image ? /\/(churn|housing|diabetes|svd-values)/.test(image.src) : false;
  const media = (
    <div className="media" data-tall={tall} data-plot={plot}>
      {image ? project.images.slice(0, tall ? 3 : 1).map((i) => <Image key={i.src} src={i.src} alt={i.alt} width={i.width} height={i.height} sizes={tall ? "240px" : sizes} preload={priority} />) : <Cover seed={project.slug} />}
    </div>
  );
  return morph ? <ViewTransition name={`project-${project.slug}`} share="morph" default="none">{media}</ViewTransition> : media;
}
