import type { LeaderboardUser } from './dbService';

export type LeaderboardPeriod = 'semanal' | 'geral';

export const DEFAULT_LEADERBOARD_PERIOD: LeaderboardPeriod = 'geral';

export interface RankingInputUser {
  email?: string;
  name?: string;
  avatarColor?: string;
  avatarAccessory?: string;
  avatarBackground?: string;
  isAdmin?: boolean;
  role?: string;
}

export interface LeaderboardComputationResult {
  competitors: LeaderboardUser[];
  userRank: number;
  effectiveCurrentUserXP: number;
  topPodium: LeaderboardUser[];
  remainingParticipants: LeaderboardUser[];
  startRankOffset: number;
}

export function computeEffectiveUserXP(
  xp: number,
  weeklyXP: number,
  period: LeaderboardPeriod
): number {
  const safeXP = Math.max(0, xp || 0);
  const safeWeekly = Math.max(0, weeklyXP || 0);
  if (period === 'semanal') {
    return safeWeekly > 0 ? safeWeekly : safeXP;
  }
  return safeXP;
}

function isMatchingUserEntry(entry: LeaderboardUser, email?: string): boolean {
  if (entry.isCurrentUser) return true;
  if (!email) return false;
  const cleanEmail = email.trim().toLowerCase();
  const sanitized = cleanEmail.replace(/[@.]/g, '_');
  const entryId = (entry.id || '').toLowerCase();
  return entryId === cleanEmail || entryId === sanitized || entryId.includes(sanitized);
}

/**
 * Constrói a lista ranqueada do Leaderboard com consistência entre XP exibido e posição:
 * - Usa o maior XP entre estado local e registro remoto do usuário para nunca zerar após login.
 * - Participantes com 0 XP não recebem colocação artificial (ficam "Sem classificação" até pontuar).
 */
export function buildLeaderboardRanking(params: {
  cloudUsers: LeaderboardUser[];
  user: RankingInputUser | null;
  xp: number;
  weeklyXP: number;
  period: LeaderboardPeriod;
  isAdminUser: boolean;
}): LeaderboardComputationResult {
  const { cloudUsers, user, xp, weeklyXP, period, isAdminUser } = params;
  const userEmail = user?.email?.trim().toLowerCase();

  const mappedCloud = (cloudUsers || []).map((u) => ({
    ...u,
    xp: Math.max(0, period === 'semanal' ? (u.weeklyXP ?? u.xp) : u.xp),
  }));

  const existingIndex =
    user && !isAdminUser
      ? mappedCloud.findIndex((u) => isMatchingUserEntry(u, userEmail))
      : -1;
  const existingCloudEntry = existingIndex >= 0 ? mappedCloud[existingIndex] : null;

  const localEffectiveXP = computeEffectiveUserXP(xp, weeklyXP, period);
  const effectiveCurrentUserXP =
    user && !isAdminUser
      ? Math.max(localEffectiveXP, existingCloudEntry?.xp || 0)
      : 0;

  // Filtra apenas competidores que já pontuaram (xp > 0) para evitar posições falsas com 0 XP
  const competitors = mappedCloud.filter((u, idx) => idx !== existingIndex && u.xp > 0);

  if (user && !isAdminUser && effectiveCurrentUserXP > 0) {
    const existingWeekly = existingCloudEntry?.weeklyXP ?? existingCloudEntry?.xp ?? 0;
    const resolvedWeeklyXP =
      weeklyXP > 0 ? Math.max(weeklyXP, existingWeekly) : Math.max(xp || 0, existingWeekly);

    const currentUserEntry: LeaderboardUser = {
      ...(existingCloudEntry || {}),
      id: existingCloudEntry?.id || 'current-user',
      name: user.name ? `${user.name} (Você)` : existingCloudEntry?.name || 'Você',
      xp: effectiveCurrentUserXP,
      weeklyXP: resolvedWeeklyXP,
      avatarColor: (user.avatarColor as LeaderboardUser['avatarColor']) || 'green',
      avatarAccessory: (user.avatarAccessory as LeaderboardUser['avatarAccessory']) || 'none',
      avatarBgColor: user.avatarBackground || '#e9f8ef',
      isCurrentUser: true,
    };

    competitors.push(currentUserEntry);
  }

  competitors.sort((a, b) => {
    if (b.xp !== a.xp) return b.xp - a.xp;
    return a.name.localeCompare(b.name, 'pt-BR');
  });

  const userRankIndex =
    user && !isAdminUser && effectiveCurrentUserXP > 0
      ? competitors.findIndex((u) => u.isCurrentUser)
      : -1;
  const userRank = userRankIndex >= 0 ? userRankIndex + 1 : 0;

  const topPodium = competitors.slice(0, 3);
  const remainingParticipants = competitors.length >= 3 ? competitors.slice(3) : competitors;
  const startRankOffset = competitors.length >= 3 ? 4 : 1;

  return {
    competitors,
    userRank,
    effectiveCurrentUserXP,
    topPodium,
    remainingParticipants,
    startRankOffset,
  };
}
