import { formatProjectMeta, type ProjectMetaInput } from "@/lib/projectMeta";

type ProjectMetaProps = {
  meta: ProjectMetaInput;
  className?: string;
};

export default function ProjectMeta({ meta, className = "" }: ProjectMetaProps) {
  const text = formatProjectMeta(meta);
  if (!text) return null;
  return <p className={`font-mono text-xs text-muted ${className}`}>{text}</p>;
}
