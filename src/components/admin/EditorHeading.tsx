import { Settings2 } from "lucide-react";

export function EditorHeading({ title }: { title: string }) {
  return (
    <h2 className="studio-sidebar-heading">
      <Settings2 size={18} aria-hidden />
      {title}
    </h2>
  );
}
