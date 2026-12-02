export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          plan: string;
          plan_expires_at: string | null;
          is_admin: boolean;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          subscription_status: string | null;
          current_period_end: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          plan: string;
          plan_expires_at?: string | null;
          is_admin?: boolean;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          subscription_status?: string | null;
          current_period_end?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          plan?: string;
          plan_expires_at?: string | null;
          is_admin?: boolean;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          subscription_status?: string | null;
          current_period_end?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      subscription_plans: {
        Row: {
          plan: string;
          display_name: string;
          daily_ai_limit: number;
          daily_tag_limit: number;
        };
        Insert: {
          plan: string;
          display_name: string;
          daily_ai_limit: number;
          daily_tag_limit: number;
        };
        Update: {
          plan?: string;
          display_name?: string;
          daily_ai_limit?: number;
          daily_tag_limit?: number;
        };
      };
      ai_usage: {
        Row: {
          user_id: string;
          usage_date: string;
          used: number;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          usage_date: string;
          used: number;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          usage_date?: string;
          used?: number;
          updated_at?: string;
        };
      };
      ai_tag_usage: {
        Row: {
          user_id: string;
          usage_date: string;
          used: number;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          usage_date: string;
          used: number;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          usage_date?: string;
          used?: number;
          updated_at?: string;
        };
      };
      clothing_items: {
        Row: {
          id: string;
          user_id: string;
          image_path: string;
          category: string | null;
          color: string | null;
          fabric: string | null;
          season: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          image_path: string;
          category?: string | null;
          color?: string | null;
          fabric?: string | null;
          season?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          image_path?: string;
          category?: string | null;
          color?: string | null;
          fabric?: string | null;
          season?: string | null;
          created_at?: string;
        };
      };
      pro_codes: {
        Row: {
          code: string;
          plan: string;
          duration_days: number;
          max_redemptions: number;
          redeemed_count: number;
          expires_at: string | null;
          created_at: string;
        };
        Insert: {
          code: string;
          plan: string;
          duration_days: number;
          max_redemptions: number;
          redeemed_count?: number;
          expires_at?: string | null;
          created_at?: string;
        };
        Update: {
          code?: string;
          plan?: string;
          duration_days?: number;
          max_redemptions?: number;
          redeemed_count?: number;
          expires_at?: string | null;
          created_at?: string;
        };
      };
      pro_redemptions: {
        Row: {
          code: string;
          user_id: string;
          redeemed_at: string;
        };
        Insert: {
          code: string;
          user_id: string;
          redeemed_at?: string;
        };
        Update: {
          code?: string;
          user_id?: string;
          redeemed_at?: string;
        };
      };
      stripe_events: {
        Row: {
          id: string;
          type: string;
          processed_at: string;
        };
        Insert: {
          id: string;
          type: string;
          processed_at?: string;
        };
        Update: {
          id?: string;
          type?: string;
          processed_at?: string;
        };
      };
      app_settings: {
        Row: {
          key: string;
          value: string;
          updated_at: string;
        };
        Insert: {
          key: string;
          value: string;
          updated_at?: string;
        };
        Update: {
          key?: string;
          value?: string;
          updated_at?: string;
        };
      };
      admin_audit_log: {
        Row: {
          id: string;
          admin_id: string;
          action: string;
          target_user_id: string | null;
          details: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          admin_id: string;
          action: string;
          target_user_id?: string | null;
          details?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          admin_id?: string;
          action?: string;
          target_user_id?: string | null;
          details?: Json;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
