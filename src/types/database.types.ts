
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "financial_settings": {
                  Row: {
                    "created_at": string,"estimated_monthly_business_expense": number | null,"estimated_monthly_personal_expense": number | null,"opening_balance": number,"opening_balance_date": string,"planned_monthly_savings": number,"runway_lookback_months": number,"safety_months": number,"tax_reserve_percent": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"estimated_monthly_business_expense"?: number | null,"estimated_monthly_personal_expense"?: number | null,"opening_balance"?: number,"opening_balance_date"?: string,"planned_monthly_savings"?: number,"runway_lookback_months"?: number,"safety_months"?: number,"tax_reserve_percent"?: number,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"estimated_monthly_business_expense"?: number | null,"estimated_monthly_personal_expense"?: number | null,"opening_balance"?: number,"opening_balance_date"?: string,"planned_monthly_savings"?: number,"runway_lookback_months"?: number,"safety_months"?: number,"tax_reserve_percent"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"payment_events": {
                  Row: {
                    "event_id": string,"occurred_at": string,"provider": string,"received_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "event_id": string,"occurred_at": string,"provider": string,"received_at"?: string
                  }
                  Update: {
                    "event_id"?: string,"occurred_at"?: string,"provider"?: string,"received_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"full_name": string | null,"profession": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"full_name"?: string | null,"profession"?: string | null,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"full_name"?: string | null,"profession"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"project_payments": {
                  Row: {
                    "amount": number,"created_at": string,"due_date": string | null,"id": string,"kind": Database["public"]['Enums']["payment_kind"],"project_id": string,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"created_at"?: string,"due_date"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["payment_kind"],"project_id": string,"title": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "amount"?: number,"created_at"?: string,"due_date"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["payment_kind"],"project_id"?: string,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "project_payments_project_id_user_id_fkey"
      columns: ["project_id","user_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"projects": {
                  Row: {
                    "client_name": string,"created_at": string,"deadline": string | null,"id": string,"name": string,"start_date": string | null,"status": Database["public"]['Enums']["project_status"],"updated_at": string,"user_id": string,"value": number
                  }
                  ComputedFields: never
                  Insert: {
                    "client_name": string,"created_at"?: string,"deadline"?: string | null,"id"?: string,"name": string,"start_date"?: string | null,"status"?: Database["public"]['Enums']["project_status"],"updated_at"?: string,"user_id"?: string,"value": number
                  }
                  Update: {
                    "client_name"?: string,"created_at"?: string,"deadline"?: string | null,"id"?: string,"name"?: string,"start_date"?: string | null,"status"?: Database["public"]['Enums']["project_status"],"updated_at"?: string,"user_id"?: string,"value"?: number
                  }
                  Relationships: [
                    
                  ]
                },"recurring_obligations": {
                  Row: {
                    "amount": number,"category_id": string | null,"created_at": string,"end_date": string | null,"frequency": Database["public"]['Enums']["recurrence_frequency"],"id": string,"name": string,"scope": Database["public"]['Enums']["expense_scope"],"start_date": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"category_id"?: string | null,"created_at"?: string,"end_date"?: string | null,"frequency"?: Database["public"]['Enums']["recurrence_frequency"],"id"?: string,"name": string,"scope": Database["public"]['Enums']["expense_scope"],"start_date": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "amount"?: number,"category_id"?: string | null,"created_at"?: string,"end_date"?: string | null,"frequency"?: Database["public"]['Enums']["recurrence_frequency"],"id"?: string,"name"?: string,"scope"?: Database["public"]['Enums']["expense_scope"],"start_date"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recurring_obligations_category_id_user_id_fkey"
      columns: ["category_id","user_id"]
isOneToOne: false
      referencedRelation: "transaction_categories"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"subscriptions": {
                  Row: {
                    "created_at": string,"current_period_end": string | null,"last_event_at": string | null,"plan": Database["public"]['Enums']["subscription_plan"],"provider": string | null,"provider_subscription_id": string | null,"status": Database["public"]['Enums']["subscription_status"],"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"current_period_end"?: string | null,"last_event_at"?: string | null,"plan"?: Database["public"]['Enums']["subscription_plan"],"provider"?: string | null,"provider_subscription_id"?: string | null,"status"?: Database["public"]['Enums']["subscription_status"],"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"current_period_end"?: string | null,"last_event_at"?: string | null,"plan"?: Database["public"]['Enums']["subscription_plan"],"provider"?: string | null,"provider_subscription_id"?: string | null,"status"?: Database["public"]['Enums']["subscription_status"],"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"transaction_categories": {
                  Row: {
                    "created_at": string,"id": string,"is_default": boolean,"name": string,"scope": Database["public"]['Enums']["expense_scope"] | null,"type": Database["public"]['Enums']["transaction_type"],"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"is_default"?: boolean,"name": string,"scope"?: Database["public"]['Enums']["expense_scope"] | null,"type": Database["public"]['Enums']["transaction_type"],"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"is_default"?: boolean,"name"?: string,"scope"?: Database["public"]['Enums']["expense_scope"] | null,"type"?: Database["public"]['Enums']["transaction_type"],"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"transactions": {
                  Row: {
                    "amount": number,"category_id": string,"created_at": string,"description": string | null,"id": string,"project_id": string | null,"project_payment_id": string | null,"recurring_obligation_id": string | null,"transaction_date": string,"type": Database["public"]['Enums']["transaction_type"],"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"category_id": string,"created_at"?: string,"description"?: string | null,"id"?: string,"project_id"?: string | null,"project_payment_id"?: string | null,"recurring_obligation_id"?: string | null,"transaction_date": string,"type": Database["public"]['Enums']["transaction_type"],"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "amount"?: number,"category_id"?: string,"created_at"?: string,"description"?: string | null,"id"?: string,"project_id"?: string | null,"project_payment_id"?: string | null,"recurring_obligation_id"?: string | null,"transaction_date"?: string,"type"?: Database["public"]['Enums']["transaction_type"],"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "transactions_category_id_type_user_id_fkey"
      columns: ["category_id","type","user_id"]
isOneToOne: false
      referencedRelation: "transaction_categories"
      referencedColumns: ["id","type","user_id"]
    },{
      foreignKeyName: "transactions_project_id_user_id_fkey"
      columns: ["project_id","user_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "transactions_project_payment_id_project_id_user_id_fkey"
      columns: ["project_payment_id","project_id","user_id"]
isOneToOne: false
      referencedRelation: "project_payments"
      referencedColumns: ["id","project_id","user_id"]
    },{
      foreignKeyName: "transactions_recurring_obligation_id_user_id_fkey"
      columns: ["recurring_obligation_id","user_id"]
isOneToOne: false
      referencedRelation: "recurring_obligations"
      referencedColumns: ["id","user_id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "apply_subscription_event":
{ Args: { "p_current_period_end"?: string,"p_event_id": string,"p_occurred_at": string,"p_plan": Database["public"]['Enums']["subscription_plan"],"p_provider": string,"p_provider_subscription_id"?: string,"p_status": Database["public"]['Enums']["subscription_status"],"p_user_id": string }; Returns: string
                           }
          }
          Enums: {
            "expense_scope": "personal"|"business","payment_kind": "deposit"|"milestone"|"final","project_status": "prospect"|"active"|"on_hold"|"completed"|"cancelled","recurrence_frequency": "monthly"|"quarterly"|"yearly","subscription_plan": "free"|"pro","subscription_status": "active"|"trialing"|"past_due"|"canceled"|"expired","transaction_type": "income"|"expense"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "expense_scope": ["personal", "business"],"payment_kind": ["deposit", "milestone", "final"],"project_status": ["prospect", "active", "on_hold", "completed", "cancelled"],"recurrence_frequency": ["monthly", "quarterly", "yearly"],"subscription_plan": ["free", "pro"],"subscription_status": ["active", "trialing", "past_due", "canceled", "expired"],"transaction_type": ["income", "expense"]
          }
        }
} as const
