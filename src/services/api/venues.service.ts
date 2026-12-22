import { http } from '@/services/http/client';

export interface Court {
  id: string;
  number: number;
  name: string | null;
}

export interface NearbyVenue {
  id: string;
  name: string;
  distance_km: number;
  court_count: number;
  image_url: string | null;
}

export interface VenueDetail {
  id: string;
  name: string;
  image_url: string | null;
  courts: Court[];
}

export const venuesService = {
  async nearby(latitude: number, longitude: number): Promise<NearbyVenue[]> {
    const { data } = await http.get<NearbyVenue[]>('/venues/nearby', {
      params: { lat: latitude, lng: longitude },
    });
    return data;
  },

  async get(id: string): Promise<VenueDetail> {
    const { data } = await http.get<VenueDetail>(`/venues/${encodeURIComponent(id)}`);
    return data;
  },
};
