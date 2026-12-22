import { http } from '@/services/http/client';

export interface CourtParticipation {
  id: string;
  session_id: string;
  court_id: string;
  joined_at: string;
  left_at: string | null;
  session_status: 'open' | 'closed';
}

export const courtSessionsService = {
  async listActive(): Promise<CourtParticipation[]> {
    const { data } = await http.get<CourtParticipation[]>('/court-sessions/participations/me');
    return data;
  },

  async join(courtId: string): Promise<CourtParticipation> {
    const { data } = await http.post<CourtParticipation>('/court-sessions/join', { court_id: courtId });
    return data;
  },

  async leave(participationId: string): Promise<CourtParticipation> {
    const { data } = await http.post<CourtParticipation>(
      `/court-sessions/participations/${encodeURIComponent(participationId)}/leave`,
    );
    return data;
  },
};
