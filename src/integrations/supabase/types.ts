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
      chat_messages: {
        Row: {
          created_at: string
          focus: string | null
          hat: string | null
          id: string
          is_simulator: boolean | null
          sender: string
          text: string
          user_id: string
        }
        Insert: {
          created_at?: string
          focus?: string | null
          hat?: string | null
          id?: string
          is_simulator?: boolean | null
          sender: string
          text: string
          user_id: string
        }
        Update: {
          created_at?: string
          focus?: string | null
          hat?: string | null
          id?: string
          is_simulator?: boolean | null
          sender?: string
          text?: string
          user_id?: string
        }
        Relationships: []
      }
      demo_modes: {
        Row: {
          created_at: string
          enabled_features: string[]
          expires_at: string | null
          id: string
          is_active: boolean
          name: string
          package_type: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          enabled_features?: string[]
          expires_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          package_type?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          enabled_features?: string[]
          expires_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          package_type?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      insight_reports: {
        Row: {
          content: string
          created_at: string
          events_count: number
          id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          events_count?: number
          id?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          events_count?: number
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      journal_events: {
        Row: {
          created_at: string
          description: string
          event_type: string
          full_plan: string | null
          id: string
          is_interim: boolean | null
          is_simulation: boolean | null
          key_insights: string | null
          simulation_module: string | null
          snapshot: Json | null
          solution_type: string | null
          summary: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description: string
          event_type: string
          full_plan?: string | null
          id?: string
          is_interim?: boolean | null
          is_simulation?: boolean | null
          key_insights?: string | null
          simulation_module?: string | null
          snapshot?: Json | null
          solution_type?: string | null
          summary?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          event_type?: string
          full_plan?: string | null
          id?: string
          is_interim?: boolean | null
          is_simulation?: boolean | null
          key_insights?: string | null
          simulation_module?: string | null
          snapshot?: Json | null
          solution_type?: string | null
          summary?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      priorities: {
        Row: {
          completed: boolean | null
          created_at: string
          due_date: string | null
          id: string
          text: string
          user_id: string
        }
        Insert: {
          completed?: boolean | null
          created_at?: string
          due_date?: string | null
          id?: string
          text: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          created_at?: string
          due_date?: string | null
          id?: string
          text?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      station_outputs: {
        Row: {
          content: Json
          created_at: string
          id: string
          notes: string | null
          output_id: string
          station_id: number
          status: string
          tool_id: number
          updated_at: string
          user_id: string
        }
        Insert: {
          content?: Json
          created_at?: string
          id?: string
          notes?: string | null
          output_id: string
          station_id: number
          status?: string
          tool_id: number
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: Json
          created_at?: string
          id?: string
          notes?: string | null
          output_id?: string
          station_id?: number
          status?: string
          tool_id?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_packages: {
        Row: {
          created_at: string
          email: string
          id: string
          module: string
          notes: string | null
          package_type: string
          tier: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          module?: string
          notes?: string | null
          package_type?: string
          tier?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          module?: string
          notes?: string | null
          package_type?: string
          tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          chat_context_tags: string[] | null
          created_at: string
          current_station_name: string | null
          current_station_num: number | null
          gemini_history: Json | null
          id: string
          last_nudge_dismissed: string | null
          last_nudge_dismissed_at: string | null
          nudge_mute_mode: string | null
          nudge_muted_at: string | null
          selected_model: string | null
          stress_level: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          chat_context_tags?: string[] | null
          created_at?: string
          current_station_name?: string | null
          current_station_num?: number | null
          gemini_history?: Json | null
          id?: string
          last_nudge_dismissed?: string | null
          last_nudge_dismissed_at?: string | null
          nudge_mute_mode?: string | null
          nudge_muted_at?: string | null
          selected_model?: string | null
          stress_level?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          chat_context_tags?: string[] | null
          created_at?: string
          current_station_name?: string | null
          current_station_num?: number | null
          gemini_history?: Json | null
          id?: string
          last_nudge_dismissed?: string | null
          last_nudge_dismissed_at?: string | null
          nudge_mute_mode?: string | null
          nudge_muted_at?: string | null
          selected_model?: string | null
          stress_level?: number | null
          updated_at?: string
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
