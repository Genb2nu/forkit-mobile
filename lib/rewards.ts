// ============================================================
// ForkIt — Creator Rewards System (shared with web app)
// ============================================================
import type { RewardTier } from '@/types';

export function calculateTier(totalVotes: number): RewardTier {
  if (totalVotes >= 25000) return 'legend';
  if (totalVotes >= 5000) return 'star_creator';
  if (totalVotes >= 500) return 'hot_chef';
  return 'starter';
}

export const TIER_CONFIG: Record<
  RewardTier,
  { label: string; emoji: string; minVotes: number; color: string }
> = {
  starter: {
    label: 'Starter',
    emoji: '🌱',
    minVotes: 0,
    color: '#6b6454',
  },
  hot_chef: {
    label: 'Hot Chef',
    emoji: '🔥',
    minVotes: 500,
    color: '#f97316',
  },
  star_creator: {
    label: 'Star Creator',
    emoji: '⭐',
    minVotes: 5000,
    color: '#f97316',
  },
  legend: {
    label: 'Legend',
    emoji: '🏆',
    minVotes: 25000,
    color: '#ef4444',
  },
};
