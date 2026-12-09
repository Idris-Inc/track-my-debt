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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          created_at: string
          created_by: string | null
          date: string
          debtor_id: string
          description: string
          id: string
          outcome: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          date?: string
          debtor_id: string
          description?: string
          id?: string
          outcome?: string | null
          type: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          date?: string
          debtor_id?: string
          description?: string
          id?: string
          outcome?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
        ]
      }
      church_admins: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      church_content: {
        Row: {
          data: NonNullable<Json>
          id: string
          kind: string
          position: number
          published: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          id?: string
          kind: string
          position?: number
          published?: boolean
          updated_at?: string
        }
        Update: {
          data?: NonNullable<Json>
          id?: string
          kind?: string
          position?: number
          published?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      church_staff: {
        Row: {
          active: boolean
          allowed_kinds: string[]
          created_at: string
          email: string
          full_name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          allowed_kinds?: string[]
          created_at?: string
          email: string
          full_name?: string
          user_id: string
        }
        Update: {
          active?: boolean
          allowed_kinds?: string[]
          created_at?: string
          email?: string
          full_name?: string
          user_id?: string
        }
        Relationships: []
      }
      debtors: {
        Row: {
          address: string | null
          assigned_to: string | null
          balance: number
          contact: string
          created_at: string
          currency: string
          customer_code: string | null
          employer: string | null
          id: string
          id_number: string | null
          last_contact: string | null
          name: string
          reason: string
          ref_number: string
          registered_date: string
          repayment_plan: Json | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          assigned_to?: string | null
          balance?: number
          contact?: string
          created_at?: string
          currency?: string
          customer_code?: string | null
          employer?: string | null
          id?: string
          id_number?: string | null
          last_contact?: string | null
          name: string
          reason?: string
          ref_number: string
          registered_date?: string
          repayment_plan?: Json | null
          status?: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          assigned_to?: string | null
          balance?: number
          contact?: string
          created_at?: string
          currency?: string
          customer_code?: string | null
          employer?: string | null
          id?: string
          id_number?: string | null
          last_contact?: string | null
          name?: string
          reason?: string
          ref_number?: string
          registered_date?: string
          repayment_plan?: Json | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      event_registrations: {
        Row: {
          church: string
          created_at: string
          email: string
          event_id: string
          full_name: string
          id: string
          notes: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          church?: string
          created_at?: string
          email: string
          event_id: string
          full_name: string
          id?: string
          notes?: string
          phone?: string
        }
        Update: {
          church?: string
          created_at?: string
          email?: string
          event_id?: string
          full_name?: string
          id?: string
          notes?: string
          phone?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "church_content"
            referencedColumns: ["id"]
          },
        ]
      }
      job_applications: {
        Row: {
          created_at: string
          cv_link: string
          email: string
          full_name: string
          id: string
          job_id: string
          message: string
          phone: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cv_link?: string
          email: string
          full_name: string
          id?: string
          job_id: string
          message?: string
          phone?: string
          status?: string
        }
        Update: {
          created_at?: string
          cv_link?: string
          email?: string
          full_name?: string
          id?: string
          job_id?: string
          message?: string
          phone?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "church_content"
            referencedColumns: ["id"]
          },
        ]
      }
      letters: {
        Row: {
          body: string
          channel: string | null
          created_at: string
          created_by: string | null
          debtor_id: string
          delivered_at: string | null
          id: string
          language: string
          sent_at: string | null
          status: string
          template: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          channel?: string | null
          created_at?: string
          created_by?: string | null
          debtor_id: string
          delivered_at?: string | null
          id?: string
          language?: string
          sent_at?: string | null
          status?: string
          template: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          channel?: string | null
          created_at?: string
          created_by?: string | null
          debtor_id?: string
          delivered_at?: string | null
          id?: string
          language?: string
          sent_at?: string | null
          status?: string
          template?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "letters_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
        ]
      }
      org_settings: {
        Row: {
          address: string
          company: string
          email: string
          id: number
          phone: string
          signatory: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          company?: string
          email?: string
          id?: number
          phone?: string
          signatory?: string
          updated_at?: string
        }
        Update: {
          address?: string
          company?: string
          email?: string
          id?: number
          phone?: string
          signatory?: string
          updated_at?: string
        }
        Relationships: []
      }
      page_views: {
        Row: {
          created_at: string
          device: string | null
          id: string
          path: string
          referrer: string | null
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device?: string | null
          id?: string
          path: string
          referrer?: string | null
          visitor_id: string
        }
        Update: {
          created_at?: string
          device?: string | null
          id?: string
          path?: string
          referrer?: string | null
          visitor_id?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          date: string
          debtor_id: string
          id: string
          method: string
          reference: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          date?: string
          debtor_id: string
          id?: string
          method: string
          reference?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          date?: string
          debtor_id?: string
          id?: string
          method?: string
          reference?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_debtor_id_fkey"
            columns: ["debtor_id"]
            isOneToOne: false
            referencedRelation: "debtors"
            referencedColumns: ["id"]
          },
        ]
      }
      prayer_requests: {
        Row: {
          approved: boolean
          created_at: string
          email: string | null
          id: string
          keep_private: boolean
          kind: string
          message: string
          name: string | null
          prayed_count: number
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          created_at?: string
          email?: string | null
          id?: string
          keep_private?: boolean
          kind?: string
          message: string
          name?: string | null
          prayed_count?: number
        }
        Update: {
          approved?: boolean
          created_at?: string
          email?: string | null
          id?: string
          keep_private?: boolean
          kind?: string
          message?: string
          name?: string | null
          prayed_count?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string
          full_name?: string
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_for_job: {
        Args: {
          _cv_link: string
          _email: string
          _full_name: string
          _job_id: string
          _message: string
          _phone: string
        }
        Returns: undefined
      }
      can_access_debtor: { Args: { _debtor: string }; Returns: boolean }
      can_edit_church_kind: { Args: { _kind: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_church_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_church_editor: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      pray_for: { Args: { _id: string }; Returns: number }
      prayer_wall: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          display_name: string
          id: string
          kind: string
          message: string
          prayed_count: number
        }[]
      }
      register_for_event: {
        Args: {
          _church?: string
          _email: string
          _event_id: string
          _full_name: string
          _notes?: string
          _phone?: string
        }
        Returns: undefined
      }
      set_church_staff: {
        Args: { _email: string; _kinds: string[] }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "supervisor" | "collector"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "supervisor", "collector"],
    },
  },
} as const
