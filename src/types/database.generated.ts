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
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      access_audit_log: {
        Row: {
          access_id: string | null
          action: string
          created_at: string
          event_id: string
          id: string
          metadata: Json | null
          user_id: string | null
        }
        Insert: {
          access_id?: string | null
          action: string
          created_at?: string
          event_id: string
          id?: string
          metadata?: Json | null
          user_id?: string | null
        }
        Update: {
          access_id?: string | null
          action?: string
          created_at?: string
          event_id?: string
          id?: string
          metadata?: Json | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "access_audit_log_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_audit_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      access_types: {
        Row: {
          code: string
          created_at: string
          description: string | null
          event_id: string
          id: string
          label: string
          max_guests: number | null
        }
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          event_id: string
          id?: string
          label: string
          max_guests?: number | null
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          event_id?: string
          id?: string
          label?: string
          max_guests?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "access_types_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics_events: {
        Row: {
          created_at: string
          event_id: string | null
          id: string
          name: string
          properties: Json | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          event_id?: string | null
          id?: string
          name: string
          properties?: Json | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_id?: string | null
          id?: string
          name?: string
          properties?: Json | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analytics_events_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analytics_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      auth_sessions: {
        Row: {
          channel: Database["public"]["Enums"]["otp_channel"]
          created_at: string
          device_id: string | null
          id: string
          is_new_user: boolean
          metadata: Json
          user_id: string | null
        }
        Insert: {
          channel: Database["public"]["Enums"]["otp_channel"]
          created_at?: string
          device_id?: string | null
          id?: string
          is_new_user?: boolean
          metadata?: Json
          user_id?: string | null
        }
        Update: {
          channel?: Database["public"]["Enums"]["otp_channel"]
          created_at?: string
          device_id?: string | null
          id?: string
          is_new_user?: boolean
          metadata?: Json
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auth_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      badge_designs: {
        Row: {
          badge_role: Database["public"]["Enums"]["badge_role_design"]
          created_at: string
          design_spec: Json
          event_id: string
          id: string
          variant_id: string
        }
        Insert: {
          badge_role: Database["public"]["Enums"]["badge_role_design"]
          created_at?: string
          design_spec?: Json
          event_id: string
          id?: string
          variant_id: string
        }
        Update: {
          badge_role?: Database["public"]["Enums"]["badge_role_design"]
          created_at?: string
          design_spec?: Json
          event_id?: string
          id?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "badge_designs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_designs_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "creative_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      checkout_attempts: {
        Row: {
          attempt_created: boolean
          created_at: string
          device_id: string | null
          event_id: string | null
          id: string
          phone_norm: string | null
        }
        Insert: {
          attempt_created?: boolean
          created_at?: string
          device_id?: string | null
          event_id?: string | null
          id?: string
          phone_norm?: string | null
        }
        Update: {
          attempt_created?: boolean
          created_at?: string
          device_id?: string | null
          event_id?: string | null
          id?: string
          phone_norm?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "checkout_attempts_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      claim_lookup_attempts: {
        Row: {
          challenge_created: boolean
          created_at: string
          device_id: string | null
          event_id: string | null
          id: string
          phone_norm: string
        }
        Insert: {
          challenge_created?: boolean
          created_at?: string
          device_id?: string | null
          event_id?: string | null
          id?: string
          phone_norm: string
        }
        Update: {
          challenge_created?: boolean
          created_at?: string
          device_id?: string | null
          event_id?: string | null
          id?: string
          phone_norm?: string
        }
        Relationships: [
          {
            foreignKeyName: "claim_lookup_attempts_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      commission_versions: {
        Row: {
          created_at: string
          effective_from: string
          effective_to: string | null
          grid: Json
          id: string
          is_active: boolean
          universe: Database["public"]["Enums"]["partner_universe"]
          version_code: string
        }
        Insert: {
          created_at?: string
          effective_from?: string
          effective_to?: string | null
          grid: Json
          id?: string
          is_active?: boolean
          universe: Database["public"]["Enums"]["partner_universe"]
          version_code: string
        }
        Update: {
          created_at?: string
          effective_from?: string
          effective_to?: string | null
          grid?: Json
          id?: string
          is_active?: boolean
          universe?: Database["public"]["Enums"]["partner_universe"]
          version_code?: string
        }
        Relationships: []
      }
      commissions: {
        Row: {
          amount_cents: number
          created_at: string
          id: string
          partner_id: string
          status: string
          transaction_id: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          id?: string
          partner_id: string
          status?: string
          transaction_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          id?: string
          partner_id?: string
          status?: string
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "commissions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_profiles"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "commissions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_wallets"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "commissions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commissions_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      creative_assets: {
        Row: {
          asset_kind: Database["public"]["Enums"]["creative_asset_kind"]
          created_at: string
          event_id: string
          format: string
          height_px: number | null
          id: string
          is_downloadable: boolean
          label: string
          spec: Json
          storage_path: string | null
          variant_id: string
          width_px: number | null
        }
        Insert: {
          asset_kind: Database["public"]["Enums"]["creative_asset_kind"]
          created_at?: string
          event_id: string
          format?: string
          height_px?: number | null
          id?: string
          is_downloadable?: boolean
          label: string
          spec?: Json
          storage_path?: string | null
          variant_id: string
          width_px?: number | null
        }
        Update: {
          asset_kind?: Database["public"]["Enums"]["creative_asset_kind"]
          created_at?: string
          event_id?: string
          format?: string
          height_px?: number | null
          id?: string
          is_downloadable?: boolean
          label?: string
          spec?: Json
          storage_path?: string | null
          variant_id?: string
          width_px?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "creative_assets_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creative_assets_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "creative_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      creative_downloads: {
        Row: {
          asset_id: string
          downloaded_at: string
          format: string
          id: string
          user_id: string | null
        }
        Insert: {
          asset_id: string
          downloaded_at?: string
          format?: string
          id?: string
          user_id?: string | null
        }
        Update: {
          asset_id?: string
          downloaded_at?: string
          format?: string
          id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "creative_downloads_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "creative_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      creative_templates: {
        Row: {
          category_label: string
          category_slug: string
          created_at: string
          id: string
          identity_base: Json
          is_active: boolean
          kit_asset_kinds: string[]
          signature_studio_version: number
          variant_presets: Json
        }
        Insert: {
          category_label: string
          category_slug: string
          created_at?: string
          id?: string
          identity_base?: Json
          is_active?: boolean
          kit_asset_kinds?: string[]
          signature_studio_version?: number
          variant_presets?: Json
        }
        Update: {
          category_label?: string
          category_slug?: string
          created_at?: string
          id?: string
          identity_base?: Json
          is_active?: boolean
          kit_asset_kinds?: string[]
          signature_studio_version?: number
          variant_presets?: Json
        }
        Relationships: []
      }
      creative_variants: {
        Row: {
          created_at: string
          event_id: string
          id: string
          identity: Json
          is_selected: boolean
          label: string
          name: string
          template_id: string | null
          variant_index: number
        }
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          identity?: Json
          is_selected?: boolean
          label: string
          name: string
          template_id?: string | null
          variant_index: number
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          identity?: Json
          is_selected?: boolean
          label?: string
          name?: string
          template_id?: string | null
          variant_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "creative_variants_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creative_variants_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "creative_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_packs: {
        Row: {
          created_at: string
          credits: number
          description: string | null
          id: string
          is_active: boolean
          label: string
          price_fcfa: number
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          credits: number
          description?: string | null
          id?: string
          is_active?: boolean
          label: string
          price_fcfa: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          credits?: number
          description?: string | null
          id?: string
          is_active?: boolean
          label?: string
          price_fcfa?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      credit_transactions: {
        Row: {
          balance_after: number
          created_at: string
          credits: number
          id: string
          metadata: Json
          reference_id: string | null
          reference_type: string | null
          tx_type: Database["public"]["Enums"]["credit_transaction_type"]
          user_id: string
        }
        Insert: {
          balance_after: number
          created_at?: string
          credits: number
          id?: string
          metadata?: Json
          reference_id?: string | null
          reference_type?: string | null
          tx_type: Database["public"]["Enums"]["credit_transaction_type"]
          user_id: string
        }
        Update: {
          balance_after?: number
          created_at?: string
          credits?: number
          id?: string
          metadata?: Json
          reference_id?: string | null
          reference_type?: string | null
          tx_type?: Database["public"]["Enums"]["credit_transaction_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_wallets: {
        Row: {
          balance: number
          created_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          balance?: number
          created_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_wallets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      device_sessions: {
        Row: {
          app_version: string | null
          created_at: string
          device_fingerprint: string | null
          device_id: string
          id: string
          last_seen_at: string
          platform: string | null
          user_id: string | null
        }
        Insert: {
          app_version?: string | null
          created_at?: string
          device_fingerprint?: string | null
          device_id: string
          id?: string
          last_seen_at?: string
          platform?: string | null
          user_id?: string | null
        }
        Update: {
          app_version?: string | null
          created_at?: string
          device_fingerprint?: string | null
          device_id?: string
          id?: string
          last_seen_at?: string
          platform?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "device_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      digital_passes: {
        Row: {
          access_type_label: string | null
          created_at: string
          event_id: string
          holder_name: string | null
          id: string
          pass_type: Database["public"]["Enums"]["digital_pass_type"]
          public_token: string
          qr_payload: string
          reference: string
          signature: string
          source_id: string
          source_kind: Database["public"]["Enums"]["pass_source_kind"]
          status: Database["public"]["Enums"]["digital_pass_status"]
          updated_at: string
        }
        Insert: {
          access_type_label?: string | null
          created_at?: string
          event_id: string
          holder_name?: string | null
          id?: string
          pass_type: Database["public"]["Enums"]["digital_pass_type"]
          public_token: string
          qr_payload: string
          reference: string
          signature: string
          source_id: string
          source_kind: Database["public"]["Enums"]["pass_source_kind"]
          status?: Database["public"]["Enums"]["digital_pass_status"]
          updated_at?: string
        }
        Update: {
          access_type_label?: string | null
          created_at?: string
          event_id?: string
          holder_name?: string | null
          id?: string
          pass_type?: Database["public"]["Enums"]["digital_pass_type"]
          public_token?: string
          qr_payload?: string
          reference?: string
          signature?: string
          source_id?: string
          source_kind?: Database["public"]["Enums"]["pass_source_kind"]
          status?: Database["public"]["Enums"]["digital_pass_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "digital_passes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      drafts: {
        Row: {
          entity_type: string
          id: string
          payload: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          entity_type: string
          id?: string
          payload?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          entity_type?: string
          id?: string
          payload?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "drafts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_activity_log: {
        Row: {
          action_key: string
          action_label: string
          actor_name: string
          actor_user_id: string | null
          created_at: string
          event_id: string
          id: string
          metadata: Json
        }
        Insert: {
          action_key: string
          action_label: string
          actor_name: string
          actor_user_id?: string | null
          created_at?: string
          event_id: string
          id?: string
          metadata?: Json
        }
        Update: {
          action_key?: string
          action_label?: string
          actor_name?: string
          actor_user_id?: string | null
          created_at?: string
          event_id?: string
          id?: string
          metadata?: Json
        }
        Relationships: [
          {
            foreignKeyName: "event_activity_log_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_collaborators: {
        Row: {
          created_at: string
          display_name: string
          email: string | null
          event_id: string
          id: string
          invite_token: string
          invited_at: string
          invited_by: string
          phone: string | null
          responded_at: string | null
          role_id: Database["public"]["Enums"]["collaborator_role_id"]
          status: Database["public"]["Enums"]["collaborator_status"]
          updated_at: string
          user_id: string | null
          whatsapp: string | null
        }
        Insert: {
          created_at?: string
          display_name: string
          email?: string | null
          event_id: string
          id?: string
          invite_token: string
          invited_at?: string
          invited_by: string
          phone?: string | null
          responded_at?: string | null
          role_id: Database["public"]["Enums"]["collaborator_role_id"]
          status?: Database["public"]["Enums"]["collaborator_status"]
          updated_at?: string
          user_id?: string | null
          whatsapp?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string
          email?: string | null
          event_id?: string
          id?: string
          invite_token?: string
          invited_at?: string
          invited_by?: string
          phone?: string | null
          responded_at?: string | null
          role_id?: Database["public"]["Enums"]["collaborator_role_id"]
          status?: Database["public"]["Enums"]["collaborator_status"]
          updated_at?: string
          user_id?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_collaborators_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_metrics: {
        Row: {
          cart_adds: number
          conversion_rate: number
          event_id: string
          invitations_cards_downloaded: number
          invitations_claimed: number
          invitations_created: number
          invitations_opened: number
          invitations_sent: number
          invitations_used: number
          invora_commission_fcfa: number
          organizer_revenue_fcfa: number
          page_views: number
          purchases_count: number
          revenue_cents: number
          scans_total: number
          tickets_sold: number
          updated_at: string
          views: number
        }
        Insert: {
          cart_adds?: number
          conversion_rate?: number
          event_id: string
          invitations_cards_downloaded?: number
          invitations_claimed?: number
          invitations_created?: number
          invitations_opened?: number
          invitations_sent?: number
          invitations_used?: number
          invora_commission_fcfa?: number
          organizer_revenue_fcfa?: number
          page_views?: number
          purchases_count?: number
          revenue_cents?: number
          scans_total?: number
          tickets_sold?: number
          updated_at?: string
          views?: number
        }
        Update: {
          cart_adds?: number
          conversion_rate?: number
          event_id?: string
          invitations_cards_downloaded?: number
          invitations_claimed?: number
          invitations_created?: number
          invitations_opened?: number
          invitations_sent?: number
          invitations_used?: number
          invora_commission_fcfa?: number
          organizer_revenue_fcfa?: number
          page_views?: number
          purchases_count?: number
          revenue_cents?: number
          scans_total?: number
          tickets_sold?: number
          updated_at?: string
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_metrics_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_roles: {
        Row: {
          created_at: string
          event_id: string
          id: string
          role: string
          user_id: string
        }
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_roles_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_scanner_codes: {
        Row: {
          allowed_gates:
            | Database["public"]["Enums"]["scanner_gate_code"][]
            | null
          code: string
          created_at: string
          created_by: string | null
          event_id: string
          expires_at: string | null
          gate_code: Database["public"]["Enums"]["scanner_gate_code"]
          id: string
          is_active: boolean
          label: string | null
          max_sessions: number
          revoked_at: string | null
          scan_level: Database["public"]["Enums"]["scanner_access_level"]
          session_count: number
          share_link: string | null
          signature: string | null
        }
        Insert: {
          allowed_gates?:
            | Database["public"]["Enums"]["scanner_gate_code"][]
            | null
          code: string
          created_at?: string
          created_by?: string | null
          event_id: string
          expires_at?: string | null
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"]
          id?: string
          is_active?: boolean
          label?: string | null
          max_sessions?: number
          revoked_at?: string | null
          scan_level?: Database["public"]["Enums"]["scanner_access_level"]
          session_count?: number
          share_link?: string | null
          signature?: string | null
        }
        Update: {
          allowed_gates?:
            | Database["public"]["Enums"]["scanner_gate_code"][]
            | null
          code?: string
          created_at?: string
          created_by?: string | null
          event_id?: string
          expires_at?: string | null
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"]
          id?: string
          is_active?: boolean
          label?: string | null
          max_sessions?: number
          revoked_at?: string | null
          scan_level?: Database["public"]["Enums"]["scanner_access_level"]
          session_count?: number
          share_link?: string | null
          signature?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_scanner_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_scanner_codes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_settings: {
        Row: {
          access_rules: Json | null
          branding: Json | null
          event_id: string
          notifications: Json | null
          ticketing: Json | null
          updated_at: string
        }
        Insert: {
          access_rules?: Json | null
          branding?: Json | null
          event_id: string
          notifications?: Json | null
          ticketing?: Json | null
          updated_at?: string
        }
        Update: {
          access_rules?: Json | null
          branding?: Json | null
          event_id?: string
          notifications?: Json | null
          ticketing?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_settings_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_staff: {
        Row: {
          created_at: string
          created_by: string | null
          display_name: string | null
          email: string | null
          event_id: string
          id: string
          is_active: boolean
          phone: string | null
          staff_role: Database["public"]["Enums"]["event_staff_role"]
          user_id: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          display_name?: string | null
          email?: string | null
          event_id: string
          id?: string
          is_active?: boolean
          phone?: string | null
          staff_role?: Database["public"]["Enums"]["event_staff_role"]
          user_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          display_name?: string | null
          email?: string | null
          event_id?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          staff_role?: Database["public"]["Enums"]["event_staff_role"]
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_staff_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_staff_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_staff_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_teams: {
        Row: {
          created_at: string
          event_id: string
          id: string
          label: string
          parent_team_id: string | null
          sort_order: number
          team_code: string
        }
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          label: string
          parent_team_id?: string | null
          sort_order?: number
          team_code: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          label?: string
          parent_team_id?: string | null
          sort_order?: number
          team_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_teams_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_teams_parent_team_id_fkey"
            columns: ["parent_team_id"]
            isOneToOne: false
            referencedRelation: "event_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          access_types_config: Json
          admin_suspended: boolean
          capacity: number | null
          claim_secret_code: string | null
          cover_url: string | null
          created_at: string
          creative_category: string | null
          creative_generated_at: string | null
          creative_kit_ready: boolean
          creative_status: string
          description: string | null
          design_fingerprint: string | null
          design_generated_at: string | null
          design_identity: Json | null
          design_preview: Json | null
          ends_at: string | null
          id: string
          location: string | null
          location_address: string | null
          location_lat: number | null
          location_lng: number | null
          location_place_id: string | null
          management_mode: string
          organizer_id: string
          published_at: string | null
          selected_variant_id: string | null
          selected_variant_name: string | null
          seating_config: Json | null
          slug: string
          starts_at: string | null
          status: Database["public"]["Enums"]["event_status"]
          ticketing_status:
            | Database["public"]["Enums"]["ticketing_status"]
            | null
          title: string
          universe: Database["public"]["Enums"]["event_universe"]
          updated_at: string
          visibility: Database["public"]["Enums"]["event_visibility"]
        }
        Insert: {
          access_types_config?: Json
          admin_suspended?: boolean
          capacity?: number | null
          claim_secret_code?: string | null
          cover_url?: string | null
          created_at?: string
          creative_category?: string | null
          creative_generated_at?: string | null
          creative_kit_ready?: boolean
          creative_status?: string
          description?: string | null
          design_fingerprint?: string | null
          design_generated_at?: string | null
          design_identity?: Json | null
          design_preview?: Json | null
          ends_at?: string | null
          id?: string
          location?: string | null
          location_address?: string | null
          location_lat?: number | null
          location_lng?: number | null
          location_place_id?: string | null
          management_mode?: string
          organizer_id: string
          published_at?: string | null
          selected_variant_id?: string | null
          selected_variant_name?: string | null
          seating_config?: Json | null
          slug: string
          starts_at?: string | null
          status?: Database["public"]["Enums"]["event_status"]
          ticketing_status?:
            | Database["public"]["Enums"]["ticketing_status"]
            | null
          title: string
          universe: Database["public"]["Enums"]["event_universe"]
          updated_at?: string
          visibility?: Database["public"]["Enums"]["event_visibility"]
        }
        Update: {
          access_types_config?: Json
          admin_suspended?: boolean
          capacity?: number | null
          claim_secret_code?: string | null
          cover_url?: string | null
          created_at?: string
          creative_category?: string | null
          creative_generated_at?: string | null
          creative_kit_ready?: boolean
          creative_status?: string
          description?: string | null
          design_fingerprint?: string | null
          design_generated_at?: string | null
          design_identity?: Json | null
          design_preview?: Json | null
          ends_at?: string | null
          id?: string
          location?: string | null
          location_address?: string | null
          location_lat?: number | null
          location_lng?: number | null
          location_place_id?: string | null
          management_mode?: string
          organizer_id?: string
          published_at?: string | null
          selected_variant_id?: string | null
          selected_variant_name?: string | null
          seating_config?: Json | null
          slug?: string
          starts_at?: string | null
          status?: Database["public"]["Enums"]["event_status"]
          ticketing_status?:
            | Database["public"]["Enums"]["ticketing_status"]
            | null
          title?: string
          universe?: Database["public"]["Enums"]["event_universe"]
          updated_at?: string
          visibility?: Database["public"]["Enums"]["event_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "events_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_audit_log: {
        Row: {
          action: string
          amount_fcfa: number | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
        }
        Insert: {
          action: string
          amount_fcfa?: number | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
        }
        Update: {
          action?: string
          amount_fcfa?: number | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
        }
        Relationships: []
      }
      finance_settlements: {
        Row: {
          commission_version: string | null
          created_at: string
          event_id: string
          frozen_at: string
          gross_fcfa: number
          id: string
          invora_commission_fcfa: number
          invora_net_fcfa: number | null
          organizer_net_fcfa: number
          partner_commission_fcfa: number
          payment_status: Database["public"]["Enums"]["payment_status"]
          pricing_version: string | null
          reference_code: string | null
          transaction_id: string
          universe: Database["public"]["Enums"]["finance_universe"]
        }
        Insert: {
          commission_version?: string | null
          created_at?: string
          event_id: string
          frozen_at?: string
          gross_fcfa: number
          id?: string
          invora_commission_fcfa: number
          invora_net_fcfa?: number | null
          organizer_net_fcfa: number
          partner_commission_fcfa?: number
          payment_status: Database["public"]["Enums"]["payment_status"]
          pricing_version?: string | null
          reference_code?: string | null
          transaction_id: string
          universe: Database["public"]["Enums"]["finance_universe"]
        }
        Update: {
          commission_version?: string | null
          created_at?: string
          event_id?: string
          frozen_at?: string
          gross_fcfa?: number
          id?: string
          invora_commission_fcfa?: number
          invora_net_fcfa?: number | null
          organizer_net_fcfa?: number
          partner_commission_fcfa?: number
          payment_status?: Database["public"]["Enums"]["payment_status"]
          pricing_version?: string | null
          reference_code?: string | null
          transaction_id?: string
          universe?: Database["public"]["Enums"]["finance_universe"]
        }
        Relationships: [
          {
            foreignKeyName: "finance_settlements_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_settlements_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: true
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_ledger: {
        Row: {
          amount_fcfa: number
          commission_version: string | null
          created_at: string
          currency: string
          destination: string
          entry_type: string
          event_id: string | null
          id: string
          metadata: Json | null
          pricing_version: string | null
          source: string
          transaction_id: string | null
          user_id: string | null
        }
        Insert: {
          amount_fcfa: number
          commission_version?: string | null
          created_at?: string
          currency?: string
          destination: string
          entry_type: string
          event_id?: string | null
          id?: string
          metadata?: Json | null
          pricing_version?: string | null
          source: string
          transaction_id?: string | null
          user_id?: string | null
        }
        Update: {
          amount_fcfa?: number
          commission_version?: string | null
          created_at?: string
          currency?: string
          destination?: string
          entry_type?: string
          event_id?: string | null
          id?: string
          metadata?: Json | null
          pricing_version?: string | null
          source?: string
          transaction_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "financial_ledger_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_ledger_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_ledger_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      guest_access_sessions: {
        Row: {
          created_at: string
          device_id: string
          id: string
          last_pass_id: string | null
          last_seen_at: string
          pass_count: number
          session_token: string
        }
        Insert: {
          created_at?: string
          device_id: string
          id?: string
          last_pass_id?: string | null
          last_seen_at?: string
          pass_count?: number
          session_token?: string
        }
        Update: {
          created_at?: string
          device_id?: string
          id?: string
          last_pass_id?: string | null
          last_seen_at?: string
          pass_count?: number
          session_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "guest_access_sessions_last_pass_id_fkey"
            columns: ["last_pass_id"]
            isOneToOne: false
            referencedRelation: "digital_passes"
            referencedColumns: ["id"]
          },
        ]
      }
      guest_accesses: {
        Row: {
          access_kind: Database["public"]["Enums"]["guest_access_kind"]
          device_id: string
          event_id: string | null
          id: string
          linked_at: string | null
          linked_user_id: string | null
          public_token: string
          viewed_at: string
        }
        Insert: {
          access_kind: Database["public"]["Enums"]["guest_access_kind"]
          device_id: string
          event_id?: string | null
          id?: string
          linked_at?: string | null
          linked_user_id?: string | null
          public_token: string
          viewed_at?: string
        }
        Update: {
          access_kind?: Database["public"]["Enums"]["guest_access_kind"]
          device_id?: string
          event_id?: string | null
          id?: string
          linked_at?: string | null
          linked_user_id?: string | null
          public_token?: string
          viewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guest_accesses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guest_accesses_linked_user_id_fkey"
            columns: ["linked_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      invitation_claim_challenges: {
        Row: {
          completed_at: string | null
          created_at: string
          device_id: string | null
          event_id: string
          expires_at: string
          id: string
          invitation_id: string
          phone_norm: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          device_id?: string | null
          event_id: string
          expires_at: string
          id?: string
          invitation_id: string
          phone_norm: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          device_id?: string | null
          event_id?: string
          expires_at?: string
          id?: string
          invitation_id?: string
          phone_norm?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitation_claim_challenges_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitation_claim_challenges_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      invitation_distributions: {
        Row: {
          channel: Database["public"]["Enums"]["distribution_channel"]
          id: string
          invitation_id: string
          metadata: Json | null
          sent_at: string
        }
        Insert: {
          channel: Database["public"]["Enums"]["distribution_channel"]
          id?: string
          invitation_id: string
          metadata?: Json | null
          sent_at?: string
        }
        Update: {
          channel?: Database["public"]["Enums"]["distribution_channel"]
          id?: string
          invitation_id?: string
          metadata?: Json | null
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitation_distributions_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          accepted_at: string | null
          access_type_code: string
          cancelled_at: string | null
          card_downloaded_at: string | null
          claimed: boolean
          claimed_at: string | null
          claimed_by: string | null
          created_at: string
          credit_consumed: boolean
          distributed_at: string | null
          distribution_channels:
            | Database["public"]["Enums"]["distribution_channel"][]
            | null
          event_id: string
          expires_at: string | null
          guest_email: string | null
          guest_first_name: string | null
          guest_last_name: string | null
          guest_name: string | null
          guest_phone: string | null
          id: string
          opened_at: string | null
          qr_payload: string | null
          scanned_at: string | null
          sent_at: string | null
          status: Database["public"]["Enums"]["invitation_status"]
          token: string
          unique_code: string
          user_id: string | null
        }
        Insert: {
          accepted_at?: string | null
          access_type_code?: string
          cancelled_at?: string | null
          card_downloaded_at?: string | null
          claimed?: boolean
          claimed_at?: string | null
          claimed_by?: string | null
          created_at?: string
          credit_consumed?: boolean
          distributed_at?: string | null
          distribution_channels?:
            | Database["public"]["Enums"]["distribution_channel"][]
            | null
          event_id: string
          expires_at?: string | null
          guest_email?: string | null
          guest_first_name?: string | null
          guest_last_name?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          id?: string
          opened_at?: string | null
          qr_payload?: string | null
          scanned_at?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["invitation_status"]
          token?: string
          unique_code: string
          user_id?: string | null
        }
        Update: {
          accepted_at?: string | null
          access_type_code?: string
          cancelled_at?: string | null
          card_downloaded_at?: string | null
          claimed?: boolean
          claimed_at?: string | null
          claimed_by?: string | null
          created_at?: string
          credit_consumed?: boolean
          distributed_at?: string | null
          distribution_channels?:
            | Database["public"]["Enums"]["distribution_channel"][]
            | null
          event_id?: string
          expires_at?: string | null
          guest_email?: string | null
          guest_first_name?: string | null
          guest_last_name?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          id?: string
          opened_at?: string | null
          qr_payload?: string | null
          scanned_at?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["invitation_status"]
          token?: string
          unique_code?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invitations_claimed_by_fkey"
            columns: ["claimed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      media_assets: {
        Row: {
          bucket: string
          created_at: string
          event_id: string
          id: string
          mime_type: string | null
          path: string
        }
        Insert: {
          bucket: string
          created_at?: string
          event_id: string
          id?: string
          mime_type?: string | null
          path: string
        }
        Update: {
          bucket?: string
          created_at?: string
          event_id?: string
          id?: string
          mime_type?: string | null
          path?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_assets_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_deliveries: {
        Row: {
          channel: Database["public"]["Enums"]["notification_channel"]
          clicked_at: string | null
          created_at: string
          delivered_at: string | null
          error_message: string | null
          failed_at: string | null
          id: string
          metadata: Json | null
          opened_at: string | null
          provider: string | null
          provider_message_id: string | null
          queue_id: string
          sent_at: string | null
          status: Database["public"]["Enums"]["notification_delivery_status"]
        }
        Insert: {
          channel: Database["public"]["Enums"]["notification_channel"]
          clicked_at?: string | null
          created_at?: string
          delivered_at?: string | null
          error_message?: string | null
          failed_at?: string | null
          id?: string
          metadata?: Json | null
          opened_at?: string | null
          provider?: string | null
          provider_message_id?: string | null
          queue_id: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["notification_delivery_status"]
        }
        Update: {
          channel?: Database["public"]["Enums"]["notification_channel"]
          clicked_at?: string | null
          created_at?: string
          delivered_at?: string | null
          error_message?: string | null
          failed_at?: string | null
          id?: string
          metadata?: Json | null
          opened_at?: string | null
          provider?: string | null
          provider_message_id?: string | null
          queue_id?: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["notification_delivery_status"]
        }
        Relationships: [
          {
            foreignKeyName: "notification_deliveries_queue_id_fkey"
            columns: ["queue_id"]
            isOneToOne: false
            referencedRelation: "notification_queue"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_events: {
        Row: {
          actor_user_id: string | null
          category: Database["public"]["Enums"]["notification_category"]
          created_at: string
          entity_id: string | null
          entity_type: string | null
          event_id: string | null
          id: string
          kind: string
          recipient_user_id: string | null
          variables: Json
        }
        Insert: {
          actor_user_id?: string | null
          category: Database["public"]["Enums"]["notification_category"]
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          event_id?: string | null
          id?: string
          kind: string
          recipient_user_id?: string | null
          variables?: Json
        }
        Update: {
          actor_user_id?: string | null
          category?: Database["public"]["Enums"]["notification_category"]
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          event_id?: string | null
          id?: string
          kind?: string
          recipient_user_id?: string | null
          variables?: Json
        }
        Relationships: [
          {
            foreignKeyName: "notification_events_actor_user_id_fkey"
            columns: ["actor_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_events_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_events_recipient_user_id_fkey"
            columns: ["recipient_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_logs: {
        Row: {
          actor_user_id: string | null
          channel: Database["public"]["Enums"]["notification_channel"] | null
          created_at: string
          delivery_id: string | null
          event_id: string | null
          id: string
          kind: string
          message: string | null
          metadata: Json | null
          notification_event_id: string | null
          provider: string | null
          queue_id: string | null
          recipient_user_id: string | null
          status: Database["public"]["Enums"]["notification_delivery_status"]
          template_slug: string | null
        }
        Insert: {
          actor_user_id?: string | null
          channel?: Database["public"]["Enums"]["notification_channel"] | null
          created_at?: string
          delivery_id?: string | null
          event_id?: string | null
          id?: string
          kind: string
          message?: string | null
          metadata?: Json | null
          notification_event_id?: string | null
          provider?: string | null
          queue_id?: string | null
          recipient_user_id?: string | null
          status: Database["public"]["Enums"]["notification_delivery_status"]
          template_slug?: string | null
        }
        Update: {
          actor_user_id?: string | null
          channel?: Database["public"]["Enums"]["notification_channel"] | null
          created_at?: string
          delivery_id?: string | null
          event_id?: string | null
          id?: string
          kind?: string
          message?: string | null
          metadata?: Json | null
          notification_event_id?: string | null
          provider?: string | null
          queue_id?: string | null
          recipient_user_id?: string | null
          status?: Database["public"]["Enums"]["notification_delivery_status"]
          template_slug?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_logs_actor_user_id_fkey"
            columns: ["actor_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_logs_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "notification_deliveries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_logs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_logs_notification_event_id_fkey"
            columns: ["notification_event_id"]
            isOneToOne: false
            referencedRelation: "notification_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_logs_queue_id_fkey"
            columns: ["queue_id"]
            isOneToOne: false
            referencedRelation: "notification_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_logs_recipient_user_id_fkey"
            columns: ["recipient_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          disabled_kinds: string[]
          email_enabled: boolean
          in_app_enabled: boolean
          push_enabled: boolean
          sms_enabled: boolean
          updated_at: string
          user_id: string
          whatsapp_enabled: boolean
        }
        Insert: {
          disabled_kinds?: string[]
          email_enabled?: boolean
          in_app_enabled?: boolean
          push_enabled?: boolean
          sms_enabled?: boolean
          updated_at?: string
          user_id: string
          whatsapp_enabled?: boolean
        }
        Update: {
          disabled_kinds?: string[]
          email_enabled?: boolean
          in_app_enabled?: boolean
          push_enabled?: boolean
          sms_enabled?: boolean
          updated_at?: string
          user_id?: string
          whatsapp_enabled?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_queue: {
        Row: {
          attempt_count: number
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at: string
          id: string
          last_error: string | null
          max_attempts: number
          next_retry_at: string | null
          notification_event_id: string
          processed_at: string | null
          recipient_email: string | null
          recipient_phone: string | null
          recipient_user_id: string | null
          rendered_body: string
          rendered_subject: string | null
          scheduled_at: string
          status: Database["public"]["Enums"]["notification_delivery_status"]
          template_id: string | null
        }
        Insert: {
          attempt_count?: number
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          id?: string
          last_error?: string | null
          max_attempts?: number
          next_retry_at?: string | null
          notification_event_id: string
          processed_at?: string | null
          recipient_email?: string | null
          recipient_phone?: string | null
          recipient_user_id?: string | null
          rendered_body: string
          rendered_subject?: string | null
          scheduled_at?: string
          status?: Database["public"]["Enums"]["notification_delivery_status"]
          template_id?: string | null
        }
        Update: {
          attempt_count?: number
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          id?: string
          last_error?: string | null
          max_attempts?: number
          next_retry_at?: string | null
          notification_event_id?: string
          processed_at?: string | null
          recipient_email?: string | null
          recipient_phone?: string | null
          recipient_user_id?: string | null
          rendered_body?: string
          rendered_subject?: string | null
          scheduled_at?: string
          status?: Database["public"]["Enums"]["notification_delivery_status"]
          template_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_queue_notification_event_id_fkey"
            columns: ["notification_event_id"]
            isOneToOne: false
            referencedRelation: "notification_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_queue_recipient_user_id_fkey"
            columns: ["recipient_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_queue_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "notification_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_templates: {
        Row: {
          body_template: string
          category: Database["public"]["Enums"]["notification_category"]
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at: string
          id: string
          is_active: boolean
          slug: string
          subject_template: string | null
        }
        Insert: {
          body_template: string
          category: Database["public"]["Enums"]["notification_category"]
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          id?: string
          is_active?: boolean
          slug: string
          subject_template?: string | null
        }
        Update: {
          body_template?: string
          category?: Database["public"]["Enums"]["notification_category"]
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          id?: string
          is_active?: boolean
          slug?: string
          subject_template?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          payload: Json | null
          read_at: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          payload?: Json | null
          read_at?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          payload?: Json | null
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_members: {
        Row: {
          created_at: string
          id: string
          organization_id: string
          role: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          organization_id: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          organization_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          id: string
          name: string
          owner_id: string
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          owner_id: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "organizations_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizer_balances: {
        Row: {
          available_fcfa: number
          organizer_id: string
          pending_fcfa: number
          updated_at: string
          withdrawn_fcfa: number
        }
        Insert: {
          available_fcfa?: number
          organizer_id: string
          pending_fcfa?: number
          updated_at?: string
          withdrawn_fcfa?: number
        }
        Update: {
          available_fcfa?: number
          organizer_id?: string
          pending_fcfa?: number
          updated_at?: string
          withdrawn_fcfa?: number
        }
        Relationships: [
          {
            foreignKeyName: "organizer_balances_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizer_payout_requests: {
        Row: {
          amount_fcfa: number
          id: string
          metadata: Json | null
          organizer_id: string
          processed_at: string | null
          requested_at: string
          status: Database["public"]["Enums"]["payout_request_status"]
        }
        Insert: {
          amount_fcfa: number
          id?: string
          metadata?: Json | null
          organizer_id: string
          processed_at?: string | null
          requested_at?: string
          status?: Database["public"]["Enums"]["payout_request_status"]
        }
        Update: {
          amount_fcfa?: number
          id?: string
          metadata?: Json | null
          organizer_id?: string
          processed_at?: string | null
          requested_at?: string
          status?: Database["public"]["Enums"]["payout_request_status"]
        }
        Relationships: [
          {
            foreignKeyName: "organizer_payout_requests_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      otp_attempts: {
        Row: {
          attempt_kind: string
          channel: Database["public"]["Enums"]["otp_channel"]
          created_at: string
          device_id: string | null
          id: string
          identifier: string
          ip_address: unknown
          metadata: Json
          success: boolean
        }
        Insert: {
          attempt_kind: string
          channel?: Database["public"]["Enums"]["otp_channel"]
          created_at?: string
          device_id?: string | null
          id?: string
          identifier: string
          ip_address?: unknown
          metadata?: Json
          success?: boolean
        }
        Update: {
          attempt_kind?: string
          channel?: Database["public"]["Enums"]["otp_channel"]
          created_at?: string
          device_id?: string | null
          id?: string
          identifier?: string
          ip_address?: unknown
          metadata?: Json
          success?: boolean
        }
        Relationships: []
      }
      partner_attributions: {
        Row: {
          campaign_id: string
          converted_at: string | null
          created_at: string
          event_id: string
          id: string
          partner_id: string
          reference_id: string | null
          reference_type: string | null
          source: string | null
          utm: Json | null
          visitor_key: string | null
        }
        Insert: {
          campaign_id: string
          converted_at?: string | null
          created_at?: string
          event_id: string
          id?: string
          partner_id: string
          reference_id?: string | null
          reference_type?: string | null
          source?: string | null
          utm?: Json | null
          visitor_key?: string | null
        }
        Update: {
          campaign_id?: string
          converted_at?: string | null
          created_at?: string
          event_id?: string
          id?: string
          partner_id?: string
          reference_id?: string | null
          reference_type?: string | null
          source?: string | null
          utm?: Json | null
          visitor_key?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_attributions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "partner_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_attributions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "partner_clicks"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "partner_attributions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_attributions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_profiles"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_attributions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_wallets"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_attributions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_campaigns: {
        Row: {
          campaign_code: string
          created_at: string
          event_id: string
          id: string
          is_active: boolean
          partner_id: string
          share_path: string
          universe: Database["public"]["Enums"]["partner_universe"]
        }
        Insert: {
          campaign_code: string
          created_at?: string
          event_id: string
          id?: string
          is_active?: boolean
          partner_id: string
          share_path: string
          universe: Database["public"]["Enums"]["partner_universe"]
        }
        Update: {
          campaign_code?: string
          created_at?: string
          event_id?: string
          id?: string
          is_active?: boolean
          partner_id?: string
          share_path?: string
          universe?: Database["public"]["Enums"]["partner_universe"]
        }
        Relationships: [
          {
            foreignKeyName: "partner_campaigns_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_campaigns_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_profiles"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_campaigns_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_wallets"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_campaigns_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_commission_audit: {
        Row: {
          campaign_id: string | null
          commission_fcfa: number
          conversion_id: string | null
          created_at: string
          event_id: string | null
          id: string
          ledger_id: string | null
          metadata: Json | null
          partner_id: string
          source: string
        }
        Insert: {
          campaign_id?: string | null
          commission_fcfa: number
          conversion_id?: string | null
          created_at?: string
          event_id?: string | null
          id?: string
          ledger_id?: string | null
          metadata?: Json | null
          partner_id: string
          source: string
        }
        Update: {
          campaign_id?: string | null
          commission_fcfa?: number
          conversion_id?: string | null
          created_at?: string
          event_id?: string | null
          id?: string
          ledger_id?: string | null
          metadata?: Json | null
          partner_id?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_commission_audit_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "partner_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_commission_audit_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "partner_clicks"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "partner_commission_audit_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_commission_audit_ledger_id_fkey"
            columns: ["ledger_id"]
            isOneToOne: false
            referencedRelation: "partner_commission_ledger"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_commission_audit_ledger_id_fkey"
            columns: ["ledger_id"]
            isOneToOne: false
            referencedRelation: "partner_conversions"
            referencedColumns: ["conversion_id"]
          },
          {
            foreignKeyName: "partner_commission_audit_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_profiles"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_commission_audit_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_wallets"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_commission_audit_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_commission_ledger: {
        Row: {
          campaign_id: string | null
          commission_fcfa: number
          created_at: string
          frozen_at: string
          id: string
          partner_id: string
          reference_id: string | null
          reference_type: string
          transaction_id: string | null
          universe: Database["public"]["Enums"]["partner_universe"]
        }
        Insert: {
          campaign_id?: string | null
          commission_fcfa: number
          created_at?: string
          frozen_at?: string
          id?: string
          partner_id: string
          reference_id?: string | null
          reference_type: string
          transaction_id?: string | null
          universe: Database["public"]["Enums"]["partner_universe"]
        }
        Update: {
          campaign_id?: string | null
          commission_fcfa?: number
          created_at?: string
          frozen_at?: string
          id?: string
          partner_id?: string
          reference_id?: string | null
          reference_type?: string
          transaction_id?: string | null
          universe?: Database["public"]["Enums"]["partner_universe"]
        }
        Relationships: [
          {
            foreignKeyName: "partner_commission_ledger_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "partner_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_commission_ledger_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "partner_clicks"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "partner_commission_ledger_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_profiles"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_commission_ledger_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_wallets"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_commission_ledger_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_commission_ledger_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_media_kits: {
        Row: {
          asset_key: string
          created_at: string
          event_id: string
          id: string
          label: string
          payload: Json | null
        }
        Insert: {
          asset_key: string
          created_at?: string
          event_id: string
          id?: string
          label: string
          payload?: Json | null
        }
        Update: {
          asset_key?: string
          created_at?: string
          event_id?: string
          id?: string
          label?: string
          payload?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_media_kits_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_tracking_events: {
        Row: {
          campaign_id: string
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["partner_tracking_kind"]
          metadata: Json | null
        }
        Insert: {
          campaign_id: string
          created_at?: string
          id?: string
          kind: Database["public"]["Enums"]["partner_tracking_kind"]
          metadata?: Json | null
        }
        Update: {
          campaign_id?: string
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["partner_tracking_kind"]
          metadata?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_tracking_events_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "partner_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_tracking_events_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "partner_clicks"
            referencedColumns: ["campaign_id"]
          },
        ]
      }
      partner_withdrawal_requests: {
        Row: {
          amount_fcfa: number
          id: string
          metadata: Json | null
          partner_id: string
          processed_at: string | null
          requested_at: string
          status: Database["public"]["Enums"]["partner_withdrawal_status"]
        }
        Insert: {
          amount_fcfa: number
          id?: string
          metadata?: Json | null
          partner_id: string
          processed_at?: string | null
          requested_at?: string
          status?: Database["public"]["Enums"]["partner_withdrawal_status"]
        }
        Update: {
          amount_fcfa?: number
          id?: string
          metadata?: Json | null
          partner_id?: string
          processed_at?: string | null
          requested_at?: string
          status?: Database["public"]["Enums"]["partner_withdrawal_status"]
        }
        Relationships: [
          {
            foreignKeyName: "partner_withdrawal_requests_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_profiles"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_withdrawal_requests_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_wallets"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_withdrawal_requests_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partners: {
        Row: {
          code: string
          commission_rate: number
          created_at: string
          id: string
          is_active: boolean
          user_id: string
        }
        Insert: {
          code: string
          commission_rate?: number
          created_at?: string
          id?: string
          is_active?: boolean
          user_id: string
        }
        Update: {
          code?: string
          commission_rate?: number
          created_at?: string
          id?: string
          is_active?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "partners_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pass_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          event_id: string
          id: string
          pass_id: string
          payload: Json
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          event_id: string
          id?: string
          pass_id: string
          payload?: Json
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          event_id?: string
          id?: string
          pass_id?: string
          payload?: Json
        }
        Relationships: [
          {
            foreignKeyName: "pass_audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pass_audit_logs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pass_audit_logs_pass_id_fkey"
            columns: ["pass_id"]
            isOneToOne: false
            referencedRelation: "universal_passes"
            referencedColumns: ["id"]
          },
        ]
      }
      pass_designs: {
        Row: {
          created_at: string
          design_spec: Json
          event_id: string
          id: string
          pass_type: string
          qr_binding: string
          variant_id: string
        }
        Insert: {
          created_at?: string
          design_spec?: Json
          event_id: string
          id?: string
          pass_type?: string
          qr_binding?: string
          variant_id: string
        }
        Update: {
          created_at?: string
          design_spec?: Json
          event_id?: string
          id?: string
          pass_type?: string
          qr_binding?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pass_designs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pass_designs_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "creative_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      pass_download_logs: {
        Row: {
          created_at: string
          device_id: string | null
          download_kind: string
          id: string
          metadata: Json
          pass_id: string
        }
        Insert: {
          created_at?: string
          device_id?: string | null
          download_kind: string
          id?: string
          metadata?: Json
          pass_id: string
        }
        Update: {
          created_at?: string
          device_id?: string | null
          download_kind?: string
          id?: string
          metadata?: Json
          pass_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pass_download_logs_pass_id_fkey"
            columns: ["pass_id"]
            isOneToOne: false
            referencedRelation: "digital_passes"
            referencedColumns: ["id"]
          },
        ]
      }
      pass_history: {
        Row: {
          action: Database["public"]["Enums"]["pass_history_action"]
          created_at: string
          denial_message: string | null
          device_id: string | null
          event_id: string
          gate_code: Database["public"]["Enums"]["scanner_gate_code"] | null
          id: string
          metadata: Json
          pass_id: string
          scan_id: string | null
          scanner_id: string | null
          zone_code: Database["public"]["Enums"]["pass_zone_code"] | null
        }
        Insert: {
          action: Database["public"]["Enums"]["pass_history_action"]
          created_at?: string
          denial_message?: string | null
          device_id?: string | null
          event_id: string
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"] | null
          id?: string
          metadata?: Json
          pass_id: string
          scan_id?: string | null
          scanner_id?: string | null
          zone_code?: Database["public"]["Enums"]["pass_zone_code"] | null
        }
        Update: {
          action?: Database["public"]["Enums"]["pass_history_action"]
          created_at?: string
          denial_message?: string | null
          device_id?: string | null
          event_id?: string
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"] | null
          id?: string
          metadata?: Json
          pass_id?: string
          scan_id?: string | null
          scanner_id?: string | null
          zone_code?: Database["public"]["Enums"]["pass_zone_code"] | null
        }
        Relationships: [
          {
            foreignKeyName: "pass_history_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pass_history_pass_id_fkey"
            columns: ["pass_id"]
            isOneToOne: false
            referencedRelation: "universal_passes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pass_history_scan_id_fkey"
            columns: ["scan_id"]
            isOneToOne: false
            referencedRelation: "scan_logs"
            referencedColumns: ["scan_id"]
          },
          {
            foreignKeyName: "pass_history_scan_id_fkey"
            columns: ["scan_id"]
            isOneToOne: false
            referencedRelation: "scans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pass_history_scanner_id_fkey"
            columns: ["scanner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pass_permissions: {
        Row: {
          granted_at: string
          id: string
          pass_id: string
          permission: string
        }
        Insert: {
          granted_at?: string
          id?: string
          pass_id: string
          permission: string
        }
        Update: {
          granted_at?: string
          id?: string
          pass_id?: string
          permission?: string
        }
        Relationships: [
          {
            foreignKeyName: "pass_permissions_pass_id_fkey"
            columns: ["pass_id"]
            isOneToOne: false
            referencedRelation: "universal_passes"
            referencedColumns: ["id"]
          },
        ]
      }
      pass_types: {
        Row: {
          code: Database["public"]["Enums"]["universal_pass_type"]
          color: string | null
          created_at: string
          default_zones: Database["public"]["Enums"]["pass_zone_code"][]
          icon: string | null
          label: string
        }
        Insert: {
          code: Database["public"]["Enums"]["universal_pass_type"]
          color?: string | null
          created_at?: string
          default_zones?: Database["public"]["Enums"]["pass_zone_code"][]
          icon?: string | null
          label: string
        }
        Update: {
          code?: Database["public"]["Enums"]["universal_pass_type"]
          color?: string | null
          created_at?: string
          default_zones?: Database["public"]["Enums"]["pass_zone_code"][]
          icon?: string | null
          label?: string
        }
        Relationships: []
      }
      pass_view_logs: {
        Row: {
          channel: string
          created_at: string
          device_id: string | null
          guest_session_id: string | null
          id: string
          metadata: Json
          pass_id: string
        }
        Insert: {
          channel?: string
          created_at?: string
          device_id?: string | null
          guest_session_id?: string | null
          id?: string
          metadata?: Json
          pass_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          device_id?: string | null
          guest_session_id?: string | null
          id?: string
          metadata?: Json
          pass_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pass_view_logs_guest_session_id_fkey"
            columns: ["guest_session_id"]
            isOneToOne: false
            referencedRelation: "guest_access_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pass_view_logs_pass_id_fkey"
            columns: ["pass_id"]
            isOneToOne: false
            referencedRelation: "digital_passes"
            referencedColumns: ["id"]
          },
        ]
      }
      pass_zones: {
        Row: {
          created_at: string
          event_id: string
          gate_code: Database["public"]["Enums"]["scanner_gate_code"] | null
          id: string
          is_active: boolean
          label: string
          zone_code: Database["public"]["Enums"]["pass_zone_code"]
        }
        Insert: {
          created_at?: string
          event_id: string
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"] | null
          id?: string
          is_active?: boolean
          label: string
          zone_code: Database["public"]["Enums"]["pass_zone_code"]
        }
        Update: {
          created_at?: string
          event_id?: string
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"] | null
          id?: string
          is_active?: boolean
          label?: string
          zone_code?: Database["public"]["Enums"]["pass_zone_code"]
        }
        Relationships: [
          {
            foreignKeyName: "pass_zones_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_attempts: {
        Row: {
          amount_fcfa: number
          checkout_url: string | null
          created_at: string
          currency: string
          event_id: string | null
          expires_at: string | null
          failed_at: string | null
          id: string
          idempotency_key: string
          metadata: Json
          paid_at: string | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          provider_id: string
          provider_ref: string | null
          transaction_id: string
          universe: Database["public"]["Enums"]["checkout_universe"]
          updated_at: string
          user_id: string | null
        }
        Insert: {
          amount_fcfa: number
          checkout_url?: string | null
          created_at?: string
          currency?: string
          event_id?: string | null
          expires_at?: string | null
          failed_at?: string | null
          id?: string
          idempotency_key: string
          metadata?: Json
          paid_at?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          provider_id: string
          provider_ref?: string | null
          transaction_id: string
          universe: Database["public"]["Enums"]["checkout_universe"]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount_fcfa?: number
          checkout_url?: string | null
          created_at?: string
          currency?: string
          event_id?: string | null
          expires_at?: string | null
          failed_at?: string | null
          id?: string
          idempotency_key?: string
          metadata?: Json
          paid_at?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          provider_id?: string
          provider_ref?: string | null
          transaction_id?: string
          universe?: Database["public"]["Enums"]["checkout_universe"]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_attempts_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_attempts_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "payment_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_attempts_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_audit_log: {
        Row: {
          action: string
          amount_fcfa: number | null
          created_at: string
          currency: string | null
          device_fingerprint: string | null
          id: string
          ip_address: unknown
          metadata: Json
          payment_attempt_id: string | null
          payment_status: Database["public"]["Enums"]["payment_status"] | null
          provider_event_id: string | null
          provider_id: string | null
          reference_code: string | null
          transaction_id: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          amount_fcfa?: number | null
          created_at?: string
          currency?: string | null
          device_fingerprint?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json
          payment_attempt_id?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"] | null
          provider_event_id?: string | null
          provider_id?: string | null
          reference_code?: string | null
          transaction_id?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          amount_fcfa?: number | null
          created_at?: string
          currency?: string | null
          device_fingerprint?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json
          payment_attempt_id?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"] | null
          provider_event_id?: string | null
          provider_id?: string | null
          reference_code?: string | null
          transaction_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_audit_log_payment_attempt_id_fkey"
            columns: ["payment_attempt_id"]
            isOneToOne: false
            referencedRelation: "payment_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_audit_log_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_audit_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_providers: {
        Row: {
          config: Json
          created_at: string
          display_name: string
          id: string
          is_active: boolean
          phase: number
          provider_type: string
          supports_refund: boolean
        }
        Insert: {
          config?: Json
          created_at?: string
          display_name: string
          id: string
          is_active?: boolean
          phase?: number
          provider_type: string
          supports_refund?: boolean
        }
        Update: {
          config?: Json
          created_at?: string
          display_name?: string
          id?: string
          is_active?: boolean
          phase?: number
          provider_type?: string
          supports_refund?: boolean
        }
        Relationships: []
      }
      payment_transactions: {
        Row: {
          amount_fcfa: number
          checkout_url: string | null
          created_at: string
          credit_pack_id: string | null
          credits: number
          currency: string
          failed_at: string | null
          id: string
          metadata: Json
          paid_at: string | null
          provider_id: string
          provider_token: string | null
          ref_command: string
          status: Database["public"]["Enums"]["credit_payment_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          amount_fcfa: number
          checkout_url?: string | null
          created_at?: string
          credit_pack_id?: string | null
          credits: number
          currency?: string
          failed_at?: string | null
          id?: string
          metadata?: Json
          paid_at?: string | null
          provider_id: string
          provider_token?: string | null
          ref_command: string
          status?: Database["public"]["Enums"]["credit_payment_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_fcfa?: number
          checkout_url?: string | null
          created_at?: string
          credit_pack_id?: string | null
          credits?: number
          currency?: string
          failed_at?: string | null
          id?: string
          metadata?: Json
          paid_at?: string | null
          provider_id?: string
          provider_token?: string | null
          ref_command?: string
          status?: Database["public"]["Enums"]["credit_payment_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_transactions_credit_pack_id_fkey"
            columns: ["credit_pack_id"]
            isOneToOne: false
            referencedRelation: "credit_packs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "payment_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_webhooks: {
        Row: {
          created_at: string
          event_type: string
          id: string
          last_error: string | null
          payload: Json
          payment_transaction_id: string | null
          processed_at: string | null
          processing_status: Database["public"]["Enums"]["credit_webhook_status"]
          provider_event_id: string
          provider_id: string
        }
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          last_error?: string | null
          payload?: Json
          payment_transaction_id?: string | null
          processed_at?: string | null
          processing_status?: Database["public"]["Enums"]["credit_webhook_status"]
          provider_event_id: string
          provider_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          last_error?: string | null
          payload?: Json
          payment_transaction_id?: string | null
          processed_at?: string | null
          processing_status?: Database["public"]["Enums"]["credit_webhook_status"]
          provider_event_id?: string
          provider_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_webhooks_payment_transaction_id_fkey"
            columns: ["payment_transaction_id"]
            isOneToOne: false
            referencedRelation: "payment_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_fcfa: number
          created_at: string
          currency: string
          id: string
          metadata: Json
          paid_at: string | null
          payment_attempt_id: string | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          provider: string | null
          provider_event_id: string | null
          provider_ref: string | null
          transaction_id: string
          universe: Database["public"]["Enums"]["checkout_universe"] | null
        }
        Insert: {
          amount_fcfa: number
          created_at?: string
          currency?: string
          id?: string
          metadata?: Json
          paid_at?: string | null
          payment_attempt_id?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          provider?: string | null
          provider_event_id?: string | null
          provider_ref?: string | null
          transaction_id: string
          universe?: Database["public"]["Enums"]["checkout_universe"] | null
        }
        Update: {
          amount_fcfa?: number
          created_at?: string
          currency?: string
          id?: string
          metadata?: Json
          paid_at?: string | null
          payment_attempt_id?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          provider?: string | null
          provider_event_id?: string | null
          provider_ref?: string | null
          transaction_id?: string
          universe?: Database["public"]["Enums"]["checkout_universe"] | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_support_ticket_messages: {
        Row: {
          author_name: string | null
          author_role: string
          author_user_id: string | null
          body: string
          created_at: string
          id: string
          is_internal: boolean
          ticket_id: string
        }
        Insert: {
          author_name?: string | null
          author_role: string
          author_user_id?: string | null
          body: string
          created_at?: string
          id?: string
          is_internal?: boolean
          ticket_id: string
        }
        Update: {
          author_name?: string | null
          author_role?: string
          author_user_id?: string | null
          body?: string
          created_at?: string
          id?: string
          is_internal?: boolean
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "platform_support_ticket_messages_author_user_id_fkey"
            columns: ["author_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_support_ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "platform_support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_support_tickets: {
        Row: {
          assigned_admin_id: string | null
          category: string
          created_at: string
          id: string
          last_message_at: string
          message: string
          priority: Database["public"]["Enums"]["support_ticket_priority"]
          reference: string | null
          resolution_note: string | null
          source: string
          status: Database["public"]["Enums"]["support_ticket_status"]
          subject: string
          updated_at: string
          user_email: string | null
          user_id: string | null
          user_name: string | null
        }
        Insert: {
          assigned_admin_id?: string | null
          category?: string
          created_at?: string
          id?: string
          last_message_at?: string
          message: string
          priority?: Database["public"]["Enums"]["support_ticket_priority"]
          reference?: string | null
          resolution_note?: string | null
          source?: string
          status?: Database["public"]["Enums"]["support_ticket_status"]
          subject: string
          updated_at?: string
          user_email?: string | null
          user_id?: string | null
          user_name?: string | null
        }
        Update: {
          assigned_admin_id?: string | null
          category?: string
          created_at?: string
          id?: string
          last_message_at?: string
          message?: string
          priority?: Database["public"]["Enums"]["support_ticket_priority"]
          reference?: string | null
          resolution_note?: string | null
          source?: string
          status?: Database["public"]["Enums"]["support_ticket_status"]
          subject?: string
          updated_at?: string
          user_email?: string | null
          user_id?: string | null
          user_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "platform_support_tickets_assigned_admin_id_fkey"
            columns: ["assigned_admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_support_tickets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      poster_designs: {
        Row: {
          created_at: string
          design_spec: Json
          event_id: string
          id: string
          poster_format: string
          variant_id: string
        }
        Insert: {
          created_at?: string
          design_spec?: Json
          event_id: string
          id?: string
          poster_format: string
          variant_id: string
        }
        Update: {
          created_at?: string
          design_spec?: Json
          event_id?: string
          id?: string
          poster_format?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "poster_designs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poster_designs_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "creative_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_versions: {
        Row: {
          created_at: string
          effective_from: string
          effective_to: string | null
          grid: Json
          id: string
          is_active: boolean
          universe: Database["public"]["Enums"]["finance_universe"]
          version_code: string
        }
        Insert: {
          created_at?: string
          effective_from?: string
          effective_to?: string | null
          grid: Json
          id?: string
          is_active?: boolean
          universe: Database["public"]["Enums"]["finance_universe"]
          version_code: string
        }
        Update: {
          created_at?: string
          effective_from?: string
          effective_to?: string | null
          grid?: Json
          id?: string
          is_active?: boolean
          universe?: Database["public"]["Enums"]["finance_universe"]
          version_code?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_status: string
          active_role: Database["public"]["Enums"]["user_role"] | null
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          invora_id: string | null
          is_public: boolean
          locale: string
          phone: string | null
          primary_role: Database["public"]["Enums"]["user_role"]
          public_avatar: string | null
          public_bio: string | null
          public_city: string | null
          public_name: string | null
          slug: string | null
          updated_at: string
        }
        Insert: {
          account_status?: string
          active_role?: Database["public"]["Enums"]["user_role"] | null
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          invora_id?: string | null
          is_public?: boolean
          locale?: string
          phone?: string | null
          primary_role?: Database["public"]["Enums"]["user_role"]
          public_avatar?: string | null
          public_bio?: string | null
          public_city?: string | null
          public_name?: string | null
          slug?: string | null
          updated_at?: string
        }
        Update: {
          account_status?: string
          active_role?: Database["public"]["Enums"]["user_role"] | null
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          invora_id?: string | null
          is_public?: boolean
          locale?: string
          phone?: string | null
          primary_role?: Database["public"]["Enums"]["user_role"]
          public_avatar?: string | null
          public_bio?: string | null
          public_city?: string | null
          public_name?: string | null
          slug?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      refunds: {
        Row: {
          amount_fcfa: number
          created_at: string
          currency: string
          id: string
          is_partial: boolean
          metadata: Json
          payment_id: string
          processed_at: string | null
          provider_ref: string | null
          reason: string | null
          requested_by: string | null
          status: Database["public"]["Enums"]["refund_status"]
          transaction_id: string
        }
        Insert: {
          amount_fcfa: number
          created_at?: string
          currency?: string
          id?: string
          is_partial?: boolean
          metadata?: Json
          payment_id: string
          processed_at?: string | null
          provider_ref?: string | null
          reason?: string | null
          requested_by?: string | null
          status?: Database["public"]["Enums"]["refund_status"]
          transaction_id: string
        }
        Update: {
          amount_fcfa?: number
          created_at?: string
          currency?: string
          id?: string
          is_partial?: boolean
          metadata?: Json
          payment_id?: string
          processed_at?: string | null
          provider_ref?: string | null
          reason?: string | null
          requested_by?: string | null
          status?: Database["public"]["Enums"]["refund_status"]
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "refunds_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          permission: string
          role: Database["public"]["Enums"]["user_role"]
        }
        Insert: {
          permission: string
          role: Database["public"]["Enums"]["user_role"]
        }
        Update: {
          permission?: string
          role?: Database["public"]["Enums"]["user_role"]
        }
        Relationships: []
      }
      scan_devices: {
        Row: {
          device_id: string
          id: string
          label: string | null
          last_seen_at: string
          metadata: Json | null
          scanner_user_id: string | null
        }
        Insert: {
          device_id: string
          id?: string
          label?: string | null
          last_seen_at?: string
          metadata?: Json | null
          scanner_user_id?: string | null
        }
        Update: {
          device_id?: string
          id?: string
          label?: string | null
          last_seen_at?: string
          metadata?: Json | null
          scanner_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scan_devices_scanner_user_id_fkey"
            columns: ["scanner_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scan_sessions: {
        Row: {
          device_id: string | null
          ended_at: string | null
          event_id: string
          gate_code: Database["public"]["Enums"]["scanner_gate_code"]
          id: string
          is_active: boolean
          scanner_user_id: string
          started_at: string
        }
        Insert: {
          device_id?: string | null
          ended_at?: string | null
          event_id: string
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"]
          id?: string
          is_active?: boolean
          scanner_user_id: string
          started_at?: string
        }
        Update: {
          device_id?: string | null
          ended_at?: string | null
          event_id?: string
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"]
          id?: string
          is_active?: boolean
          scanner_user_id?: string
          started_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "scan_sessions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scan_sessions_scanner_user_id_fkey"
            columns: ["scanner_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scanner_audit_log: {
        Row: {
          access_id: string | null
          created_at: string
          denial_reason:
            | Database["public"]["Enums"]["scanner_denial_reason"]
            | null
          device_id: string | null
          event_id: string
          gate_code: Database["public"]["Enums"]["scanner_gate_code"]
          id: string
          ip_address: unknown
          metadata: Json | null
          pass_reference: string
          scan_id: string | null
          scanner_id: string
          validation_status: string
        }
        Insert: {
          access_id?: string | null
          created_at?: string
          denial_reason?:
            | Database["public"]["Enums"]["scanner_denial_reason"]
            | null
          device_id?: string | null
          event_id: string
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"]
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          pass_reference: string
          scan_id?: string | null
          scanner_id: string
          validation_status: string
        }
        Update: {
          access_id?: string | null
          created_at?: string
          denial_reason?:
            | Database["public"]["Enums"]["scanner_denial_reason"]
            | null
          device_id?: string | null
          event_id?: string
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"]
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          pass_reference?: string
          scan_id?: string | null
          scanner_id?: string
          validation_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "scanner_audit_log_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scanner_audit_log_scan_id_fkey"
            columns: ["scan_id"]
            isOneToOne: false
            referencedRelation: "scan_logs"
            referencedColumns: ["scan_id"]
          },
          {
            foreignKeyName: "scanner_audit_log_scan_id_fkey"
            columns: ["scan_id"]
            isOneToOne: false
            referencedRelation: "scans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scanner_audit_log_scanner_id_fkey"
            columns: ["scanner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scanner_gates: {
        Row: {
          code: Database["public"]["Enums"]["scanner_gate_code"]
          created_at: string
          event_id: string
          id: string
          is_active: boolean
          label: string
        }
        Insert: {
          code: Database["public"]["Enums"]["scanner_gate_code"]
          created_at?: string
          event_id: string
          id?: string
          is_active?: boolean
          label: string
        }
        Update: {
          code?: Database["public"]["Enums"]["scanner_gate_code"]
          created_at?: string
          event_id?: string
          id?: string
          is_active?: boolean
          label?: string
        }
        Relationships: [
          {
            foreignKeyName: "scanner_gates_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      scanner_offline_queue: {
        Row: {
          device_id: string | null
          event_id: string
          gate_code: Database["public"]["Enums"]["scanner_gate_code"]
          id: string
          pass_reference: string
          payload: Json | null
          queued_at: string
          scanner_id: string
          sync_error: string | null
          synced_at: string | null
        }
        Insert: {
          device_id?: string | null
          event_id: string
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"]
          id?: string
          pass_reference: string
          payload?: Json | null
          queued_at?: string
          scanner_id: string
          sync_error?: string | null
          synced_at?: string | null
        }
        Update: {
          device_id?: string | null
          event_id?: string
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"]
          id?: string
          pass_reference?: string
          payload?: Json | null
          queued_at?: string
          scanner_id?: string
          sync_error?: string | null
          synced_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scanner_offline_queue_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scanner_offline_queue_scanner_id_fkey"
            columns: ["scanner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scanner_security_events: {
        Row: {
          alert_kind: string
          created_at: string
          event_id: string
          id: string
          message: string
          metadata: Json | null
          scan_id: string | null
          scanner_id: string | null
          severity: string
        }
        Insert: {
          alert_kind: string
          created_at?: string
          event_id: string
          id?: string
          message: string
          metadata?: Json | null
          scan_id?: string | null
          scanner_id?: string | null
          severity?: string
        }
        Update: {
          alert_kind?: string
          created_at?: string
          event_id?: string
          id?: string
          message?: string
          metadata?: Json | null
          scan_id?: string | null
          scanner_id?: string | null
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "scanner_security_events_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scanner_security_events_scan_id_fkey"
            columns: ["scan_id"]
            isOneToOne: false
            referencedRelation: "scan_logs"
            referencedColumns: ["scan_id"]
          },
          {
            foreignKeyName: "scanner_security_events_scan_id_fkey"
            columns: ["scan_id"]
            isOneToOne: false
            referencedRelation: "scans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scanner_security_events_scanner_id_fkey"
            columns: ["scanner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scanner_share_logs: {
        Row: {
          action: string
          actor_id: string | null
          code_id: string | null
          created_at: string
          device_id: string | null
          event_id: string
          id: string
          metadata: Json
        }
        Insert: {
          action: string
          actor_id?: string | null
          code_id?: string | null
          created_at?: string
          device_id?: string | null
          event_id: string
          id?: string
          metadata?: Json
        }
        Update: {
          action?: string
          actor_id?: string | null
          code_id?: string | null
          created_at?: string
          device_id?: string | null
          event_id?: string
          id?: string
          metadata?: Json
        }
        Relationships: [
          {
            foreignKeyName: "scanner_share_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scanner_share_logs_code_id_fkey"
            columns: ["code_id"]
            isOneToOne: false
            referencedRelation: "event_scanner_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scanner_share_logs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      scanner_team_members: {
        Row: {
          created_at: string
          display_name: string | null
          event_id: string
          id: string
          is_active: boolean
          team_role: Database["public"]["Enums"]["scanner_team_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          event_id: string
          id?: string
          is_active?: boolean
          team_role?: Database["public"]["Enums"]["scanner_team_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          event_id?: string
          id?: string
          is_active?: boolean
          team_role?: Database["public"]["Enums"]["scanner_team_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scanner_team_members_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scanner_team_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scanner_temporary_sessions: {
        Row: {
          activation_code_id: string | null
          allowed_gates:
            | Database["public"]["Enums"]["scanner_gate_code"][]
            | null
          app_version: string | null
          approval_status: Database["public"]["Enums"]["scanner_session_approval_status"]
          approved_at: string | null
          approved_by: string | null
          created_at: string
          device_fingerprint: string | null
          device_id: string
          device_label: string | null
          ended_at: string | null
          event_id: string
          expires_at: string
          gate_code: Database["public"]["Enums"]["scanner_gate_code"]
          id: string
          is_active: boolean
          last_scan_at: string | null
          rejected_at: string | null
          scan_level: Database["public"]["Enums"]["scanner_access_level"] | null
          session_token: string
        }
        Insert: {
          activation_code_id?: string | null
          allowed_gates?:
            | Database["public"]["Enums"]["scanner_gate_code"][]
            | null
          app_version?: string | null
          approval_status?: Database["public"]["Enums"]["scanner_session_approval_status"]
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          device_fingerprint?: string | null
          device_id: string
          device_label?: string | null
          ended_at?: string | null
          event_id: string
          expires_at: string
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"]
          id?: string
          is_active?: boolean
          last_scan_at?: string | null
          rejected_at?: string | null
          scan_level?:
            | Database["public"]["Enums"]["scanner_access_level"]
            | null
          session_token: string
        }
        Update: {
          activation_code_id?: string | null
          allowed_gates?:
            | Database["public"]["Enums"]["scanner_gate_code"][]
            | null
          app_version?: string | null
          approval_status?: Database["public"]["Enums"]["scanner_session_approval_status"]
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          device_fingerprint?: string | null
          device_id?: string
          device_label?: string | null
          ended_at?: string | null
          event_id?: string
          expires_at?: string
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"]
          id?: string
          is_active?: boolean
          last_scan_at?: string | null
          rejected_at?: string | null
          scan_level?:
            | Database["public"]["Enums"]["scanner_access_level"]
            | null
          session_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "scanner_temporary_sessions_activation_code_id_fkey"
            columns: ["activation_code_id"]
            isOneToOne: false
            referencedRelation: "event_scanner_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scanner_temporary_sessions_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scanner_temporary_sessions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      scanner_zone_access: {
        Row: {
          allowed_gates: Database["public"]["Enums"]["scanner_gate_code"][]
          label: string
          scan_level: Database["public"]["Enums"]["scanner_access_level"]
        }
        Insert: {
          allowed_gates: Database["public"]["Enums"]["scanner_gate_code"][]
          label: string
          scan_level: Database["public"]["Enums"]["scanner_access_level"]
        }
        Update: {
          allowed_gates?: Database["public"]["Enums"]["scanner_gate_code"][]
          label?: string
          scan_level?: Database["public"]["Enums"]["scanner_access_level"]
        }
        Relationships: []
      }
      scans: {
        Row: {
          access_id: string | null
          access_type_label: string | null
          denial_reason:
            | Database["public"]["Enums"]["scanner_denial_reason"]
            | null
          device_id: string | null
          event_id: string
          gate_code: Database["public"]["Enums"]["scanner_gate_code"] | null
          guest_first_name: string | null
          guest_last_name: string | null
          id: string
          ip_address: unknown
          metadata: Json | null
          pass_kind: string | null
          pass_reference: string
          result: Database["public"]["Enums"]["scan_result"]
          scanned_at: string
          scanner_id: string
        }
        Insert: {
          access_id?: string | null
          access_type_label?: string | null
          denial_reason?:
            | Database["public"]["Enums"]["scanner_denial_reason"]
            | null
          device_id?: string | null
          event_id: string
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"] | null
          guest_first_name?: string | null
          guest_last_name?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          pass_kind?: string | null
          pass_reference: string
          result: Database["public"]["Enums"]["scan_result"]
          scanned_at?: string
          scanner_id: string
        }
        Update: {
          access_id?: string | null
          access_type_label?: string | null
          denial_reason?:
            | Database["public"]["Enums"]["scanner_denial_reason"]
            | null
          device_id?: string | null
          event_id?: string
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"] | null
          guest_first_name?: string | null
          guest_last_name?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          pass_kind?: string | null
          pass_reference?: string
          result?: Database["public"]["Enums"]["scan_result"]
          scanned_at?: string
          scanner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scans_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scans_scanner_id_fkey"
            columns: ["scanner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          created_at: string
          created_by: string | null
          email: string | null
          event_id: string
          expires_at: string
          id: string
          invite_code: string
          invite_link: string
          invite_token: string
          member_id: string
          phone: string | null
        }
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          event_id: string
          expires_at: string
          id?: string
          invite_code: string
          invite_link: string
          invite_token: string
          member_id: string
          phone?: string | null
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          event_id?: string
          expires_at?: string
          id?: string
          invite_code?: string
          invite_link?: string
          invite_token?: string
          member_id?: string
          phone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_invitations_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_invitations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_invitations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_invitations_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "team_members"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_permissions: {
        Row: {
          created_at: string
          event_id: string
          granted_by: string | null
          id: string
          permission: string
          staff_id: string | null
        }
        Insert: {
          created_at?: string
          event_id: string
          granted_by?: string | null
          id?: string
          permission: string
          staff_id?: string | null
        }
        Update: {
          created_at?: string
          event_id?: string
          granted_by?: string | null
          id?: string
          permission?: string
          staff_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_permissions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_permissions_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_permissions_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "event_staff"
            referencedColumns: ["id"]
          },
        ]
      }
      team_announcements: {
        Row: {
          body: string
          created_by: string | null
          event_id: string
          expires_at: string | null
          id: string
          priority: Database["public"]["Enums"]["team_announcement_priority"]
          published_at: string
          target_missions: Database["public"]["Enums"]["team_mission"][] | null
          target_team_codes: string[] | null
          title: string
        }
        Insert: {
          body: string
          created_by?: string | null
          event_id: string
          expires_at?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["team_announcement_priority"]
          published_at?: string
          target_missions?: Database["public"]["Enums"]["team_mission"][] | null
          target_team_codes?: string[] | null
          title: string
        }
        Update: {
          body?: string
          created_by?: string | null
          event_id?: string
          expires_at?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["team_announcement_priority"]
          published_at?: string
          target_missions?: Database["public"]["Enums"]["team_mission"][] | null
          target_team_codes?: string[] | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_announcements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_announcements_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      team_attendance: {
        Row: {
          action: Database["public"]["Enums"]["team_attendance_action"]
          created_at: string
          device_id: string | null
          event_id: string
          id: string
          member_id: string
          notes: string | null
          recorded_by: string | null
          zone_code: Database["public"]["Enums"]["pass_zone_code"] | null
        }
        Insert: {
          action: Database["public"]["Enums"]["team_attendance_action"]
          created_at?: string
          device_id?: string | null
          event_id: string
          id?: string
          member_id: string
          notes?: string | null
          recorded_by?: string | null
          zone_code?: Database["public"]["Enums"]["pass_zone_code"] | null
        }
        Update: {
          action?: Database["public"]["Enums"]["team_attendance_action"]
          created_at?: string
          device_id?: string | null
          event_id?: string
          id?: string
          member_id?: string
          notes?: string | null
          recorded_by?: string | null
          zone_code?: Database["public"]["Enums"]["pass_zone_code"] | null
        }
        Relationships: [
          {
            foreignKeyName: "team_attendance_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_attendance_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "team_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_attendance_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      team_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          event_id: string
          id: string
          member_id: string | null
          payload: Json
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          event_id: string
          id?: string
          member_id?: string | null
          payload?: Json
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          event_id?: string
          id?: string
          member_id?: string | null
          payload?: Json
        }
        Relationships: [
          {
            foreignKeyName: "team_audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_audit_logs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_audit_logs_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "team_members"
            referencedColumns: ["id"]
          },
        ]
      }
      team_badges: {
        Row: {
          badge_reference: string
          event_id: string
          expires_at: string | null
          holder_name: string
          id: string
          is_active: boolean
          issued_at: string
          member_id: string
          mission_label: string
          photo_url: string | null
          qr_payload: string
          signature: string
          zone_label: string | null
        }
        Insert: {
          badge_reference: string
          event_id: string
          expires_at?: string | null
          holder_name: string
          id?: string
          is_active?: boolean
          issued_at?: string
          member_id: string
          mission_label: string
          photo_url?: string | null
          qr_payload: string
          signature: string
          zone_label?: string | null
        }
        Update: {
          badge_reference?: string
          event_id?: string
          expires_at?: string | null
          holder_name?: string
          id?: string
          is_active?: boolean
          issued_at?: string
          member_id?: string
          mission_label?: string
          photo_url?: string | null
          qr_payload?: string
          signature?: string
          zone_label?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "team_badges_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_badges_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "team_members"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          activated_at: string | null
          created_at: string
          event_id: string
          id: string
          last_seen_at: string | null
          member_status: Database["public"]["Enums"]["team_member_status"]
          mission: Database["public"]["Enums"]["team_mission"]
          notes: string | null
          photo_url: string | null
          staff_id: string
          supervisor_id: string | null
          team_id: string | null
          updated_at: string
          zone_access: Database["public"]["Enums"]["pass_zone_code"][]
        }
        Insert: {
          activated_at?: string | null
          created_at?: string
          event_id: string
          id?: string
          last_seen_at?: string | null
          member_status?: Database["public"]["Enums"]["team_member_status"]
          mission?: Database["public"]["Enums"]["team_mission"]
          notes?: string | null
          photo_url?: string | null
          staff_id: string
          supervisor_id?: string | null
          team_id?: string | null
          updated_at?: string
          zone_access?: Database["public"]["Enums"]["pass_zone_code"][]
        }
        Update: {
          activated_at?: string | null
          created_at?: string
          event_id?: string
          id?: string
          last_seen_at?: string | null
          member_status?: Database["public"]["Enums"]["team_member_status"]
          mission?: Database["public"]["Enums"]["team_mission"]
          notes?: string | null
          photo_url?: string | null
          staff_id?: string
          supervisor_id?: string | null
          team_id?: string | null
          updated_at?: string
          zone_access?: Database["public"]["Enums"]["pass_zone_code"][]
        }
        Relationships: [
          {
            foreignKeyName: "team_members_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: true
            referencedRelation: "event_staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "team_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "event_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_permissions: {
        Row: {
          category: string
          label: string
          permission: string
        }
        Insert: {
          category?: string
          label: string
          permission: string
        }
        Update: {
          category?: string
          label?: string
          permission?: string
        }
        Relationships: []
      }
      team_roles: {
        Row: {
          color: string | null
          default_permissions: string[]
          default_zones: Database["public"]["Enums"]["pass_zone_code"][]
          icon: string | null
          label: string
          mission: Database["public"]["Enums"]["team_mission"]
          team_code: string
        }
        Insert: {
          color?: string | null
          default_permissions?: string[]
          default_zones?: Database["public"]["Enums"]["pass_zone_code"][]
          icon?: string | null
          label: string
          mission: Database["public"]["Enums"]["team_mission"]
          team_code: string
        }
        Update: {
          color?: string | null
          default_permissions?: string[]
          default_zones?: Database["public"]["Enums"]["pass_zone_code"][]
          icon?: string | null
          label?: string
          mission?: Database["public"]["Enums"]["team_mission"]
          team_code?: string
        }
        Relationships: []
      }
      team_shifts: {
        Row: {
          created_at: string
          created_by: string | null
          ends_at: string
          event_id: string
          id: string
          member_id: string
          notes: string | null
          post_label: string
          starts_at: string
          supervisor_id: string | null
          zone_code: Database["public"]["Enums"]["pass_zone_code"] | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          ends_at: string
          event_id: string
          id?: string
          member_id: string
          notes?: string | null
          post_label: string
          starts_at: string
          supervisor_id?: string | null
          zone_code?: Database["public"]["Enums"]["pass_zone_code"] | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          ends_at?: string
          event_id?: string
          id?: string
          member_id?: string
          notes?: string | null
          post_label?: string
          starts_at?: string
          supervisor_id?: string | null
          zone_code?: Database["public"]["Enums"]["pass_zone_code"] | null
        }
        Relationships: [
          {
            foreignKeyName: "team_shifts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_shifts_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_shifts_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "team_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_shifts_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "team_members"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_designs: {
        Row: {
          created_at: string
          design_spec: Json
          event_id: string
          id: string
          ticket_tier: Database["public"]["Enums"]["ticket_tier_design"]
          variant_id: string
        }
        Insert: {
          created_at?: string
          design_spec?: Json
          event_id: string
          id?: string
          ticket_tier: Database["public"]["Enums"]["ticket_tier_design"]
          variant_id: string
        }
        Update: {
          created_at?: string
          design_spec?: Json
          event_id?: string
          id?: string
          ticket_tier?: Database["public"]["Enums"]["ticket_tier_design"]
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_designs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_designs_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "creative_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_distribution_log: {
        Row: {
          channel: string
          created_at: string
          distributed_by: string | null
          event_id: string
          id: string
          metadata: Json | null
          ticket_id: string
        }
        Insert: {
          channel: string
          created_at?: string
          distributed_by?: string | null
          event_id: string
          id?: string
          metadata?: Json | null
          ticket_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          distributed_by?: string | null
          event_id?: string
          id?: string
          metadata?: Json | null
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_distribution_log_distributed_by_fkey"
            columns: ["distributed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_distribution_log_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_distribution_log_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_types: {
        Row: {
          benefits: Json
          code: string | null
          commission_fcfa: number | null
          conditions: string | null
          created_at: string
          currency: string
          description: string | null
          entries_allowed: number | null
          event_id: string
          id: string
          is_active: boolean
          name: string
          organizer_net_fcfa: number | null
          price_cents: number
          product_kind: string
          quantity: number | null
          sale_ends_at: string | null
          sale_starts_at: string | null
          sold_count: number
          sort_order: number
          ticketing_status: Database["public"]["Enums"]["ticketing_status"]
          updated_at: string
          valid_from: string | null
          valid_until: string | null
        }
        Insert: {
          benefits?: Json
          code?: string | null
          commission_fcfa?: number | null
          conditions?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          entries_allowed?: number | null
          event_id: string
          id?: string
          is_active?: boolean
          name: string
          organizer_net_fcfa?: number | null
          price_cents?: number
          product_kind?: string
          quantity?: number | null
          sale_ends_at?: string | null
          sale_starts_at?: string | null
          sold_count?: number
          sort_order?: number
          ticketing_status?: Database["public"]["Enums"]["ticketing_status"]
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          benefits?: Json
          code?: string | null
          commission_fcfa?: number | null
          conditions?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          entries_allowed?: number | null
          event_id?: string
          id?: string
          is_active?: boolean
          name?: string
          organizer_net_fcfa?: number | null
          price_cents?: number
          product_kind?: string
          quantity?: number | null
          sale_ends_at?: string | null
          sale_starts_at?: string | null
          sold_count?: number
          sort_order?: number
          ticketing_status?: Database["public"]["Enums"]["ticketing_status"]
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ticket_types_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      tickets: {
        Row: {
          access_token: string | null
          buyer_email: string | null
          buyer_first_name: string | null
          buyer_last_name: string | null
          buyer_phone: string | null
          claimed: boolean
          claimed_at: string | null
          claimed_by: string | null
          created_at: string
          event_id: string
          id: string
          owner_id: string | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          purchased_at: string | null
          qr_payload: string
          scanned_at: string | null
          status: string
          ticket_type_id: string
          transaction_id: string | null
          unique_code: string | null
          user_id: string | null
        }
        Insert: {
          access_token?: string | null
          buyer_email?: string | null
          buyer_first_name?: string | null
          buyer_last_name?: string | null
          buyer_phone?: string | null
          claimed?: boolean
          claimed_at?: string | null
          claimed_by?: string | null
          created_at?: string
          event_id: string
          id?: string
          owner_id?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          purchased_at?: string | null
          qr_payload: string
          scanned_at?: string | null
          status?: string
          ticket_type_id: string
          transaction_id?: string | null
          unique_code?: string | null
          user_id?: string | null
        }
        Update: {
          access_token?: string | null
          buyer_email?: string | null
          buyer_first_name?: string | null
          buyer_last_name?: string | null
          buyer_phone?: string | null
          claimed?: boolean
          claimed_at?: string | null
          claimed_by?: string | null
          created_at?: string
          event_id?: string
          id?: string
          owner_id?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          purchased_at?: string | null
          qr_payload?: string
          scanned_at?: string | null
          status?: string
          ticket_type_id?: string
          transaction_id?: string | null
          unique_code?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tickets_claimed_by_fkey"
            columns: ["claimed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_ticket_type_id_fkey"
            columns: ["ticket_type_id"]
            isOneToOne: false
            referencedRelation: "ticket_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount_cents: number
          buyer_email: string | null
          buyer_name: string | null
          buyer_phone: string | null
          commission_fcfa: number
          created_at: string
          currency: string
          event_id: string
          frozen_at: string | null
          gross_fcfa: number | null
          id: string
          organizer_net_fcfa: number
          partner_commission_fcfa: number
          payment_status: Database["public"]["Enums"]["payment_status"]
          provider: string | null
          provider_ref: string | null
          quantity: number
          reference_code: string | null
          status: string
          ticket_token: string | null
          ticket_type_id: string | null
          universe: Database["public"]["Enums"]["finance_universe"] | null
          user_id: string | null
        }
        Insert: {
          amount_cents: number
          buyer_email?: string | null
          buyer_name?: string | null
          buyer_phone?: string | null
          commission_fcfa?: number
          created_at?: string
          currency?: string
          event_id: string
          frozen_at?: string | null
          gross_fcfa?: number | null
          id?: string
          organizer_net_fcfa?: number
          partner_commission_fcfa?: number
          payment_status?: Database["public"]["Enums"]["payment_status"]
          provider?: string | null
          provider_ref?: string | null
          quantity?: number
          reference_code?: string | null
          status?: string
          ticket_token?: string | null
          ticket_type_id?: string | null
          universe?: Database["public"]["Enums"]["finance_universe"] | null
          user_id?: string | null
        }
        Update: {
          amount_cents?: number
          buyer_email?: string | null
          buyer_name?: string | null
          buyer_phone?: string | null
          commission_fcfa?: number
          created_at?: string
          currency?: string
          event_id?: string
          frozen_at?: string | null
          gross_fcfa?: number | null
          id?: string
          organizer_net_fcfa?: number
          partner_commission_fcfa?: number
          payment_status?: Database["public"]["Enums"]["payment_status"]
          provider?: string | null
          provider_ref?: string | null
          quantity?: number
          reference_code?: string | null
          status?: string
          ticket_token?: string | null
          ticket_type_id?: string | null
          universe?: Database["public"]["Enums"]["finance_universe"] | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_ticket_type_id_fkey"
            columns: ["ticket_type_id"]
            isOneToOne: false
            referencedRelation: "ticket_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      universal_passes: {
        Row: {
          access_type_label: string | null
          created_at: string
          entry_count: number
          event_id: string
          expires_at: string | null
          holder_email: string | null
          holder_name: string | null
          holder_phone: string | null
          id: string
          issued_at: string
          max_entries: number
          metadata: Json
          pass_type: Database["public"]["Enums"]["universal_pass_type"]
          qr_payload: string
          reference: string
          signature: string
          source_id: string | null
          source_kind: string | null
          status: Database["public"]["Enums"]["universal_pass_status"]
          updated_at: string
          zone_access: Database["public"]["Enums"]["pass_zone_code"][]
        }
        Insert: {
          access_type_label?: string | null
          created_at?: string
          entry_count?: number
          event_id: string
          expires_at?: string | null
          holder_email?: string | null
          holder_name?: string | null
          holder_phone?: string | null
          id?: string
          issued_at?: string
          max_entries?: number
          metadata?: Json
          pass_type?: Database["public"]["Enums"]["universal_pass_type"]
          qr_payload: string
          reference: string
          signature: string
          source_id?: string | null
          source_kind?: string | null
          status?: Database["public"]["Enums"]["universal_pass_status"]
          updated_at?: string
          zone_access?: Database["public"]["Enums"]["pass_zone_code"][]
        }
        Update: {
          access_type_label?: string | null
          created_at?: string
          entry_count?: number
          event_id?: string
          expires_at?: string | null
          holder_email?: string | null
          holder_name?: string | null
          holder_phone?: string | null
          id?: string
          issued_at?: string
          max_entries?: number
          metadata?: Json
          pass_type?: Database["public"]["Enums"]["universal_pass_type"]
          qr_payload?: string
          reference?: string
          signature?: string
          source_id?: string | null
          source_kind?: string | null
          status?: Database["public"]["Enums"]["universal_pass_status"]
          updated_at?: string
          zone_access?: Database["public"]["Enums"]["pass_zone_code"][]
        }
        Relationships: [
          {
            foreignKeyName: "universal_passes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      user_activity_log: {
        Row: {
          action: string
          category: string
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          metadata: Json
          user_id: string
        }
        Insert: {
          action: string
          category: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          metadata?: Json
          user_id: string
        }
        Update: {
          action?: string
          category?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          metadata?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_activity_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_notifications: {
        Row: {
          body: string | null
          created_at: string
          event_id: string | null
          id: string
          metadata: Json
          notification_type: string
          read_at: string | null
          title: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          event_id?: string | null
          id?: string
          metadata?: Json
          notification_type: string
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          event_id?: string | null
          id?: string
          metadata?: Json
          notification_type?: string
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_notifications_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          granted_by: string | null
          id: string
          is_active: boolean
          role: Database["public"]["Enums"]["user_role"]
          source: string
          user_id: string
        }
        Insert: {
          created_at?: string
          granted_by?: string | null
          id?: string
          is_active?: boolean
          role: Database["public"]["Enums"]["user_role"]
          source?: string
          user_id: string
        }
        Update: {
          created_at?: string
          granted_by?: string | null
          id?: string
          is_active?: boolean
          role?: Database["public"]["Enums"]["user_role"]
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_activity_logs: {
        Row: {
          access_id: string | null
          activity_kind: Database["public"]["Enums"]["wallet_activity_kind"]
          created_at: string
          event_id: string | null
          id: string
          metadata: Json
          user_id: string
        }
        Insert: {
          access_id?: string | null
          activity_kind: Database["public"]["Enums"]["wallet_activity_kind"]
          created_at?: string
          event_id?: string | null
          id?: string
          metadata?: Json
          user_id: string
        }
        Update: {
          access_id?: string | null
          activity_kind?: Database["public"]["Enums"]["wallet_activity_kind"]
          created_at?: string
          event_id?: string | null
          id?: string
          metadata?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_activity_logs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_activity_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_download_logs: {
        Row: {
          access_id: string
          created_at: string
          download_kind: string
          id: string
          metadata: Json
          user_id: string
        }
        Insert: {
          access_id: string
          created_at?: string
          download_kind: string
          id?: string
          metadata?: Json
          user_id: string
        }
        Update: {
          access_id?: string
          created_at?: string
          download_kind?: string
          id?: string
          metadata?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_download_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_events: {
        Row: {
          created_at: string
          event_id: string
          id: string
          last_activity_at: string | null
          next_pass_at: string | null
          pass_count: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          last_activity_at?: string | null
          next_pass_at?: string | null
          pass_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          last_activity_at?: string | null
          next_pass_at?: string | null
          pass_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_events_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_notification_queue: {
        Row: {
          access_id: string | null
          id: string
          kind: Database["public"]["Enums"]["wallet_notification_kind"]
          payload: Json | null
          scheduled_at: string
          sent_at: string | null
          user_id: string | null
        }
        Insert: {
          access_id?: string | null
          id?: string
          kind: Database["public"]["Enums"]["wallet_notification_kind"]
          payload?: Json | null
          scheduled_at?: string
          sent_at?: string | null
          user_id?: string | null
        }
        Update: {
          access_id?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["wallet_notification_kind"]
          payload?: Json | null
          scheduled_at?: string
          sent_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wallet_notification_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_pass_artifacts: {
        Row: {
          access_id: string
          artifact_url: string | null
          created_at: string
          id: string
          platform: string
          user_id: string | null
        }
        Insert: {
          access_id: string
          artifact_url?: string | null
          created_at?: string
          id?: string
          platform: string
          user_id?: string | null
        }
        Update: {
          access_id?: string
          artifact_url?: string | null
          created_at?: string
          id?: string
          platform?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wallet_pass_artifacts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_passes: {
        Row: {
          created_at: string
          event_id: string
          id: string
          pass_type: Database["public"]["Enums"]["wallet_pass_type"]
          qr_payload: string
          reference_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          pass_type: Database["public"]["Enums"]["wallet_pass_type"]
          qr_payload: string
          reference_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          pass_type?: Database["public"]["Enums"]["wallet_pass_type"]
          qr_payload?: string
          reference_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_passes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_passes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_reconciliation_runs: {
        Row: {
          created_at: string
          email: string | null
          id: string
          invitations_linked: number
          phone: string | null
          tickets_linked: number
          user_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          invitations_linked?: number
          phone?: string | null
          tickets_linked?: number
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          invitations_linked?: number
          phone?: string | null
          tickets_linked?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_reconciliation_runs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_share_logs: {
        Row: {
          access_id: string
          created_at: string
          id: string
          metadata: Json
          share_channel: string
          user_id: string
        }
        Insert: {
          access_id: string
          created_at?: string
          id?: string
          metadata?: Json
          share_channel?: string
          user_id: string
        }
        Update: {
          access_id?: string
          created_at?: string
          id?: string
          metadata?: Json
          share_channel?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_share_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      webhook_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          last_error: string | null
          payload: Json
          payment_attempt_id: string | null
          processed_at: string | null
          processing_status: Database["public"]["Enums"]["webhook_processing_status"]
          provider_event_id: string
          provider_id: string
          retry_count: number
        }
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          last_error?: string | null
          payload?: Json
          payment_attempt_id?: string | null
          processed_at?: string | null
          processing_status?: Database["public"]["Enums"]["webhook_processing_status"]
          provider_event_id: string
          provider_id: string
          retry_count?: number
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          last_error?: string | null
          payload?: Json
          payment_attempt_id?: string | null
          processed_at?: string | null
          processing_status?: Database["public"]["Enums"]["webhook_processing_status"]
          provider_event_id?: string
          provider_id?: string
          retry_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "webhook_events_payment_attempt_id_fkey"
            columns: ["payment_attempt_id"]
            isOneToOne: false
            referencedRelation: "payment_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webhook_events_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "payment_providers"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      partner_clicks: {
        Row: {
          campaign_code: string | null
          campaign_id: string | null
          click_id: string | null
          created_at: string | null
          event_id: string | null
          metadata: Json | null
          partner_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_campaigns_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_campaigns_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_profiles"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_campaigns_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_wallets"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_campaigns_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_conversions: {
        Row: {
          campaign_id: string | null
          commission_fcfa: number | null
          conversion_id: string | null
          converted_at: string | null
          event_id: string | null
          partner_id: string | null
          reference_id: string | null
          reference_type: string | null
          transaction_id: string | null
          universe: Database["public"]["Enums"]["partner_universe"] | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_campaigns_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_commission_ledger_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "partner_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_commission_ledger_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "partner_clicks"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "partner_commission_ledger_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_profiles"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_commission_ledger_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_wallets"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_commission_ledger_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_commission_ledger_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_profiles: {
        Row: {
          commission_rate: number | null
          created_at: string | null
          display_id: string | null
          partner_code: string | null
          partner_id: string | null
          status: boolean | null
          user_id: string | null
        }
        Insert: {
          commission_rate?: number | null
          created_at?: string | null
          display_id?: never
          partner_code?: string | null
          partner_id?: string | null
          status?: boolean | null
          user_id?: string | null
        }
        Update: {
          commission_rate?: number | null
          created_at?: string | null
          display_id?: never
          partner_code?: string | null
          partner_id?: string | null
          status?: boolean | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partners_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_wallets: {
        Row: {
          earned_fcfa: number | null
          partner_id: string | null
          pending_fcfa: number | null
          user_id: string | null
          withdrawn_fcfa: number | null
        }
        Insert: {
          earned_fcfa?: never
          partner_id?: string | null
          pending_fcfa?: never
          user_id?: string | null
          withdrawn_fcfa?: never
        }
        Update: {
          earned_fcfa?: never
          partner_id?: string | null
          pending_fcfa?: never
          user_id?: string | null
          withdrawn_fcfa?: never
        }
        Relationships: [
          {
            foreignKeyName: "partners_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scan_events: {
        Row: {
          access_id: string | null
          created_at: string | null
          denial_reason:
            | Database["public"]["Enums"]["scanner_denial_reason"]
            | null
          event_id: string | null
          gate_code: Database["public"]["Enums"]["scanner_gate_code"] | null
          id: string | null
          scanner_id: string | null
          validation_status: string | null
        }
        Insert: {
          access_id?: string | null
          created_at?: string | null
          denial_reason?:
            | Database["public"]["Enums"]["scanner_denial_reason"]
            | null
          event_id?: string | null
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"] | null
          id?: string | null
          scanner_id?: string | null
          validation_status?: string | null
        }
        Update: {
          access_id?: string | null
          created_at?: string | null
          denial_reason?:
            | Database["public"]["Enums"]["scanner_denial_reason"]
            | null
          event_id?: string | null
          gate_code?: Database["public"]["Enums"]["scanner_gate_code"] | null
          id?: string | null
          scanner_id?: string | null
          validation_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scanner_audit_log_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scanner_audit_log_scanner_id_fkey"
            columns: ["scanner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scan_logs: {
        Row: {
          access_id: string | null
          access_type_label: string | null
          denial_reason:
            | Database["public"]["Enums"]["scanner_denial_reason"]
            | null
          device_id: string | null
          event_id: string | null
          gate: Database["public"]["Enums"]["scanner_gate_code"] | null
          guest_first_name: string | null
          guest_last_name: string | null
          metadata: Json | null
          pass_kind: string | null
          pass_reference: string | null
          scan_id: string | null
          scanner_user_id: string | null
          status: Database["public"]["Enums"]["scan_result"] | null
          timestamp: string | null
        }
        Insert: {
          access_id?: string | null
          access_type_label?: string | null
          denial_reason?:
            | Database["public"]["Enums"]["scanner_denial_reason"]
            | null
          device_id?: string | null
          event_id?: string | null
          gate?: Database["public"]["Enums"]["scanner_gate_code"] | null
          guest_first_name?: string | null
          guest_last_name?: string | null
          metadata?: Json | null
          pass_kind?: string | null
          pass_reference?: string | null
          scan_id?: string | null
          scanner_user_id?: string | null
          status?: Database["public"]["Enums"]["scan_result"] | null
          timestamp?: string | null
        }
        Update: {
          access_id?: string | null
          access_type_label?: string | null
          denial_reason?:
            | Database["public"]["Enums"]["scanner_denial_reason"]
            | null
          device_id?: string | null
          event_id?: string | null
          gate?: Database["public"]["Enums"]["scanner_gate_code"] | null
          guest_first_name?: string | null
          guest_last_name?: string | null
          metadata?: Json | null
          pass_kind?: string | null
          pass_reference?: string | null
          scan_id?: string | null
          scanner_user_id?: string | null
          status?: Database["public"]["Enums"]["scan_result"] | null
          timestamp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scans_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scans_scanner_id_fkey"
            columns: ["scanner_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scanner_devices: {
        Row: {
          device_id: string | null
          id: string | null
          label: string | null
          last_seen_at: string | null
          metadata: Json | null
          scanner_user_id: string | null
        }
        Insert: {
          device_id?: string | null
          id?: string | null
          label?: string | null
          last_seen_at?: string | null
          metadata?: Json | null
          scanner_user_id?: string | null
        }
        Update: {
          device_id?: string | null
          id?: string | null
          label?: string | null
          last_seen_at?: string | null
          metadata?: Json | null
          scanner_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scan_devices_scanner_user_id_fkey"
            columns: ["scanner_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_access_unified: {
        Row: {
          access_code: string | null
          access_id: string | null
          access_type: string | null
          claimed: boolean | null
          claimed_at: string | null
          claimed_by: string | null
          created_at: string | null
          email: string | null
          event_id: string | null
          event_location: string | null
          event_starts_at: string | null
          event_title: string | null
          holder_name: string | null
          pass_kind: string | null
          phone: string | null
          public_token: string | null
          qr_code: string | null
          status: Database["public"]["Enums"]["invora_access_status"] | null
          universe: Database["public"]["Enums"]["invora_access_universe"] | null
          user_id: string | null
        }
        Relationships: []
      }
      withdrawal_history: {
        Row: {
          amount_fcfa: number | null
          id: string | null
          metadata: Json | null
          partner_id: string | null
          processed_at: string | null
          requested_at: string | null
          status:
            | Database["public"]["Enums"]["partner_withdrawal_status"]
            | null
        }
        Insert: {
          amount_fcfa?: number | null
          id?: string | null
          metadata?: Json | null
          partner_id?: string | null
          processed_at?: string | null
          requested_at?: string | null
          status?:
            | Database["public"]["Enums"]["partner_withdrawal_status"]
            | null
        }
        Update: {
          amount_fcfa?: number | null
          id?: string | null
          metadata?: Json | null
          partner_id?: string | null
          processed_at?: string | null
          requested_at?: string | null
          status?:
            | Database["public"]["Enums"]["partner_withdrawal_status"]
            | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_withdrawal_requests_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_profiles"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_withdrawal_requests_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_wallets"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "partner_withdrawal_requests_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      _complete_ticket_payment_internal: {
        Args: { p_transaction_id: string }
        Returns: {
          access_token: string | null
          buyer_email: string | null
          buyer_first_name: string | null
          buyer_last_name: string | null
          buyer_phone: string | null
          claimed: boolean
          claimed_at: string | null
          claimed_by: string | null
          created_at: string
          event_id: string
          id: string
          owner_id: string | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          purchased_at: string | null
          qr_payload: string
          scanned_at: string | null
          status: string
          ticket_type_id: string
          transaction_id: string | null
          unique_code: string | null
          user_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "tickets"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      _credit_used_for_user: { Args: { p_user_id: string }; Returns: number }
      _partner_campaign_code: {
        Args: { p_event_id: string; p_partner_code: string }
        Returns: string
      }
      _resolve_inviter_event_id: {
        Args: { p_event_key: string }
        Returns: string
      }
      _support_ticket_reference: { Args: never; Returns: string }
      activate_collaborator_invite: {
        Args: { p_invite_token: string }
        Returns: Json
      }
      activate_scanner_temp_session: {
        Args: {
          p_app_version?: string
          p_code: string
          p_device_fingerprint?: string
          p_device_id: string
          p_device_label?: string
        }
        Returns: Json
      }
      activate_team_invite: {
        Args: { p_device_id?: string; p_invite_token: string }
        Returns: Json
      }
      admin_reconcile_paytech_test_payment: {
        Args: { p_ref_command: string }
        Returns: Json
      }
      append_event_activity: {
        Args: {
          p_action_key: string
          p_action_label: string
          p_actor_name?: string
          p_event_id: string
          p_metadata?: Json
        }
        Returns: string
      }
      append_financial_ledger: {
        Args: {
          p_amount_fcfa: number
          p_commission_version?: string
          p_destination: string
          p_entry_type: string
          p_event_id: string
          p_metadata?: Json
          p_pricing_version?: string
          p_source: string
          p_transaction_id: string
          p_user_id: string
        }
        Returns: string
      }
      approve_scanner_session: {
        Args: { p_session_id: string }
        Returns: boolean
      }
      archive_experience: { Args: { p_event_id: string }; Returns: string }
      assert_event_administrator: {
        Args: { p_event_id: string }
        Returns: undefined
      }
      assert_event_collaborator_module: {
        Args: { p_event_id: string; p_module: string; p_user_id?: string }
        Returns: undefined
      }
      assert_event_governance_access: {
        Args: { p_event_id: string; p_module?: string }
        Returns: undefined
      }
      assert_event_scanner_manage: {
        Args: { p_event_id: string }
        Returns: undefined
      }
      assert_event_team_manage: {
        Args: { p_event_id: string }
        Returns: undefined
      }
      assert_permission: { Args: { p_permission: string }; Returns: undefined }
      assert_super_admin: { Args: never; Returns: undefined }
      attribute_partner_vendre_sale: {
        Args: {
          p_campaign_code: string
          p_ticket_price_fcfa?: number
          p_transaction_id: string
        }
        Returns: string
      }
      build_invora_profile_qr: { Args: { p_slug: string }; Returns: string }
      build_universal_qr_payload: {
        Args: { p_event_id: string; p_reference: string; p_signature: string }
        Returns: string
      }
      calculate_inviter_pricing_quote: {
        Args: { p_existing_count?: number; p_quantity: number }
        Returns: Json
      }
      calculate_inviter_unit_price: {
        Args: { p_access_index: number }
        Returns: number
      }
      calculate_invora_commission: {
        Args: { p_price_fcfa: number }
        Returns: {
          commission_fcfa: number
          currency: string
          organizer_net_fcfa: number
          price_fcfa: number
        }[]
      }
      calculate_partner_commission: {
        Args: {
          p_metric: number
          p_universe: Database["public"]["Enums"]["partner_universe"]
        }
        Returns: {
          commission_fcfa: number
          metric: number
          universe: Database["public"]["Enums"]["partner_universe"]
        }[]
      }
      calculate_partner_commission_inviter: {
        Args: { p_access_count: number }
        Returns: number
      }
      calculate_partner_commission_vendre: {
        Args: { p_ticket_price_fcfa: number }
        Returns: number
      }
      calculate_ticket_commission: {
        Args: { p_ticket_price_fcfa: number }
        Returns: Json
      }
      calculate_vendre_commission_breakdown: {
        Args: { p_ticket_price_fcfa: number }
        Returns: Json
      }
      calculate_vendre_pricing_quote: {
        Args: { p_price_fcfa: number; p_quantity?: number }
        Returns: Json
      }
      cancel_pass: {
        Args: { p_pass_id: string; p_reason?: string }
        Returns: boolean
      }
      check_checkout_rate_limit: {
        Args: {
          p_device_id?: string
          p_event_id: string
          p_max_per_device?: number
          p_max_per_phone_event?: number
          p_phone_norm?: string
        }
        Returns: boolean
      }
      check_claim_lookup_rate_limit: {
        Args: {
          p_device_id?: string
          p_event_id: string
          p_max_per_device?: number
          p_max_per_phone_event?: number
          p_phone_norm?: string
        }
        Returns: boolean
      }
      check_otp_rate_limit: {
        Args: {
          p_channel?: Database["public"]["Enums"]["otp_channel"]
          p_device_id?: string
          p_identifier: string
          p_max_fail_per_hour?: number
          p_max_send_per_hour?: number
        }
        Returns: boolean
      }
      claim_access: {
        Args: { p_public_token: string; p_user_id?: string }
        Returns: Json
      }
      claim_invitation: {
        Args: { p_token: string; p_user_id?: string }
        Returns: string
      }
      claim_inviter_guest_access: {
        Args: {
          p_device_id?: string
          p_event_key: string
          p_secret_code: string
          p_whatsapp: string
        }
        Returns: Json
      }
      claim_notification_queue_batch: {
        Args: { p_limit?: number }
        Returns: Json
      }
      claim_ticket: {
        Args: { p_access_token: string; p_user_id?: string }
        Returns: string
      }
      collaborator_hub_modules: {
        Args: { p_role: Database["public"]["Enums"]["collaborator_role_id"] }
        Returns: string[]
      }
      complete_guest_invitation_claim: {
        Args: { p_challenge_id: string; p_device_id?: string }
        Returns: Json
      }
      complete_ticket_payment: {
        Args: { p_transaction_id: string }
        Returns: {
          access_token: string | null
          buyer_email: string | null
          buyer_first_name: string | null
          buyer_last_name: string | null
          buyer_phone: string | null
          claimed: boolean
          claimed_at: string | null
          claimed_by: string | null
          created_at: string
          event_id: string
          id: string
          owner_id: string | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          purchased_at: string | null
          qr_payload: string
          scanned_at: string | null
          status: string
          ticket_type_id: string
          transaction_id: string | null
          unique_code: string | null
          user_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "tickets"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      compute_digital_pass_signature: {
        Args: {
          p_event_id: string
          p_pass_id: string
          p_public_token: string
          p_reference: string
        }
        Returns: string
      }
      compute_passport_totals: { Args: { p_user_id: string }; Returns: Json }
      compute_scanner_code_signature: {
        Args: { p_code: string; p_event_id: string; p_expires_at: string }
        Returns: string
      }
      compute_universal_pass_signature: {
        Args: { p_event_id: string; p_pass_id: string; p_reference: string }
        Returns: string
      }
      confirm_payment_attempt: {
        Args: {
          p_amount_fcfa: number
          p_payment_attempt_id: string
          p_provider_event_id: string
          p_provider_id?: string
          p_provider_ref: string
        }
        Returns: Json
      }
      consume_inviter_credit_on_card_generation: {
        Args: {
          p_event_id: string
          p_invitation_id: string
          p_organizer_id: string
        }
        Returns: boolean
      }
      create_credit_purchase: { Args: { p_pack_id: string }; Returns: Json }
      create_event_scanner_share: {
        Args: {
          p_event_id: string
          p_expires_hours?: number
          p_gate_code?: Database["public"]["Enums"]["scanner_gate_code"]
          p_label?: string
          p_max_sessions?: number
          p_scan_level?: Database["public"]["Enums"]["scanner_access_level"]
        }
        Returns: Json
      }
      create_experience: {
        Args: {
          p_access_types?: Json
          p_capacity?: number
          p_cover_url?: string
          p_creative_category?: string
          p_description?: string
          p_ends_at?: string
          p_location?: string
          p_location_address?: string
          p_location_lat?: number
          p_location_lng?: number
          p_location_place_id?: string
          p_selected_variant?: string
          p_starts_at?: string
          p_title: string
          p_universe: Database["public"]["Enums"]["event_universe"]
          p_visibility: Database["public"]["Enums"]["event_visibility"]
        }
        Returns: string
      }
      create_inviter_checkout: {
        Args: {
          p_event_id: string
          p_provider_id?: string
          p_quantity: number
          p_user_id?: string
        }
        Returns: Json
      }
      create_organizer_payout_request: {
        Args: { p_amount_fcfa: number }
        Returns: string
      }
      create_partner_withdrawal_request: {
        Args: { p_amount_fcfa: number; p_partner_id: string }
        Returns: string
      }
      create_payment_refund: {
        Args: {
          p_amount_fcfa: number
          p_is_partial?: boolean
          p_payment_id: string
          p_reason?: string
          p_requested_by?: string
        }
        Returns: string
      }
      create_team_announcement: {
        Args: {
          p_body: string
          p_event_id: string
          p_priority?: Database["public"]["Enums"]["team_announcement_priority"]
          p_target_missions?: Database["public"]["Enums"]["team_mission"][]
          p_target_team_codes?: string[]
          p_title: string
        }
        Returns: string
      }
      create_ticket_checkout: {
        Args: {
          p_buyer_email?: string
          p_buyer_name: string
          p_buyer_phone: string
          p_event_id: string
          p_quantity: number
          p_ticket_type_id: string
        }
        Returns: string
      }
      current_user_role: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role"]
      }
      deactivate_team_member: {
        Args: { p_member_id: string }
        Returns: boolean
      }
      decline_collaborator_invite: {
        Args: { p_invite_token: string }
        Returns: Json
      }
      delete_draft_experience: {
        Args: { p_event_id: string }
        Returns: boolean
      }
      duplicate_experience: { Args: { p_event_id: string }; Returns: string }
      emit_notification_event: {
        Args: {
          p_actor_user_id?: string
          p_category: Database["public"]["Enums"]["notification_category"]
          p_channels?: Database["public"]["Enums"]["notification_channel"][]
          p_entity_id?: string
          p_entity_type?: string
          p_event_id?: string
          p_kind: string
          p_recipient_email?: string
          p_recipient_phone?: string
          p_recipient_user_id?: string
          p_variables?: Json
        }
        Returns: string
      }
      enqueue_inviter_distributions: {
        Args: {
          p_channels: Database["public"]["Enums"]["distribution_channel"][]
          p_event_id: string
          p_invitation_ids: string[]
        }
        Returns: Json
      }
      enqueue_scanner_offline_scan: {
        Args: {
          p_device_id?: string
          p_event_id: string
          p_gate_code?: Database["public"]["Enums"]["scanner_gate_code"]
          p_pass_reference: string
          p_payload?: Json
        }
        Returns: string
      }
      enqueue_ticket_distribution: {
        Args: { p_access_token: string; p_channel: string; p_user_id?: string }
        Returns: Json
      }
      ensure_auth_profile: { Args: never; Returns: string }
      ensure_event_claim_secret: {
        Args: { p_event_id: string }
        Returns: string
      }
      ensure_event_pass_zones: { Args: { p_event_id: string }; Returns: number }
      ensure_event_scanner_gates: {
        Args: { p_event_id: string }
        Returns: number
      }
      ensure_event_teams: { Args: { p_event_id: string }; Returns: number }
      ensure_invora_id: { Args: { p_user_id?: string }; Returns: Json }
      ensure_partner_campaign: {
        Args: { p_event_id: string; p_partner_id: string }
        Returns: string
      }
      expire_scanner_temp_sessions: { Args: never; Returns: number }
      export_creative_asset: { Args: { p_asset_id: string }; Returns: Json }
      finalize_event_governance: {
        Args: {
          p_collaborators?: Json
          p_event_id: string
          p_management_mode?: string
        }
        Returns: Json
      }
      finalize_notification_dispatch: {
        Args: {
          p_error?: string
          p_provider?: string
          p_provider_message_id?: string
          p_queue_id: string
          p_success: boolean
        }
        Returns: undefined
      }
      freeze_finance_settlement: {
        Args: { p_transaction_id: string }
        Returns: string
      }
      gate_to_pass_zone: {
        Args: { p_gate: Database["public"]["Enums"]["scanner_gate_code"] }
        Returns: Database["public"]["Enums"]["pass_zone_code"]
      }
      gates_for_scan_level: {
        Args: { p_level: Database["public"]["Enums"]["scanner_access_level"] }
        Returns: Database["public"]["Enums"]["scanner_gate_code"][]
      }
      generate_creative_kit: { Args: { p_event_id: string }; Returns: Json }
      generate_creative_variants: {
        Args: { p_event_id: string }
        Returns: Json
      }
      generate_event_claim_secret: { Args: never; Returns: string }
      generate_invora_id: { Args: never; Returns: string }
      generate_profile_slug: {
        Args: { p_base_name: string; p_user_id: string }
        Returns: string
      }
      get_creative_studio: { Args: { p_event_id: string }; Returns: Json }
      get_credit_purchase_status: {
        Args: { p_payment_transaction_id: string }
        Returns: Json
      }
      get_credit_wallet_summary: { Args: never; Returns: Json }
      get_digital_pass_by_reference: {
        Args: { p_device_id?: string; p_reference: string }
        Returns: Json
      }
      get_event_by_slug_or_id: { Args: { p_key: string }; Returns: Json }
      get_event_collaborator_row: {
        Args: { p_event_id: string; p_user_id?: string }
        Returns: {
          created_at: string
          display_name: string
          email: string | null
          event_id: string
          id: string
          invite_token: string
          invited_at: string
          invited_by: string
          phone: string | null
          responded_at: string | null
          role_id: Database["public"]["Enums"]["collaborator_role_id"]
          status: Database["public"]["Enums"]["collaborator_status"]
          updated_at: string
          user_id: string | null
          whatsapp: string | null
        }
        SetofOptions: {
          from: "*"
          to: "event_collaborators"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_event_hub_snapshot: { Args: { p_event_id: string }; Returns: Json }
      get_event_scanner_staff_dashboard: {
        Args: { p_event_id: string }
        Returns: Json
      }
      get_event_team_dashboard: { Args: { p_event_id: string }; Returns: Json }
      get_event_team_org_chart: { Args: { p_event_id: string }; Returns: Json }
      get_finance_report: {
        Args: { p_event_id?: string; p_scope: string }
        Returns: Json
      }
      get_financial_ledger: {
        Args: { p_limit?: number; p_offset?: number; p_scope?: string }
        Returns: Json
      }
      get_guest_access_summary: { Args: { p_device_id: string }; Returns: Json }
      get_invitation_by_token: {
        Args: { p_token: string }
        Returns: {
          access_type_code: string
          claimed: boolean
          event_id: string
          event_location: string
          event_starts_at: string
          event_title: string
          guest_email: string
          guest_first_name: string
          guest_last_name: string
          guest_phone: string
          id: string
          opened_at: string
          qr_payload: string
          status: Database["public"]["Enums"]["invitation_status"]
          token: string
          unique_code: string
        }[]
      }
      get_inviter_event_distribution_stats: {
        Args: { p_event_id: string }
        Returns: Json
      }
      get_my_collaborator_dashboard: {
        Args: { p_event_id?: string }
        Returns: Json
      }
      get_my_team_dashboard: { Args: { p_event_id: string }; Returns: Json }
      get_navigation_for_role: {
        Args: { p_role?: Database["public"]["Enums"]["user_role"] }
        Returns: Json
      }
      get_notification_analytics: {
        Args: { p_days?: number; p_event_id?: string }
        Returns: Json
      }
      get_notification_preferences: { Args: never; Returns: Json }
      get_or_create_partner_for_user: {
        Args: { p_user_id?: string }
        Returns: Json
      }
      get_organizer_balance_summary: {
        Args: { p_organizer_id?: string }
        Returns: Json
      }
      get_organizer_finance_dashboard: {
        Args: { p_organizer_id?: string }
        Returns: Json
      }
      get_partner_dashboard: { Args: { p_user_id?: string }; Returns: Json }
      get_partner_wallet_summary: {
        Args: { p_partner_id: string }
        Returns: Json
      }
      get_pass_history: {
        Args: { p_limit?: number; p_pass_id: string }
        Returns: Json
      }
      get_paytech_credit_admin_dashboard: { Args: never; Returns: Json }
      get_platform_admin_dashboard: { Args: never; Returns: Json }
      get_platform_admin_event_detail: {
        Args: { p_event_id: string }
        Returns: Json
      }
      get_platform_admin_support_dashboard: { Args: never; Returns: Json }
      get_platform_admin_support_ticket_detail: {
        Args: { p_ticket_id: string }
        Returns: Json
      }
      get_platform_admin_user_detail: {
        Args: { p_user_id: string }
        Returns: Json
      }
      get_public_claim_preview: { Args: { p_key: string }; Returns: Json }
      get_public_profile_by_slug: { Args: { p_slug: string }; Returns: Json }
      get_public_ticket_by_token: {
        Args: { p_access_token: string }
        Returns: Json
      }
      get_public_ticketing: {
        Args: { p_event_slug: string }
        Returns: {
          cover_url: string
          description: string
          event_id: string
          location: string
          starts_at: string
          ticketing_status: Database["public"]["Enums"]["ticketing_status"]
          title: string
        }[]
      }
      get_scanner_field_analytics: {
        Args: { p_event_id: string }
        Returns: Json
      }
      get_scanner_history: {
        Args: { p_event_id: string; p_limit?: number }
        Returns: Json
      }
      get_scanner_live_stats: { Args: { p_event_id: string }; Returns: Json }
      get_scanner_session_context: {
        Args: { p_event_id?: string }
        Returns: Json
      }
      get_scanner_temp_session_context: {
        Args: { p_device_id: string; p_session_token: string }
        Returns: Json
      }
      get_team_attendance_history: {
        Args: { p_limit?: number; p_member_id: string }
        Returns: Json
      }
      get_team_badge: { Args: { p_badge_reference: string }; Returns: Json }
      get_tickets_for_payment_attempt: {
        Args: { p_payment_attempt_id: string }
        Returns: Json
      }
      get_tickets_for_transaction: {
        Args: { p_transaction_id: string }
        Returns: Json
      }
      get_universal_profile: { Args: { p_user_id?: string }; Returns: Json }
      get_user_available_roles: {
        Args: { p_user_id?: string }
        Returns: Database["public"]["Enums"]["user_role"][]
      }
      get_user_permissions: { Args: { p_user_id?: string }; Returns: Json }
      get_vendre_ticketing_analytics: {
        Args: { p_event_id: string }
        Returns: Json
      }
      get_wallet_access_analytics: {
        Args: { p_user_id?: string }
        Returns: Json
      }
      get_wallet_activity_timeline: {
        Args: { p_limit?: number; p_user_id?: string }
        Returns: Json
      }
      get_wallet_smart_summary: { Args: { p_user_id?: string }; Returns: Json }
      grant_team_member_permissions: {
        Args: {
          p_event_id: string
          p_mission: Database["public"]["Enums"]["team_mission"]
          p_staff_id: string
        }
        Returns: number
      }
      has_event_role: {
        Args: { p_event_id: string; p_roles: string[] }
        Returns: boolean
      }
      infer_universal_pass_type: {
        Args: { p_access_type_code: string; p_source_kind: string }
        Returns: Database["public"]["Enums"]["universal_pass_type"]
      }
      initiate_vendre_checkout:
        | {
            Args: {
              p_buyer_email?: string
              p_buyer_name: string
              p_buyer_phone: string
              p_event_id: string
              p_provider_id?: string
              p_quantity: number
              p_ticket_type_id: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_buyer_email?: string
              p_buyer_name: string
              p_buyer_phone: string
              p_device_id?: string
              p_event_id: string
              p_provider_id?: string
              p_quantity: number
              p_ticket_type_id: string
            }
            Returns: Json
          }
      invite_event_collaborator: {
        Args: {
          p_display_name: string
          p_email?: string
          p_event_id: string
          p_phone?: string
          p_role_id: Database["public"]["Enums"]["collaborator_role_id"]
          p_whatsapp?: string
        }
        Returns: Json
      }
      invite_team_member: {
        Args: {
          p_display_name?: string
          p_email?: string
          p_event_id: string
          p_mission?: Database["public"]["Enums"]["team_mission"]
          p_phone?: string
          p_supervisor_id?: string
          p_user_id?: string
        }
        Returns: Json
      }
      inviter_next_threshold: {
        Args: { p_after_index: number }
        Returns: number
      }
      inviter_next_tier_hint: {
        Args: { p_next_index: number }
        Returns: string
      }
      inviter_tier_label: { Args: { p_access_index: number }; Returns: string }
      is_event_administrator: {
        Args: { p_event_id: string; p_user_id?: string }
        Returns: boolean
      }
      is_event_organizer: { Args: { p_event_id: string }; Returns: boolean }
      is_super_admin: { Args: { p_user_id?: string }; Returns: boolean }
      issue_pass: {
        Args: {
          p_event_id: string
          p_expires_at?: string
          p_holder_email?: string
          p_holder_name?: string
          p_holder_phone?: string
          p_max_entries?: number
          p_pass_type?: Database["public"]["Enums"]["universal_pass_type"]
          p_zone_access?: Database["public"]["Enums"]["pass_zone_code"][]
        }
        Returns: Json
      }
      link_guest_accesses_to_user: {
        Args: { p_device_id: string; p_user_id?: string }
        Returns: Json
      }
      list_credit_packs: {
        Args: never
        Returns: {
          credits: number
          description: string
          id: string
          label: string
          price_fcfa: number
          sort_order: number
        }[]
      }
      list_credit_purchase_history: {
        Args: { p_limit?: number }
        Returns: {
          amount_fcfa: number
          created_at: string
          credits: number
          currency: string
          id: string
          pack_label: string
          paid_at: string
          payment_method: string
          provider_id: string
          ref_command: string
          status: Database["public"]["Enums"]["credit_payment_status"]
        }[]
      }
      list_credit_transactions: {
        Args: { p_limit?: number }
        Returns: {
          balance_after: number
          created_at: string
          credits: number
          id: string
          metadata: Json
          reference_id: string | null
          reference_type: string | null
          tx_type: Database["public"]["Enums"]["credit_transaction_type"]
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "credit_transactions"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      list_event_activity: {
        Args: { p_event_id: string; p_limit?: number }
        Returns: Json
      }
      list_event_collaborators: { Args: { p_event_id: string }; Returns: Json }
      list_event_scanner_devices: {
        Args: { p_event_id: string }
        Returns: Json
      }
      list_event_scanner_shares: { Args: { p_event_id: string }; Returns: Json }
      list_event_staff: { Args: { p_event_id: string }; Returns: Json }
      list_inviter_card_recoveries: {
        Args: { p_event_id: string; p_limit?: number }
        Returns: Json
      }
      list_organizer_payout_requests: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: Json
      }
      list_partner_media_kit: { Args: { p_event_id: string }; Returns: Json }
      list_partner_withdrawals: {
        Args: { p_partner_id: string }
        Returns: Json
      }
      list_payment_providers: {
        Args: { p_phase?: number }
        Returns: {
          config: Json
          created_at: string
          display_name: string
          id: string
          is_active: boolean
          phase: number
          provider_type: string
          supports_refund: boolean
        }[]
        SetofOptions: {
          from: "*"
          to: "payment_providers"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      list_pending_payouts_admin: { Args: { p_scope?: string }; Returns: Json }
      list_platform_admin_audit_logs: {
        Args: { p_action_filter?: string; p_limit?: number; p_offset?: number }
        Returns: Json
      }
      list_platform_admin_credit_ledger: {
        Args: { p_limit?: number; p_offset?: number; p_user_id?: string }
        Returns: Json
      }
      list_platform_admin_events: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_search?: string
          p_status?: string
        }
        Returns: Json
      }
      list_platform_admin_payments: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_search?: string
          p_status?: string
        }
        Returns: Json
      }
      list_platform_admin_sms: {
        Args: {
          p_kind?: string
          p_limit?: number
          p_offset?: number
          p_search?: string
        }
        Returns: Json
      }
      list_platform_admin_support_tickets: {
        Args: {
          p_category?: string
          p_limit?: number
          p_offset?: number
          p_priority?: string
          p_search?: string
          p_status?: string
        }
        Returns: Json
      }
      list_platform_admin_users: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_search?: string
          p_status?: string
        }
        Returns: Json
      }
      list_public_ticket_types: { Args: { p_event_key: string }; Returns: Json }
      list_team_announcements: {
        Args: { p_event_id: string; p_limit?: number }
        Returns: Json
      }
      list_team_members: { Args: { p_event_id: string }; Returns: Json }
      list_team_shifts: {
        Args: { p_event_id: string; p_from?: string; p_to?: string }
        Returns: Json
      }
      list_user_activity: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: Json
      }
      list_user_wallet_accesses: {
        Args: { p_user_id?: string }
        Returns: {
          access_code: string | null
          access_id: string | null
          access_type: string | null
          claimed: boolean | null
          claimed_at: string | null
          claimed_by: string | null
          created_at: string | null
          email: string | null
          event_id: string | null
          event_location: string | null
          event_starts_at: string | null
          event_title: string | null
          holder_name: string | null
          pass_kind: string | null
          phone: string | null
          public_token: string | null
          qr_code: string | null
          status: Database["public"]["Enums"]["invora_access_status"] | null
          universe: Database["public"]["Enums"]["invora_access_universe"] | null
          user_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "wallet_access_unified"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      log_auth_session: {
        Args: {
          p_channel: Database["public"]["Enums"]["otp_channel"]
          p_device_id: string
          p_is_new_user?: boolean
          p_metadata?: Json
          p_user_id: string
        }
        Returns: string
      }
      log_checkout_attempt: {
        Args: {
          p_attempt_created?: boolean
          p_device_id?: string
          p_event_id: string
          p_phone_norm?: string
        }
        Returns: string
      }
      log_claim_lookup_attempt: {
        Args: {
          p_challenge_created?: boolean
          p_device_id?: string
          p_event_id: string
          p_phone_norm: string
        }
        Returns: string
      }
      log_creative_download: {
        Args: { p_asset_id: string; p_format?: string }
        Returns: string
      }
      log_event_audit: {
        Args: { p_action: string; p_event_id: string; p_metadata?: Json }
        Returns: string
      }
      log_otp_attempt: {
        Args: {
          p_attempt_kind: string
          p_channel: Database["public"]["Enums"]["otp_channel"]
          p_device_id?: string
          p_identifier: string
          p_metadata?: Json
          p_success?: boolean
        }
        Returns: string
      }
      log_pass_download: {
        Args: {
          p_device_id?: string
          p_download_kind?: string
          p_metadata?: Json
          p_pass_id: string
        }
        Returns: string
      }
      log_pass_view: {
        Args: {
          p_channel?: string
          p_device_id?: string
          p_metadata?: Json
          p_pass_id: string
        }
        Returns: string
      }
      log_payment_audit: {
        Args: {
          p_action: string
          p_amount_fcfa?: number
          p_metadata?: Json
          p_payment_attempt_id?: string
          p_payment_status?: Database["public"]["Enums"]["payment_status"]
          p_provider_event_id?: string
          p_provider_id?: string
          p_reference_code?: string
          p_transaction_id?: string
          p_user_id?: string
        }
        Returns: string
      }
      log_platform_admin_action: {
        Args: {
          p_action: string
          p_entity_id?: string
          p_entity_type: string
          p_metadata?: Json
        }
        Returns: string
      }
      log_platform_admin_login: { Args: never; Returns: Json }
      log_scanner_security_event: {
        Args: {
          p_alert_kind: string
          p_event_id: string
          p_message: string
          p_metadata?: Json
          p_scan_id?: string
          p_scanner_id?: string
          p_severity?: string
        }
        Returns: string
      }
      log_security_event: {
        Args: { p_action: string; p_metadata?: Json }
        Returns: string
      }
      log_team_audit: {
        Args: {
          p_action: string
          p_event_id: string
          p_member_id: string
          p_payload?: Json
        }
        Returns: string
      }
      log_ticket_distribution: {
        Args: { p_access_token: string; p_channel: string; p_user_id?: string }
        Returns: string
      }
      log_wallet_activity: {
        Args: {
          p_access_id: string
          p_activity_kind: Database["public"]["Enums"]["wallet_activity_kind"]
          p_event_id?: string
          p_metadata?: Json
        }
        Returns: string
      }
      log_wallet_download: {
        Args: {
          p_access_id: string
          p_download_kind?: string
          p_metadata?: Json
        }
        Returns: string
      }
      log_wallet_share: {
        Args: {
          p_access_id: string
          p_metadata?: Json
          p_share_channel?: string
        }
        Returns: string
      }
      lookup_inviter_guest_for_claim: {
        Args: { p_device_id?: string; p_event_key: string; p_phone: string }
        Returns: Json
      }
      map_digital_pass_type: {
        Args: {
          p_access_type_code: string
          p_source_kind: Database["public"]["Enums"]["pass_source_kind"]
        }
        Returns: Database["public"]["Enums"]["digital_pass_type"]
      }
      mark_invitation_claim_started: {
        Args: { p_device_id?: string; p_token: string }
        Returns: Json
      }
      mark_invitation_opened: {
        Args: { p_token: string }
        Returns: Database["public"]["Enums"]["invitation_status"]
      }
      mark_organizer_payout_paid: {
        Args: { p_provider_ref?: string; p_request_id: string }
        Returns: Json
      }
      mark_partner_withdrawal_paid: {
        Args: { p_provider_ref?: string; p_request_id: string }
        Returns: Json
      }
      mission_to_staff_role: {
        Args: { p_mission: Database["public"]["Enums"]["team_mission"] }
        Returns: Database["public"]["Enums"]["event_staff_role"]
      }
      normalize_claim_secret: { Args: { p_secret: string }; Returns: string }
      normalize_pass_reference: { Args: { p_raw: string }; Returns: string }
      normalize_phone_e164: { Args: { p_phone: string }; Returns: string }
      notification_channel_allowed: {
        Args: {
          p_channel: Database["public"]["Enums"]["notification_channel"]
          p_kind: string
          p_user_id: string
        }
        Returns: boolean
      }
      pass_zone_to_gate: {
        Args: { p_zone: Database["public"]["Enums"]["pass_zone_code"] }
        Returns: Database["public"]["Enums"]["scanner_gate_code"]
      }
      platform_admin_adjust_credits: {
        Args: { p_delta: number; p_reason: string; p_user_id: string }
        Returns: Json
      }
      platform_admin_create_support_ticket: {
        Args: {
          p_category?: string
          p_message: string
          p_priority?: string
          p_subject: string
          p_user_email?: string
          p_user_name?: string
        }
        Returns: Json
      }
      platform_admin_delete_user: { Args: { p_user_id: string }; Returns: Json }
      platform_admin_reply_support_ticket: {
        Args: {
          p_body: string
          p_is_internal?: boolean
          p_priority?: string
          p_status?: string
          p_ticket_id: string
        }
        Returns: Json
      }
      platform_admin_set_event_action: {
        Args: { p_action: string; p_event_id: string }
        Returns: Json
      }
      platform_admin_set_user_status: {
        Args: { p_status: string; p_user_id: string }
        Returns: Json
      }
      platform_admin_update_support_ticket: {
        Args: {
          p_resolution_note?: string
          p_status: string
          p_ticket_id: string
        }
        Returns: Json
      }
      process_notification_in_app_batch: {
        Args: { p_limit?: number }
        Returns: Json
      }
      process_notification_queue_batch: {
        Args: { p_limit?: number }
        Returns: Json
      }
      process_payment_webhook: {
        Args: {
          p_amount_fcfa: number
          p_event_type: string
          p_payload?: Json
          p_payment_attempt_id: string
          p_provider_event_id: string
          p_provider_id: string
          p_provider_ref: string
        }
        Returns: Json
      }
      process_paytech_credit_webhook: {
        Args: {
          p_allow_test_amount?: boolean
          p_amount_fcfa: number
          p_event_type: string
          p_payload: Json
          p_provider_event_id: string
          p_provider_token: string
          p_ref_command: string
        }
        Returns: Json
      }
      publish_experience: { Args: { p_event_id: string }; Returns: string }
      reactivate_experience: { Args: { p_event_id: string }; Returns: string }
      reassign_team_member: {
        Args: {
          p_member_id: string
          p_mission?: Database["public"]["Enums"]["team_mission"]
          p_supervisor_id?: string
          p_team_code?: string
          p_zone_access?: Database["public"]["Enums"]["pass_zone_code"][]
        }
        Returns: Json
      }
      reconcile_payment_attempt: {
        Args: { p_payment_attempt_id: string }
        Returns: Json
      }
      reconcile_user_invitations: {
        Args: { p_user_id?: string }
        Returns: number
      }
      reconcile_user_tickets: { Args: { p_user_id?: string }; Returns: number }
      reconcile_user_wallet: {
        Args: { p_email?: string; p_phone?: string; p_user_id?: string }
        Returns: Json
      }
      record_guest_access: {
        Args: {
          p_access_kind: Database["public"]["Enums"]["guest_access_kind"]
          p_device_id: string
          p_event_id?: string
          p_public_token: string
        }
        Returns: Json
      }
      record_notification_delivery_event: {
        Args: { p_delivery_id: string; p_event: string }
        Returns: undefined
      }
      record_partner_click: {
        Args: {
          p_event_key: string
          p_partner_code: string
          p_source?: string
          p_utm?: Json
          p_visitor_key?: string
        }
        Returns: Json
      }
      record_partner_conversion:
        | {
            Args: {
              p_campaign_code: string
              p_metric: number
              p_reference_id: string
              p_reference_type: string
              p_transaction_id?: string
            }
            Returns: string
          }
        | {
            Args: {
              p_campaign_code: string
              p_metric: number
              p_reference_id: string
              p_reference_type: string
              p_source?: string
              p_transaction_id?: string
            }
            Returns: string
          }
      record_partner_open: {
        Args: { p_campaign_code: string }
        Returns: undefined
      }
      record_team_attendance: {
        Args: {
          p_action: Database["public"]["Enums"]["team_attendance_action"]
          p_device_id?: string
          p_member_id: string
          p_notes?: string
          p_zone_code?: Database["public"]["Enums"]["pass_zone_code"]
        }
        Returns: string
      }
      record_ticketing_funnel: {
        Args: { p_action: string; p_event_id: string }
        Returns: undefined
      }
      refresh_creative_variants: { Args: { p_event_id: string }; Returns: Json }
      refresh_partner_campaigns: {
        Args: { p_partner_id: string }
        Returns: number
      }
      reject_scanner_session: {
        Args: { p_session_id: string }
        Returns: boolean
      }
      render_notification_template: {
        Args: { p_template: string; p_variables: Json }
        Returns: string
      }
      resend_collaborator_invite: {
        Args: { p_collaborator_id: string }
        Returns: Json
      }
      resolve_creative_category: {
        Args: { p_event_id: string }
        Returns: string
      }
      resolve_scan_pass: {
        Args: { p_event_id: string; p_pass_reference: string }
        Returns: {
          access_id: string
          access_status: string
          access_type_label: string
          expires_at: string
          first_name: string
          is_suspended: boolean
          last_name: string
          pass_kind: string
          scanned_at: string
        }[]
      }
      resolve_universal_pass: {
        Args: { p_event_id: string; p_reference: string }
        Returns: {
          access_type_label: string | null
          created_at: string
          entry_count: number
          event_id: string
          expires_at: string | null
          holder_email: string | null
          holder_name: string | null
          holder_phone: string | null
          id: string
          issued_at: string
          max_entries: number
          metadata: Json
          pass_type: Database["public"]["Enums"]["universal_pass_type"]
          qr_payload: string
          reference: string
          signature: string
          source_id: string | null
          source_kind: string | null
          status: Database["public"]["Enums"]["universal_pass_status"]
          updated_at: string
          zone_access: Database["public"]["Enums"]["pass_zone_code"][]
        }
        SetofOptions: {
          from: "*"
          to: "universal_passes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      review_organizer_payout: {
        Args: { p_action: string; p_note?: string; p_request_id: string }
        Returns: Json
      }
      review_partner_withdrawal: {
        Args: { p_action: string; p_note?: string; p_request_id: string }
        Returns: Json
      }
      revoke_event_scanner_share: {
        Args: { p_code_id: string }
        Returns: boolean
      }
      revoke_pass: { Args: { p_pass_id: string }; Returns: boolean }
      revoke_scanner_device_session: {
        Args: { p_session_id: string; p_session_kind?: string }
        Returns: boolean
      }
      safe_auth_profile_id: { Args: never; Returns: string }
      search_access_for_scan: {
        Args: { p_event_id: string; p_query: string }
        Returns: Json
      }
      search_event_guests: {
        Args: { p_event_id: string; p_limit?: number; p_query: string }
        Returns: Json
      }
      search_user_wallet_accesses: {
        Args: { p_query: string; p_user_id: string }
        Returns: {
          access_code: string | null
          access_id: string | null
          access_type: string | null
          claimed: boolean | null
          claimed_at: string | null
          claimed_by: string | null
          created_at: string | null
          email: string | null
          event_id: string | null
          event_location: string | null
          event_starts_at: string | null
          event_title: string | null
          holder_name: string | null
          pass_kind: string | null
          phone: string | null
          public_token: string | null
          qr_code: string | null
          status: Database["public"]["Enums"]["invora_access_status"] | null
          universe: Database["public"]["Enums"]["invora_access_universe"] | null
          user_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "wallet_access_unified"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      seed_event_access_types: {
        Args: { p_config: Json; p_event_id: string }
        Returns: undefined
      }
      select_creative_variant: {
        Args: { p_event_id: string; p_variant_id: string }
        Returns: Json
      }
      set_event_management_mode: {
        Args: { p_event_id: string; p_mode: string }
        Returns: Json
      }
      slugify_profile_text: { Args: { p_input: string }; Returns: string }
      switch_active_role: {
        Args: { p_role: Database["public"]["Enums"]["user_role"] }
        Returns: Json
      }
      sync_event_invitation_metrics: {
        Args: { p_event_id: string }
        Returns: undefined
      }
      sync_partner_media_kit_for_event: {
        Args: { p_event_id: string }
        Returns: number
      }
      sync_scanner_offline_batch: { Args: { p_limit?: number }; Returns: Json }
      sync_scanner_offline_queue: {
        Args: { p_queue_id: string }
        Returns: Json
      }
      sync_universal_pass_from_invitation: {
        Args: { p_invitation_id: string }
        Returns: string
      }
      sync_universal_pass_from_ticket: {
        Args: { p_ticket_id: string }
        Returns: string
      }
      transfer_pass: {
        Args: {
          p_holder_email?: string
          p_holder_name: string
          p_holder_phone?: string
          p_pass_id: string
        }
        Returns: Json
      }
      update_collaborator_status: {
        Args: {
          p_collaborator_id: string
          p_status: Database["public"]["Enums"]["collaborator_status"]
        }
        Returns: Json
      }
      update_credit_payment_checkout: {
        Args: {
          p_checkout_url: string
          p_payment_transaction_id: string
          p_provider_token?: string
        }
        Returns: undefined
      }
      update_event_access_config: {
        Args: { p_access_types: Json; p_event_id: string }
        Returns: Json
      }
      update_experience: {
        Args: {
          p_capacity?: number
          p_cover_url?: string
          p_description?: string
          p_ends_at?: string
          p_event_id: string
          p_location?: string
          p_starts_at?: string
          p_title?: string
          p_universe?: Database["public"]["Enums"]["event_universe"]
          p_visibility?: Database["public"]["Enums"]["event_visibility"]
        }
        Returns: string
      }
      update_payment_attempt_checkout: {
        Args: {
          p_checkout_url: string
          p_payment_attempt_id: string
          p_provider_ref?: string
        }
        Returns: Json
      }
      update_public_profile: {
        Args: {
          p_is_public?: boolean
          p_public_avatar?: string
          p_public_bio?: string
          p_public_city?: string
          p_public_name?: string
        }
        Returns: Json
      }
      upgrade_pass: {
        Args: {
          p_new_type: Database["public"]["Enums"]["universal_pass_type"]
          p_pass_id: string
        }
        Returns: Json
      }
      upsert_device_session: {
        Args: {
          p_app_version?: string
          p_device_fingerprint?: string
          p_device_id: string
          p_platform?: string
          p_user_id?: string
        }
        Returns: string
      }
      upsert_event_design_identity: {
        Args: { p_event_id: string; p_fingerprint: string; p_payload: Json }
        Returns: undefined
      }
      upsert_event_staff: {
        Args: {
          p_display_name?: string
          p_email?: string
          p_event_id: string
          p_staff_role: Database["public"]["Enums"]["event_staff_role"]
          p_user_id?: string
        }
        Returns: string
      }
      upsert_guest_access_session: {
        Args: { p_device_id: string; p_pass_id?: string }
        Returns: string
      }
      upsert_notification_preferences: {
        Args: { p_payload: Json }
        Returns: Json
      }
      upsert_team_shift: {
        Args: {
          p_ends_at: string
          p_event_id: string
          p_member_id: string
          p_post_label: string
          p_shift_id?: string
          p_starts_at: string
          p_supervisor_id?: string
          p_zone_code?: Database["public"]["Enums"]["pass_zone_code"]
        }
        Returns: string
      }
      user_has_permission: {
        Args: {
          p_permission: string
          p_role?: Database["public"]["Enums"]["user_role"]
          p_user_id?: string
        }
        Returns: boolean
      }
      validate_access_scan: {
        Args: {
          p_device_id?: string
          p_event_id: string
          p_gate_code?: Database["public"]["Enums"]["scanner_gate_code"]
          p_ip_address?: unknown
          p_pass_reference: string
        }
        Returns: Json
      }
      validate_access_scan_anon: {
        Args: {
          p_device_id: string
          p_gate_code?: Database["public"]["Enums"]["scanner_gate_code"]
          p_pass_reference: string
          p_session_token: string
        }
        Returns: Json
      }
      validate_pass: {
        Args: {
          p_device_id?: string
          p_event_id: string
          p_gate_code?: Database["public"]["Enums"]["scanner_gate_code"]
          p_pass_reference: string
          p_scanner_id?: string
          p_session_token?: string
        }
        Returns: Json
      }
      verify_event_claim_secret: {
        Args: { p_event_key: string; p_secret_code: string }
        Returns: Json
      }
      verify_team_badge: { Args: { p_badge_reference: string }; Returns: Json }
    }
    Enums: {
      badge_role_design:
        | "participant"
        | "vip"
        | "exposant"
        | "presse"
        | "staff"
        | "organisateur"
      checkout_universe:
        | "inviter"
        | "vendre"
        | "organizer"
        | "guest"
        | "ticketing"
        | "service"
      collaborator_role_id:
        | "invitations"
        | "billetterie"
        | "communication"
        | "jour_j"
        | "equipe"
      collaborator_status: "pending" | "accepted" | "declined" | "suspended"
      creative_asset_kind:
        | "poster_a4"
        | "poster_a3"
        | "story_instagram"
        | "post_instagram"
        | "banner_facebook"
        | "banner_whatsapp"
        | "event_cover"
        | "mobile_share_card"
        | "invitation"
        | "ticket"
        | "badge"
        | "digital_pass"
        | "wallet_pass"
      credit_payment_status:
        | "pending"
        | "processing"
        | "completed"
        | "failed"
        | "cancelled"
        | "expired"
      credit_transaction_type:
        | "purchase"
        | "consumption"
        | "adjustment"
        | "refund"
      credit_webhook_status:
        | "received"
        | "processing"
        | "processed"
        | "failed"
        | "ignored"
      digital_pass_status:
        | "active"
        | "used"
        | "expired"
        | "cancelled"
        | "pending"
      digital_pass_type:
        | "INVITATION"
        | "BILLET"
        | "VIP"
        | "PARTENAIRE"
        | "STAFF"
        | "MEDIA"
      distribution_channel: "whatsapp" | "email"
      event_staff_role:
        | "accueil"
        | "scanner"
        | "securite"
        | "vip"
        | "backstage"
        | "partenaire"
        | "media"
        | "coordinateur"
      event_status:
        | "draft"
        | "scheduled"
        | "published"
        | "live"
        | "ended"
        | "archived"
      event_universe: "inviter" | "vendre"
      event_visibility: "private" | "public" | "unlisted"
      finance_universe: "inviter" | "vendre"
      guest_access_kind: "invitation" | "ticket"
      invitation_status:
        | "created"
        | "distributed"
        | "opened"
        | "claimed"
        | "scanned"
        | "expired"
        | "cancelled"
      invitation_style: "classique" | "premium" | "luxe" | "africain" | "vip"
      invora_access_status:
        | "created"
        | "distributed"
        | "opened"
        | "claimed"
        | "scanned"
        | "used"
        | "expired"
        | "cancelled"
      invora_access_universe: "inviter" | "vendre"
      notification_category:
        | "inviter"
        | "vendre"
        | "partner"
        | "organizer"
        | "scanner"
        | "rayonner"
        | "system"
      notification_channel: "email" | "whatsapp" | "in_app" | "push" | "sms"
      notification_delivery_status:
        | "pending"
        | "queued"
        | "sending"
        | "sent"
        | "delivered"
        | "opened"
        | "clicked"
        | "failed"
      otp_channel:
        | "email"
        | "sms"
        | "whatsapp"
        | "apple"
        | "google"
        | "password"
      partner_tracking_kind: "click" | "open" | "conversion"
      partner_universe: "inviter" | "vendre"
      partner_withdrawal_status:
        | "pending"
        | "approved"
        | "paid"
        | "rejected"
        | "cancelled"
      pass_history_action:
        | "issued"
        | "checked_in"
        | "checked_out"
        | "validated"
        | "denied"
        | "cancelled"
        | "revoked"
        | "upgraded"
        | "transferred"
        | "expired"
      pass_source_kind: "invitation" | "ticket"
      pass_zone_code:
        | "main_entrance"
        | "vip"
        | "backstage"
        | "media"
        | "partners"
        | "private_area"
        | "organizers"
      payment_status:
        | "pending"
        | "paid"
        | "failed"
        | "refunded"
        | "processing"
        | "expired"
        | "cancelled"
        | "disputed"
      payout_entity_type: "organizer" | "partner"
      payout_request_status:
        | "pending"
        | "approved"
        | "paid"
        | "rejected"
        | "cancelled"
      refund_status:
        | "pending"
        | "processing"
        | "completed"
        | "failed"
        | "cancelled"
      scan_result: "valid" | "invalid" | "duplicate" | "expired"
      scanner_access_level:
        | "standard"
        | "vip"
        | "staff"
        | "backstage"
        | "all_zones"
      scanner_denial_reason:
        | "invalid_qr"
        | "expired"
        | "already_used"
        | "cancelled"
        | "suspended"
        | "event_ended"
      scanner_display_status:
        | "VALID"
        | "USED"
        | "EXPIRED"
        | "CANCELLED"
        | "REFUNDED"
        | "BLOCKED"
        | "UNKNOWN"
      scanner_gate_code:
        | "main"
        | "vip"
        | "backstage"
        | "press"
        | "staff"
        | "corporate"
      scanner_session_approval_status: "pending" | "approved" | "rejected"
      scanner_team_role: "chef_scanner" | "scanner_agent" | "supervisor"
      support_ticket_priority: "low" | "normal" | "high" | "urgent"
      support_ticket_status: "open" | "in_progress" | "resolved" | "closed"
      team_announcement_priority: "normal" | "urgent" | "info"
      team_attendance_action:
        | "arrived"
        | "break_start"
        | "break_end"
        | "departed"
      team_member_status:
        | "invited"
        | "active"
        | "on_break"
        | "offline"
        | "departed"
        | "inactive"
      team_mission:
        | "accueil"
        | "scanner"
        | "securite"
        | "vip"
        | "backstage"
        | "media"
        | "partenaire"
        | "logistique"
        | "coordination"
        | "custom"
      ticket_tier_design:
        | "standard"
        | "vip"
        | "vvip"
        | "backstage"
        | "presse"
        | "staff"
      ticketing_status:
        | "draft"
        | "published"
        | "on_sale"
        | "sold_out"
        | "ended"
        | "archived"
      universal_pass_status:
        | "ISSUED"
        | "ACTIVE"
        | "CHECKED_IN"
        | "CHECKED_OUT"
        | "EXPIRED"
        | "CANCELLED"
        | "BLOCKED"
        | "REFUNDED"
      universal_pass_type:
        | "INVITATION"
        | "BILLET"
        | "VIP"
        | "STAFF"
        | "MEDIA"
        | "PARTENAIRE"
        | "ORGANISATEUR"
        | "BACKSTAGE"
        | "SPONSOR"
        | "PRESS"
        | "CUSTOM"
      user_role:
        | "organisateur"
        | "participant"
        | "partenaire"
        | "scanner"
        | "admin"
      wallet_activity_kind:
        | "received"
        | "opened"
        | "shared"
        | "downloaded"
        | "calendar_added"
        | "used"
        | "expired"
      wallet_notification_kind:
        | "access_received"
        | "access_claimed"
        | "access_used"
        | "access_expired"
        | "event_reminder"
      wallet_pass_type: "invitation" | "ticket" | "access"
      webhook_processing_status:
        | "received"
        | "processing"
        | "processed"
        | "failed"
        | "ignored"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  storage: {
    Tables: {
      buckets: {
        Row: {
          allowed_mime_types: string[] | null
          avif_autodetection: boolean | null
          created_at: string | null
          file_size_limit: number | null
          id: string
          name: string
          owner: string | null
          owner_id: string | null
          public: boolean | null
          type: Database["storage"]["Enums"]["buckettype"]
          updated_at: string | null
        }
        Insert: {
          allowed_mime_types?: string[] | null
          avif_autodetection?: boolean | null
          created_at?: string | null
          file_size_limit?: number | null
          id: string
          name: string
          owner?: string | null
          owner_id?: string | null
          public?: boolean | null
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string | null
        }
        Update: {
          allowed_mime_types?: string[] | null
          avif_autodetection?: boolean | null
          created_at?: string | null
          file_size_limit?: number | null
          id?: string
          name?: string
          owner?: string | null
          owner_id?: string | null
          public?: boolean | null
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string | null
        }
        Relationships: []
      }
      buckets_analytics: {
        Row: {
          created_at: string
          deleted_at: string | null
          format: string
          id: string
          name: string
          type: Database["storage"]["Enums"]["buckettype"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          format?: string
          id?: string
          name: string
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          format?: string
          id?: string
          name?: string
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string
        }
        Relationships: []
      }
      buckets_vectors: {
        Row: {
          created_at: string
          id: string
          type: Database["storage"]["Enums"]["buckettype"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          id: string
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string
        }
        Relationships: []
      }
      migrations: {
        Row: {
          executed_at: string | null
          hash: string
          id: number
          name: string
        }
        Insert: {
          executed_at?: string | null
          hash: string
          id: number
          name: string
        }
        Update: {
          executed_at?: string | null
          hash?: string
          id?: number
          name?: string
        }
        Relationships: []
      }
      objects: {
        Row: {
          bucket_id: string | null
          created_at: string | null
          id: string
          last_accessed_at: string | null
          metadata: Json | null
          name: string | null
          owner: string | null
          owner_id: string | null
          path_tokens: string[] | null
          updated_at: string | null
          user_metadata: Json | null
          version: string | null
        }
        Insert: {
          bucket_id?: string | null
          created_at?: string | null
          id?: string
          last_accessed_at?: string | null
          metadata?: Json | null
          name?: string | null
          owner?: string | null
          owner_id?: string | null
          path_tokens?: string[] | null
          updated_at?: string | null
          user_metadata?: Json | null
          version?: string | null
        }
        Update: {
          bucket_id?: string | null
          created_at?: string | null
          id?: string
          last_accessed_at?: string | null
          metadata?: Json | null
          name?: string | null
          owner?: string | null
          owner_id?: string | null
          path_tokens?: string[] | null
          updated_at?: string | null
          user_metadata?: Json | null
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "objects_bucketId_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets"
            referencedColumns: ["id"]
          },
        ]
      }
      s3_multipart_uploads: {
        Row: {
          bucket_id: string
          created_at: string
          id: string
          in_progress_size: number
          key: string
          metadata: Json | null
          owner_id: string | null
          upload_signature: string
          user_metadata: Json | null
          version: string
        }
        Insert: {
          bucket_id: string
          created_at?: string
          id: string
          in_progress_size?: number
          key: string
          metadata?: Json | null
          owner_id?: string | null
          upload_signature: string
          user_metadata?: Json | null
          version: string
        }
        Update: {
          bucket_id?: string
          created_at?: string
          id?: string
          in_progress_size?: number
          key?: string
          metadata?: Json | null
          owner_id?: string | null
          upload_signature?: string
          user_metadata?: Json | null
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "s3_multipart_uploads_bucket_id_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets"
            referencedColumns: ["id"]
          },
        ]
      }
      s3_multipart_uploads_parts: {
        Row: {
          bucket_id: string
          created_at: string
          etag: string
          id: string
          key: string
          owner_id: string | null
          part_number: number
          size: number
          upload_id: string
          version: string
        }
        Insert: {
          bucket_id: string
          created_at?: string
          etag: string
          id?: string
          key: string
          owner_id?: string | null
          part_number: number
          size?: number
          upload_id: string
          version: string
        }
        Update: {
          bucket_id?: string
          created_at?: string
          etag?: string
          id?: string
          key?: string
          owner_id?: string | null
          part_number?: number
          size?: number
          upload_id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "s3_multipart_uploads_parts_bucket_id_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "s3_multipart_uploads_parts_upload_id_fkey"
            columns: ["upload_id"]
            isOneToOne: false
            referencedRelation: "s3_multipart_uploads"
            referencedColumns: ["id"]
          },
        ]
      }
      vector_indexes: {
        Row: {
          bucket_id: string
          created_at: string
          data_type: string
          dimension: number
          distance_metric: string
          id: string
          metadata_configuration: Json | null
          name: string
          updated_at: string
        }
        Insert: {
          bucket_id: string
          created_at?: string
          data_type: string
          dimension: number
          distance_metric: string
          id?: string
          metadata_configuration?: Json | null
          name: string
          updated_at?: string
        }
        Update: {
          bucket_id?: string
          created_at?: string
          data_type?: string
          dimension?: number
          distance_metric?: string
          id?: string
          metadata_configuration?: Json | null
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "vector_indexes_bucket_id_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets_vectors"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      allow_any_operation: {
        Args: { expected_operations: string[] }
        Returns: boolean
      }
      allow_only_operation: {
        Args: { expected_operation: string }
        Returns: boolean
      }
      can_insert_object: {
        Args: { bucketid: string; metadata: Json; name: string; owner: string }
        Returns: undefined
      }
      extension: { Args: { name: string }; Returns: string }
      filename: { Args: { name: string }; Returns: string }
      foldername: { Args: { name: string }; Returns: string[] }
      get_common_prefix: {
        Args: { p_delimiter: string; p_key: string; p_prefix: string }
        Returns: string
      }
      get_size_by_bucket: {
        Args: never
        Returns: {
          bucket_id: string
          size: number
        }[]
      }
      list_multipart_uploads_with_delimiter: {
        Args: {
          bucket_id: string
          delimiter_param: string
          max_keys?: number
          next_key_token?: string
          next_upload_token?: string
          prefix_param: string
        }
        Returns: {
          created_at: string
          id: string
          key: string
        }[]
      }
      list_objects_with_delimiter: {
        Args: {
          _bucket_id: string
          delimiter_param: string
          max_keys?: number
          next_token?: string
          prefix_param: string
          sort_order?: string
          start_after?: string
        }
        Returns: {
          created_at: string
          id: string
          last_accessed_at: string
          metadata: Json
          name: string
          updated_at: string
        }[]
      }
      operation: { Args: never; Returns: string }
      search: {
        Args: {
          bucketname: string
          levels?: number
          limits?: number
          offsets?: number
          prefix: string
          search?: string
          sortcolumn?: string
          sortorder?: string
        }
        Returns: {
          created_at: string
          id: string
          last_accessed_at: string
          metadata: Json
          name: string
          updated_at: string
        }[]
      }
      search_by_timestamp: {
        Args: {
          p_bucket_id: string
          p_level: number
          p_limit: number
          p_prefix: string
          p_sort_column: string
          p_sort_column_after: string
          p_sort_order: string
          p_start_after: string
        }
        Returns: {
          created_at: string
          id: string
          key: string
          last_accessed_at: string
          metadata: Json
          name: string
          updated_at: string
        }[]
      }
      search_v2: {
        Args: {
          bucket_name: string
          levels?: number
          limits?: number
          prefix: string
          sort_column?: string
          sort_column_after?: string
          sort_order?: string
          start_after?: string
        }
        Returns: {
          created_at: string
          id: string
          key: string
          last_accessed_at: string
          metadata: Json
          name: string
          updated_at: string
        }[]
      }
    }
    Enums: {
      buckettype: "STANDARD" | "ANALYTICS" | "VECTOR"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      badge_role_design: [
        "participant",
        "vip",
        "exposant",
        "presse",
        "staff",
        "organisateur",
      ],
      checkout_universe: [
        "inviter",
        "vendre",
        "organizer",
        "guest",
        "ticketing",
        "service",
      ],
      collaborator_role_id: [
        "invitations",
        "billetterie",
        "communication",
        "jour_j",
        "equipe",
      ],
      collaborator_status: ["pending", "accepted", "declined", "suspended"],
      creative_asset_kind: [
        "poster_a4",
        "poster_a3",
        "story_instagram",
        "post_instagram",
        "banner_facebook",
        "banner_whatsapp",
        "event_cover",
        "mobile_share_card",
        "invitation",
        "ticket",
        "badge",
        "digital_pass",
        "wallet_pass",
      ],
      credit_payment_status: [
        "pending",
        "processing",
        "completed",
        "failed",
        "cancelled",
        "expired",
      ],
      credit_transaction_type: [
        "purchase",
        "consumption",
        "adjustment",
        "refund",
      ],
      credit_webhook_status: [
        "received",
        "processing",
        "processed",
        "failed",
        "ignored",
      ],
      digital_pass_status: [
        "active",
        "used",
        "expired",
        "cancelled",
        "pending",
      ],
      digital_pass_type: [
        "INVITATION",
        "BILLET",
        "VIP",
        "PARTENAIRE",
        "STAFF",
        "MEDIA",
      ],
      distribution_channel: ["whatsapp", "email"],
      event_staff_role: [
        "accueil",
        "scanner",
        "securite",
        "vip",
        "backstage",
        "partenaire",
        "media",
        "coordinateur",
      ],
      event_status: [
        "draft",
        "scheduled",
        "published",
        "live",
        "ended",
        "archived",
      ],
      event_universe: ["inviter", "vendre"],
      event_visibility: ["private", "public", "unlisted"],
      finance_universe: ["inviter", "vendre"],
      guest_access_kind: ["invitation", "ticket"],
      invitation_status: [
        "created",
        "distributed",
        "opened",
        "claimed",
        "scanned",
        "expired",
        "cancelled",
      ],
      invitation_style: ["classique", "premium", "luxe", "africain", "vip"],
      invora_access_status: [
        "created",
        "distributed",
        "opened",
        "claimed",
        "scanned",
        "used",
        "expired",
        "cancelled",
      ],
      invora_access_universe: ["inviter", "vendre"],
      notification_category: [
        "inviter",
        "vendre",
        "partner",
        "organizer",
        "scanner",
        "rayonner",
        "system",
      ],
      notification_channel: ["email", "whatsapp", "in_app", "push", "sms"],
      notification_delivery_status: [
        "pending",
        "queued",
        "sending",
        "sent",
        "delivered",
        "opened",
        "clicked",
        "failed",
      ],
      otp_channel: ["email", "sms", "whatsapp", "apple", "google", "password"],
      partner_tracking_kind: ["click", "open", "conversion"],
      partner_universe: ["inviter", "vendre"],
      partner_withdrawal_status: [
        "pending",
        "approved",
        "paid",
        "rejected",
        "cancelled",
      ],
      pass_history_action: [
        "issued",
        "checked_in",
        "checked_out",
        "validated",
        "denied",
        "cancelled",
        "revoked",
        "upgraded",
        "transferred",
        "expired",
      ],
      pass_source_kind: ["invitation", "ticket"],
      pass_zone_code: [
        "main_entrance",
        "vip",
        "backstage",
        "media",
        "partners",
        "private_area",
        "organizers",
      ],
      payment_status: [
        "pending",
        "paid",
        "failed",
        "refunded",
        "processing",
        "expired",
        "cancelled",
        "disputed",
      ],
      payout_entity_type: ["organizer", "partner"],
      payout_request_status: [
        "pending",
        "approved",
        "paid",
        "rejected",
        "cancelled",
      ],
      refund_status: [
        "pending",
        "processing",
        "completed",
        "failed",
        "cancelled",
      ],
      scan_result: ["valid", "invalid", "duplicate", "expired"],
      scanner_access_level: [
        "standard",
        "vip",
        "staff",
        "backstage",
        "all_zones",
      ],
      scanner_denial_reason: [
        "invalid_qr",
        "expired",
        "already_used",
        "cancelled",
        "suspended",
        "event_ended",
      ],
      scanner_display_status: [
        "VALID",
        "USED",
        "EXPIRED",
        "CANCELLED",
        "REFUNDED",
        "BLOCKED",
        "UNKNOWN",
      ],
      scanner_gate_code: [
        "main",
        "vip",
        "backstage",
        "press",
        "staff",
        "corporate",
      ],
      scanner_session_approval_status: ["pending", "approved", "rejected"],
      scanner_team_role: ["chef_scanner", "scanner_agent", "supervisor"],
      support_ticket_priority: ["low", "normal", "high", "urgent"],
      support_ticket_status: ["open", "in_progress", "resolved", "closed"],
      team_announcement_priority: ["normal", "urgent", "info"],
      team_attendance_action: [
        "arrived",
        "break_start",
        "break_end",
        "departed",
      ],
      team_member_status: [
        "invited",
        "active",
        "on_break",
        "offline",
        "departed",
        "inactive",
      ],
      team_mission: [
        "accueil",
        "scanner",
        "securite",
        "vip",
        "backstage",
        "media",
        "partenaire",
        "logistique",
        "coordination",
        "custom",
      ],
      ticket_tier_design: [
        "standard",
        "vip",
        "vvip",
        "backstage",
        "presse",
        "staff",
      ],
      ticketing_status: [
        "draft",
        "published",
        "on_sale",
        "sold_out",
        "ended",
        "archived",
      ],
      universal_pass_status: [
        "ISSUED",
        "ACTIVE",
        "CHECKED_IN",
        "CHECKED_OUT",
        "EXPIRED",
        "CANCELLED",
        "BLOCKED",
        "REFUNDED",
      ],
      universal_pass_type: [
        "INVITATION",
        "BILLET",
        "VIP",
        "STAFF",
        "MEDIA",
        "PARTENAIRE",
        "ORGANISATEUR",
        "BACKSTAGE",
        "SPONSOR",
        "PRESS",
        "CUSTOM",
      ],
      user_role: [
        "organisateur",
        "participant",
        "partenaire",
        "scanner",
        "admin",
      ],
      wallet_activity_kind: [
        "received",
        "opened",
        "shared",
        "downloaded",
        "calendar_added",
        "used",
        "expired",
      ],
      wallet_notification_kind: [
        "access_received",
        "access_claimed",
        "access_used",
        "access_expired",
        "event_reminder",
      ],
      wallet_pass_type: ["invitation", "ticket", "access"],
      webhook_processing_status: [
        "received",
        "processing",
        "processed",
        "failed",
        "ignored",
      ],
    },
  },
  storage: {
    Enums: {
      buckettype: ["STANDARD", "ANALYTICS", "VECTOR"],
    },
  },
} as const
