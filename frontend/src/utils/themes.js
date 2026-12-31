export const BOX_COLOR_THEMES = {
  'royal-blue': {
    label: 'Royal Blue',
    hex: '#5278F5',
    badgeBg: 'bg-[#5278F5]/14',
    badgeText: 'text-[#5278F5]',
    barBg: 'bg-[#5278F5]',
    borderAccent: 'border-[#5278F5]/30',
  },
  'premium-teal': {
    label: 'Premium Teal',
    hex: '#35B8A0',
    badgeBg: 'bg-[#35B8A0]/14',
    badgeText: 'text-[#35B8A0]',
    barBg: 'bg-[#35B8A0]',
    borderAccent: 'border-[#35B8A0]/30',
  },
  'elegant-violet': {
    label: 'Elegant Violet',
    hex: '#9270E8',
    badgeBg: 'bg-[#9270E8]/14',
    badgeText: 'text-[#9270E8]',
    barBg: 'bg-[#9270E8]',
    borderAccent: 'border-[#9270E8]/30',
  },
  'warm-gold': {
    label: 'Warm Gold',
    hex: '#E7B65C',
    badgeBg: 'bg-[#E7B65C]/14',
    badgeText: 'text-[#E7B65C]',
    barBg: 'bg-[#E7B65C]',
    borderAccent: 'border-[#E7B65C]/30',
  },
  'ice-cyan': {
    label: 'Ice Cyan',
    hex: '#64C9E8',
    badgeBg: 'bg-[#64C9E8]/14',
    badgeText: 'text-[#64C9E8]',
    barBg: 'bg-[#64C9E8]',
    borderAccent: 'border-[#64C9E8]/30',
  },
  'soft-coral': {
    label: 'Soft Coral',
    hex: '#F07878',
    badgeBg: 'bg-[#F07878]/14',
    badgeText: 'text-[#F07878]',
    barBg: 'bg-[#F07878]',
    borderAccent: 'border-[#F07878]/30',
  },
};

// Backwards-compatible mapping for existing boxes saved with previous theme keys
const LEGACY_MAP = {
  'purple-pink': 'elegant-violet',
  'cyan-blue': 'royal-blue',
  'orange-coral': 'soft-coral',
  'aqua-teal': 'premium-teal',
  'magenta-indigo': 'elegant-violet',
  'sunset-gold': 'warm-gold',
  'lavender-blue': 'ice-cyan',
};

export const FINTECH_CHART_PALETTE = [
  '#5278F5', // Royal Blue
  '#35B8A0', // Premium Teal
  '#9270E8', // Elegant Violet
  '#E7B65C', // Warm Gold
  '#64C9E8', // Ice Cyan
  '#F07878', // Soft Coral
];

export function getTheme(key) {
  const mapped = LEGACY_MAP[key] || key;
  return BOX_COLOR_THEMES[mapped] || BOX_COLOR_THEMES['royal-blue'];
}
