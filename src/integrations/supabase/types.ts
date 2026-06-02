export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      adoptions: {
        Row: {
          adopted_at: string
          adopter_id: string
          id: string
          tree_id: string
        }
        Insert: {
          adopted_at?: string
          adopter_id: string
          id?: string
          tree_id: string
        }
        Update: {
          adopted_at?: string
          adopter_id?: string
          id?: string
          tree_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "adoptions_adopter_id_fkey"
            columns: ["adopter_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "adoptions_tree_id_fkey"
            columns: ["tree_id"]
            isOneToOne: false
            referencedRelation: "trees"
            referencedColumns: ["tree_id"]
          },
        ]
      }
      issues: {
        Row: {
          created_at: string
          description: string
          id: string
          reporter_id: string | null
          status: string
          tree_id: string
        }
        Insert: {
          created_at?: string
          description: string
          id?: string
          reporter_id?: string | null
          status?: string
          tree_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          reporter_id?: string | null
          status?: string
          tree_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "issues_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "issues_tree_id_fkey"
            columns: ["tree_id"]
            isOneToOne: false
            referencedRelation: "trees"
            referencedColumns: ["tree_id"]
          },
        ]
      }
      locations: {
        Row: {
          address: string
          area_name: string
          created_at: string
          latitude: number | null
          location_id: string
          longitude: number | null
        }
        Insert: {
          address: string
          area_name: string
          created_at?: string
          latitude?: number | null
          location_id?: string
          longitude?: number | null
        }
        Update: {
          address?: string
          area_name?: string
          created_at?: string
          latitude?: number | null
          location_id?: string
          longitude?: number | null
        }
        Relationships: []
      }
      maintenance_records: {
        Row: {
          created_at: string
          diameter_cm: number | null
          health_status: string
          height_cm: number | null
          id: string
          inspection_date: string
          inspector_id: string
          notes: string | null
          tree_id: string
        }
        Insert: {
          created_at?: string
          diameter_cm?: number | null
          health_status?: string
          height_cm?: number | null
          id?: string
          inspection_date?: string
          inspector_id: string
          notes?: string | null
          tree_id: string
        }
        Update: {
          created_at?: string
          diameter_cm?: number | null
          health_status?: string
          height_cm?: number | null
          id?: string
          inspection_date?: string
          inspector_id?: string
          notes?: string | null
          tree_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_records_inspector_id_fkey"
            columns: ["inspector_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "maintenance_records_tree_id_fkey"
            columns: ["tree_id"]
            isOneToOne: false
            referencedRelation: "trees"
            referencedColumns: ["tree_id"]
          },
        ]
      }
      tree_photos: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          photo_url: string
          tree_id: string
          uploader_id: string | null
        }
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          photo_url: string
          tree_id: string
          uploader_id?: string | null
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          photo_url?: string
          tree_id?: string
          uploader_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tree_photos_tree_id_fkey"
            columns: ["tree_id"]
            isOneToOne: false
            referencedRelation: "trees"
            referencedColumns: ["tree_id"]
          },
          {
            foreignKeyName: "tree_photos_uploader_id_fkey"
            columns: ["uploader_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      trees: {
        Row: {
          created_at: string
          location_id: string
          planting_date: string
          species: string
          status: string
          tree_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          location_id: string
          planting_date?: string
          species: string
          status?: string
          tree_id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          location_id?: string
          planting_date?: string
          species?: string
          status?: string
          tree_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trees_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "trees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string
          email: string
          name: string
          phone_number: string | null
          role: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          name: string
          phone_number?: string | null
          role?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          email?: string
          name?: string
          phone_number?: string | null
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
