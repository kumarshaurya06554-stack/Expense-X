import {
  Briefcase,
  Laptop,
  TrendingUp,
  Home,
  Utensils,
  Car,
  Zap,
  HeartPulse,
  Film,
  ShoppingBag,
  GraduationCap,
  Plane,
  Tag,
  Wallet,
  BookOpen,
  Dumbbell,
  Award,
  Users,
  Wrench,
  Megaphone,
  Building2,
  Settings,
} from 'lucide-react';

const ICON_MAP = {
  Briefcase,
  Laptop,
  TrendingUp,
  Home,
  Utensils,
  Car,
  Zap,
  HeartPulse,
  Film,
  ShoppingBag,
  GraduationCap,
  Plane,
  Tag,
  Wallet,
  BookOpen,
  Dumbbell,
  Award,
  Users,
  Wrench,
  Megaphone,
  Building2,
  Settings,
};

export const CATEGORY_ICON_OPTIONS = Object.keys(ICON_MAP).filter((k) => k !== 'Tag');

export default function CategoryIcon({ name, size = 18, color }) {
  const Icon = ICON_MAP[name] || Tag;
  return <Icon size={size} style={color ? { color } : undefined} />;
}
