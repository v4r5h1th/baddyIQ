import { currentUser } from '@/data/mock/current-user';
import { http } from '@/services/http/client';
import type { DominantHand, PrimaryGoal, SkillLevel, User } from '@/types';

interface UserProfileDto {
  id: string;
  email: string;
  name: string | null;
  age: number | null;
  country_code: string | null;
  profile_image_url: string | null;
  playing_hand: DominantHand | null;
  skill_level: 'beginner' | 'intermediate' | 'advanced' | 'competitive' | 'professional' | null;
  playing_goals: string | null;
  onboarding_completed: boolean;
  created_at: string;
}

export interface ProfilePatch {
  name?: string;
  age?: number;
  avatarUrl?: string;
  dominantHand?: DominantHand;
  skillLevel?: SkillLevel;
  goal?: PrimaryGoal;
  onboardingCompleted?: boolean;
}

// The app's "pro" level is "professional" on the backend; "competitive" has no app equivalent yet.
const skillFromApi = (level: UserProfileDto['skill_level']): SkillLevel | undefined =>
  level === 'professional' ? 'pro' : level === 'competitive' ? 'advanced' : (level ?? undefined);

// Stats, rankings and radar don't exist on the backend yet, so they stay mock values.
export function toUser(dto: UserProfileDto): User {
  return {
    ...currentUser,
    id: dto.id,
    email: dto.email,
    name: dto.name ?? currentUser.name,
    age: dto.age ?? currentUser.age,
    avatarUrl: dto.profile_image_url ?? currentUser.avatarUrl,
    dominantHand: dto.playing_hand ?? currentUser.dominantHand,
    skillLevel: skillFromApi(dto.skill_level) ?? currentUser.skillLevel,
    goal: (dto.playing_goals as PrimaryGoal | null) ?? currentUser.goal,
    createdAt: dto.created_at,
  };
}

export const usersService = {
  async getMe(): Promise<{ user: User; onboardingCompleted: boolean }> {
    const { data } = await http.get<UserProfileDto>('/users/me');
    return { user: toUser(data), onboardingCompleted: data.onboarding_completed };
  },
  async updateMe(patch: ProfilePatch): Promise<{ user: User; onboardingCompleted: boolean }> {
    const body = {
      name: patch.name,
      age: patch.age,
      profile_image_url: patch.avatarUrl?.startsWith('http') ? patch.avatarUrl : undefined,
      playing_hand: patch.dominantHand,
      skill_level: patch.skillLevel === 'pro' ? 'professional' : patch.skillLevel,
      playing_goals: patch.goal,
      onboarding_completed: patch.onboardingCompleted,
    };
    const { data } = await http.patch<UserProfileDto>('/users/me', body);
    return { user: toUser(data), onboardingCompleted: data.onboarding_completed };
  },
};
