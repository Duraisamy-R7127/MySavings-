import React from 'react';
import {
  Bike,
  Briefcase,
  Car,
  Coins,
  Gem,
  Gift,
  GraduationCap,
  Heart,
  Home,
  Landmark,
  Laptop,
  PiggyBank,
  Plane,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
} from 'lucide-react';

export const BOX_ICONS = {
  PiggyBank,
  Laptop,
  Smartphone,
  ShieldCheck,
  Bike,
  Car,
  Plane,
  Home,
  Landmark,
  GraduationCap,
  Gift,
  Gem,
  Wallet,
  Coins,
  Heart,
  Briefcase,
  Sparkles,
};

export const BOX_ICON_NAMES = Object.keys(BOX_ICONS);

export default function BoxIcon({ name = 'PiggyBank', className = 'w-6 h-6' }) {
  const Icon = BOX_ICONS[name] || PiggyBank;
  return <Icon className={className} />;
}
