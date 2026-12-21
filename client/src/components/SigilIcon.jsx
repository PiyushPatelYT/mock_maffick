import { Crown, Flame, Shield, Swords, ScrollText, Feather } from 'lucide-react';

const ICONS = {
  crown: Crown,
  flame: Flame,
  shield: Shield,
  swords: Swords,
  scroll: ScrollText,
  feather: Feather,
};

export default function SigilIcon({ name = 'crown', size = 26, color = '#EBD078' }) {
  const Icon = ICONS[name] || Crown;
  return <Icon size={size} color={color} strokeWidth={1.75} />;
}
