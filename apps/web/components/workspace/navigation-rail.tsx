import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Boxes,
  Clapperboard,
  FileText,
  FolderKanban,
  Image,
  MessageSquareText,
  Upload,
  Users,
} from "lucide-react";

type NavItem = {
  label: string;
  icon: LucideIcon;
};

const navItems: NavItem[] = [
  { label: "Projects", icon: FolderKanban },
  { label: "Brief", icon: MessageSquareText },
  { label: "Story", icon: BookOpen },
  { label: "Characters", icon: Users },
  { label: "Script", icon: FileText },
  { label: "Images", icon: Image },
  { label: "Storyboard", icon: Clapperboard },
  { label: "Exports", icon: Upload },
];

export function NavigationRail({
  activeSection,
  onSelect,
}: {
  activeSection: string;
  onSelect: (section: string) => void;
}) {
  return (
    <nav
      aria-label="Primary workspace"
      className="grid grid-cols-4 gap-2 border-b border-white/10 bg-[#12110f] p-2 md:flex md:w-[76px] md:flex-col md:border-b-0 md:border-r md:px-2 md:py-4"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeSection === item.label;
        return (
          <button
            aria-current={isActive ? "page" : undefined}
            className={`group flex min-w-0 flex-col items-center justify-center gap-1 rounded-md px-2 py-2 text-[11px] font-semibold transition ${
              isActive
                ? "bg-[#f8f3e7] text-[#16120f]"
                : "text-white/48 hover:bg-white/7 hover:text-white/86"
            }`}
            key={item.label}
            onClick={() => onSelect(item.label)}
          >
            <Icon aria-hidden="true" className="h-4 w-4" />
            <span className="leading-none md:text-[10px]">{item.label}</span>
          </button>
        );
      })}
      <div className="hidden flex-1 md:block" />
      <div className="hidden rounded-md border border-white/10 bg-white/6 p-2 text-center text-[#f5bc4b] md:block">
        <Boxes aria-hidden="true" className="mx-auto h-4 w-4" />
        <p className="mt-1 text-[10px] font-semibold text-white/50">Assets</p>
      </div>
    </nav>
  );
}
