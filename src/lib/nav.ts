import { Home, Newspaper, CalendarDays, Rocket, Globe, GraduationCap, Building2, FlaskConical, Info, Radar } from "lucide-react";

export const NAV = [
  { href: "/", label: "Overview", icon: Home },
  { href: "/radar", label: "Space Radar", icon: Radar },
  { href: "/news", label: "Space News", icon: Newspaper },
  { href: "/events", label: "Events", icon: CalendarDays },
  { href: "/launches", label: "Launches", icon: Rocket },
  { href: "/africa-radar", label: "Africa Space Radar", icon: Globe },
  { href: "/opportunities", label: "Opportunities", icon: GraduationCap },
  { href: "/organisations", label: "Organisations", icon: Building2 },
  { href: "/research", label: "Research", icon: FlaskConical },
  { href: "/about", label: "About ASRON", icon: Info },
] as const;
