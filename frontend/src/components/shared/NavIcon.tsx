import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  CalendarDays,
  CalendarX2,
  CheckSquare,
  ClipboardList,
  DoorOpen,
  FilePenLine,
  FolderOpen,
  GitBranch,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Presentation,
  User,
  UserCheck,
  Users,
  UsersRound,
  type LucideProps,
} from 'lucide-react';
import type { NavIconName } from '@/routes/routeConfig';

const ICON_MAP: Record<NavIconName, React.ComponentType<LucideProps>> = {
  dashboard: LayoutDashboard,
  group: Users,
  school: GraduationCap,
  co_present: Presentation,
  stairs: Layers,
  account_tree: GitBranch,
  meeting_room: DoorOpen,
  menu_book: BookOpen,
  how_to_reg: UserCheck,
  assignment_ind: ClipboardList,
  domain: Building2,
  calendar_month: CalendarDays,
  person: User,
  groups: UsersRound,
  edit_note: FilePenLine,
  fact_check: CheckSquare,
  grade: Award,
  calendar_today: Calendar,
  event_busy: CalendarX2,
  folder_shared: FolderOpen,
};

interface NavIconProps extends Omit<LucideProps, 'name'> {
  name: NavIconName;
}

export function NavIcon({
  name,
  size = 20,
  strokeWidth = 1.75,
  className = '',
  ...rest
}: NavIconProps) {
  const Icon = ICON_MAP[name];
  return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" {...rest} />;
}
