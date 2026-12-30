/**
 * Supabase Database contract covering Phase 2 geographical hierarchy,
 * buildings/projects, data sources, and market observations.
 */
export interface Database {
  public: {
    Tables: {
      geo_nodes: {
        Row: {
          id: string;
          parent_id: string | null;
          slug: string;
          name: string;
          level: string;
          ward_code: string | null;
          centroid_lat: number | null;
          centroid_lng: number | null;
          is_boundary_verified: boolean;
          overview: string;
          source_attribution: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          parent_id?: string | null;
          slug: string;
          name: string;
          level: string;
          ward_code?: string | null;
          centroid_lat?: number | null;
          centroid_lng?: number | null;
          is_boundary_verified?: boolean;
          overview?: string;
          source_attribution: string;
        };
        Update: {
          name?: string;
          overview?: string;
          centroid_lat?: number | null;
          centroid_lng?: number | null;
        };
      };
      market_observations: {
        Row: {
          id: string;
          geo_node_id: string;
          project_id: string | null;
          source_id: string;
          observation_date: string;
          collection_date: string;
          location_level: string;
          property_category: string;
          price_type: string;
          area_basis: string;
          price_per_sqft_inr: number | null;
          monthly_rent_per_sqft_inr: number | null;
          sample_count: number;
          verification_status: string;
          confidence_level: string;
          is_synthetic_demo: boolean;
          created_at: string;
        };
        Insert: {
          geo_node_id: string;
          source_id: string;
          observation_date: string;
          location_level: string;
          property_category: string;
          price_type: string;
          area_basis: string;
          price_per_sqft_inr?: number | null;
          monthly_rent_per_sqft_inr?: number | null;
          sample_count?: number;
          verification_status?: string;
          confidence_level?: string;
          is_synthetic_demo?: boolean;
        };
        Update: {
          verification_status?: string;
          confidence_level?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
