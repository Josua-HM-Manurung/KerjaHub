import type { ComponentType } from "react";
import type { JobCategoryValue } from "@/lib/constants";
import {
  CalculatorIcon,
  ChartIcon,
  CodeIcon,
  LayersIcon,
  MegaphoneIcon,
  PaletteIcon,
  TargetIcon,
  TrendingUpIcon,
  TruckIcon,
  UsersIcon,
  type IconProps,
} from "@/components/icons";

export const CATEGORY_ICONS: Record<JobCategoryValue, ComponentType<IconProps>> = {
  ENGINEERING: CodeIcon,
  DATA: ChartIcon,
  DESIGN: PaletteIcon,
  PRODUCT: TargetIcon,
  MARKETING: MegaphoneIcon,
  SALES: TrendingUpIcon,
  FINANCE: CalculatorIcon,
  OPERATIONS: TruckIcon,
  PEOPLE: UsersIcon,
  OTHER: LayersIcon,
};

export function CategoryIcon({ category, size = 20 }: { category: JobCategoryValue; size?: number }) {
  const Icon = CATEGORY_ICONS[category];
  return <Icon size={size} />;
}
