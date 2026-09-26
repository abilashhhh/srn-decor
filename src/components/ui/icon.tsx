import {
  Baby,
  Briefcase,
  Cake,
  Clock,
  Flower2,
  Gem,
  Hammer,
  Heart,
  Lamp,
  Layers,
  Lightbulb,
  Map,
  MessageCircle,
  Palette,
  Receipt,
  Sparkles,
  type LucideProps,
} from "lucide-react";

const icons = {
  baby: Baby,
  briefcase: Briefcase,
  cake: Cake,
  clock: Clock,
  flower: Flower2,
  gem: Gem,
  hammer: Hammer,
  heart: Heart,
  lamp: Lamp,
  layers: Layers,
  lightbulb: Lightbulb,
  map: Map,
  message: MessageCircle,
  palette: Palette,
  receipt: Receipt,
  sparkles: Sparkles,
};

export type IconName = keyof typeof icons;

/** Renders an icon by name, so data files can stay serialisable. */
export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const Component = icons[name];
  return <Component aria-hidden {...props} />;
}
