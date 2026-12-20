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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          created_at: string
          customer_name: string
          departure_id: string | null
          enquiry_id: string | null
          id: string
          package_id: string | null
          phone: string
          status: string
          total_amount: number
          travellers: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name: string
          departure_id?: string | null
          enquiry_id?: string | null
          id?: string
          package_id?: string | null
          phone?: string
          status?: string
          total_amount?: number
          travellers?: number
        }
        Update: {
          created_at?: string
          customer_name?: string
          departure_id?: string | null
          enquiry_id?: string | null
          id?: string
          package_id?: string | null
          phone?: string
          status?: string
          total_amount?: number
          travellers?: number
        }
        Relationships: [
          {
            foreignKeyName: "bookings_departure_id_fkey"
            columns: ["departure_id"]
            isOneToOne: false
            referencedRelation: "departures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "enquiries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
        ]
      }
      departures: {
        Row: {
          created_at: string
          departure_date: string
          id: string
          note: string
          package_id: string
          peak_surcharge: number
          price: number | null
          seats_available: number | null
          status: string
          total_seats: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          departure_date: string
          id?: string
          note?: string
          package_id: string
          peak_surcharge?: number
          price?: number | null
          seats_available?: number | null
          status?: string
          total_seats?: number | null
        }
        Update: {
          created_at?: string
          departure_date?: string
          id?: string
          note?: string
          package_id?: string
          peak_surcharge?: number
          price?: number | null
          seats_available?: number | null
          status?: string
          total_seats?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "departures_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
        ]
      }
      destinations: {
        Row: {
          created_at: string
          description: string
          id: string
          image_alt: string
          image_url: string
          is_featured: boolean
          is_published: boolean
          meta_description: string
          meta_title: string
          name: string
          region: string
          slug: string
          sort_order: number
          tagline: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          image_alt?: string
          image_url?: string
          is_featured?: boolean
          is_published?: boolean
          meta_description?: string
          meta_title?: string
          name: string
          region?: string
          slug: string
          sort_order?: number
          tagline?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          image_alt?: string
          image_url?: string
          is_featured?: boolean
          is_published?: boolean
          meta_description?: string
          meta_title?: string
          name?: string
          region?: string
          slug?: string
          sort_order?: number
          tagline?: string
        }
        Relationships: []
      }
      enquiries: {
        Row: {
          adults: number
          children: number
          code: string
          created_at: string
          email: string
          full_name: string
          id: string
          notes: string
          package_id: string | null
          package_title: string
          page_url: string
          phone: string
          reply_draft: string
          requirements: string
          rooms: number
          source: string
          status: string
          travel_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          adults?: number
          children?: number
          code?: string
          created_at?: string
          email?: string
          full_name: string
          id?: string
          notes?: string
          package_id?: string | null
          package_title?: string
          page_url?: string
          phone: string
          reply_draft?: string
          requirements?: string
          rooms?: number
          source?: string
          status?: string
          travel_date?: string | null
          updated_at?: string
        }
        Update: {
          adults?: number
          children?: number
          code?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          notes?: string
          package_id?: string | null
          package_title?: string
          page_url?: string
          phone?: string
          reply_draft?: string
          requirements?: string
          rooms?: number
          source?: string
          status?: string
          travel_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "enquiries_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
        ]
      }
      faqs: {
        Row: {
          answer: string
          id: string
          package_id: string | null
          question: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          answer: string
          id?: string
          package_id?: string | null
          question: string
          sort_order?: number
        }
        Update: {
          answer?: string
          id?: string
          package_id?: string | null
          question?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "faqs_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_items: {
        Row: {
          alt: string
          caption: string
          created_at: string
          id: string
          image_url: string
          is_published: boolean
          kind: string
          sort_order: number
          video_url: string
        }
        ComputedFields: never
        Insert: {
          alt?: string
          caption?: string
          created_at?: string
          id?: string
          image_url?: string
          is_published?: boolean
          kind?: string
          sort_order?: number
          video_url?: string
        }
        Update: {
          alt?: string
          caption?: string
          created_at?: string
          id?: string
          image_url?: string
          is_published?: boolean
          kind?: string
          sort_order?: number
          video_url?: string
        }
        Relationships: []
      }
      package_itinerary_days: {
        Row: {
          day_number: number
          details: string[]
          id: string
          package_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          day_number: number
          details?: string[]
          id?: string
          package_id: string
          title?: string
        }
        Update: {
          day_number?: number
          details?: string[]
          id?: string
          package_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "package_itinerary_days_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
        ]
      }
      packages: {
        Row: {
          accommodation: string
          advance_amount: number | null
          cancellation_policy: string
          category: string
          cover_image_alt: string
          cover_image_url: string
          created_at: string
          departure_city: string
          destination_id: string | null
          difficulty: string
          duration_days: number
          duration_nights: number
          exclusions: string[]
          highlights: string[]
          id: string
          important_info: string[]
          inclusions: string[]
          is_featured: boolean
          is_published: boolean
          meta_description: string
          meta_title: string
          overview: string
          payment_terms: string
          pickup_point: string
          price_note: string
          slug: string
          sort_order: number
          starting_price: number | null
          summary: string
          title: string
          transportation: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accommodation?: string
          advance_amount?: number | null
          cancellation_policy?: string
          category?: string
          cover_image_alt?: string
          cover_image_url?: string
          created_at?: string
          departure_city?: string
          destination_id?: string | null
          difficulty?: string
          duration_days?: number
          duration_nights?: number
          exclusions?: string[]
          highlights?: string[]
          id?: string
          important_info?: string[]
          inclusions?: string[]
          is_featured?: boolean
          is_published?: boolean
          meta_description?: string
          meta_title?: string
          overview?: string
          payment_terms?: string
          pickup_point?: string
          price_note?: string
          slug: string
          sort_order?: number
          starting_price?: number | null
          summary?: string
          title: string
          transportation?: string
          updated_at?: string
        }
        Update: {
          accommodation?: string
          advance_amount?: number | null
          cancellation_policy?: string
          category?: string
          cover_image_alt?: string
          cover_image_url?: string
          created_at?: string
          departure_city?: string
          destination_id?: string | null
          difficulty?: string
          duration_days?: number
          duration_nights?: number
          exclusions?: string[]
          highlights?: string[]
          id?: string
          important_info?: string[]
          inclusions?: string[]
          is_featured?: boolean
          is_published?: boolean
          meta_description?: string
          meta_title?: string
          overview?: string
          payment_terms?: string
          pickup_point?: string
          price_note?: string
          slug?: string
          sort_order?: number
          starting_price?: number | null
          summary?: string
          title?: string
          transportation?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "packages_destination_id_fkey"
            columns: ["destination_id"]
            isOneToOne: false
            referencedRelation: "destinations"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          booking_id: string
          created_at: string
          gateway: string
          gateway_order_id: string
          gateway_payment_id: string
          id: string
          kind: string
          status: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          booking_id: string
          created_at?: string
          gateway?: string
          gateway_order_id?: string
          gateway_payment_id?: string
          id?: string
          kind?: string
          status?: string
          verified_at?: string | null
        }
        Update: {
          amount?: number
          booking_id?: string
          created_at?: string
          gateway?: string
          gateway_order_id?: string
          gateway_payment_id?: string
          id?: string
          kind?: string
          status?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      pdf_itineraries: {
        Row: {
          created_at: string
          customer_name: string
          data: NonNullable<Json>
          enquiry_id: string | null
          id: string
          package_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name?: string
          data?: NonNullable<Json>
          enquiry_id?: string | null
          id?: string
          package_id?: string | null
        }
        Update: {
          created_at?: string
          customer_name?: string
          data?: NonNullable<Json>
          enquiry_id?: string | null
          id?: string
          package_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pdf_itineraries_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "enquiries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pdf_itineraries_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          address: string
          email: string
          facebook_url: string
          ga4_id: string
          google_ads_id: string
          gtm_id: string
          hero_headline: string
          hero_image_url: string
          hero_subheading: string
          hero_video_url: string
          id: number
          instagram_url: string
          meta_pixel_id: string
          payments_enabled: boolean
          phone: string
          privacy_policy: string
          promo_banner: string
          refund_policy: string
          site_url: string
          support_hours: string
          terms_conditions: string
          updated_at: string
          upi_id: string
          whatsapp_number: string
          youtube_url: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          email?: string
          facebook_url?: string
          ga4_id?: string
          google_ads_id?: string
          gtm_id?: string
          hero_headline?: string
          hero_image_url?: string
          hero_subheading?: string
          hero_video_url?: string
          id?: number
          instagram_url?: string
          meta_pixel_id?: string
          payments_enabled?: boolean
          phone?: string
          privacy_policy?: string
          promo_banner?: string
          refund_policy?: string
          site_url?: string
          support_hours?: string
          terms_conditions?: string
          updated_at?: string
          upi_id?: string
          whatsapp_number?: string
          youtube_url?: string
        }
        Update: {
          address?: string
          email?: string
          facebook_url?: string
          ga4_id?: string
          google_ads_id?: string
          gtm_id?: string
          hero_headline?: string
          hero_image_url?: string
          hero_subheading?: string
          hero_video_url?: string
          id?: number
          instagram_url?: string
          meta_pixel_id?: string
          payments_enabled?: boolean
          phone?: string
          privacy_policy?: string
          promo_banner?: string
          refund_policy?: string
          site_url?: string
          support_hours?: string
          terms_conditions?: string
          updated_at?: string
          upi_id?: string
          whatsapp_number?: string
          youtube_url?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          content: string
          created_at: string
          has_permission: boolean
          id: string
          is_approved: boolean
          is_featured: boolean
          location: string
          name: string
          photo_url: string
          rating: number | null
          trip: string
          video_url: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          has_permission?: boolean
          id?: string
          is_approved?: boolean
          is_featured?: boolean
          location?: string
          name: string
          photo_url?: string
          rating?: number | null
          trip?: string
          video_url?: string
        }
        Update: {
          content?: string
          created_at?: string
          has_permission?: boolean
          id?: string
          is_approved?: boolean
          is_featured?: boolean
          location?: string
          name?: string
          photo_url?: string
          rating?: number | null
          trip?: string
          video_url?: string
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
      enquiry_package_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          package_title: string
          total: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      verified_revenue: { Args: Record<PropertyKey, never>; Returns: number }
    }
    Enums: {
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
