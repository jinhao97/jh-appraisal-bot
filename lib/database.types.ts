// Hand-authored to match supabase/migrations/0001_initial_schema.sql.
// Regenerate with `supabase gen types typescript --local > lib/database.types.ts`
// once you've run the migrations against a local or remote project.

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type Database = {
  public: {
    Tables: {
      evidence: {
        Row: {
          id: string;
          user_id: string;
          created_at: string;
          artifact_type: 'email' | 'doc' | 'pdf' | 'image' | 'description' | 'screenshot' | 'other';
          description: string;
          dimensions: Json;
          level: 'L1' | 'L2' | 'Both';
          strength: 'Weak' | 'Moderate' | 'Strong';
          justification: string;
          promotion_signal: 'Yes' | 'Partial' | 'No';
          promotion_reason: string;
          storage_object_path: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string;
          artifact_type: Database['public']['Tables']['evidence']['Row']['artifact_type'];
          description: string;
          dimensions: Json;
          level: Database['public']['Tables']['evidence']['Row']['level'];
          strength: Database['public']['Tables']['evidence']['Row']['strength'];
          justification: string;
          promotion_signal: Database['public']['Tables']['evidence']['Row']['promotion_signal'];
          promotion_reason: string;
          storage_object_path?: string | null;
        };
        Update: Partial<Database['public']['Tables']['evidence']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'evidence_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_coverage_stats: {
        Args: { p_user_id: string };
        Returns: {
          dimension: string;
          total_count: number;
          strong_count: number;
          moderate_count: number;
          weak_count: number;
        }[];
      };
    };
    Enums: {
      level_enum: 'L1' | 'L2' | 'Both';
      strength_enum: 'Weak' | 'Moderate' | 'Strong';
      promotion_signal_enum: 'Yes' | 'Partial' | 'No';
      artifact_type_enum:
        | 'email'
        | 'doc'
        | 'pdf'
        | 'image'
        | 'description'
        | 'screenshot'
        | 'other';
    };
    CompositeTypes: Record<string, never>;
  };
};
