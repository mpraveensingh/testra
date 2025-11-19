export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string
          name: string
          description: string | null
          project_prefix: string | null
          created_at: string
          created_by: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          project_prefix?: string | null
          created_at?: string
          created_by: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          project_prefix?: string | null
          created_at?: string
          created_by?: string
        }
      }
      project_members: {
        Row: {
          id: string
          project_id: string
          user_id: string
          role: 'owner' | 'admin' | 'editor' | 'viewer'
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          user_id: string
          role: 'owner' | 'admin' | 'editor' | 'viewer'
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          user_id?: string
          role?: 'owner' | 'admin' | 'editor' | 'viewer'
          created_at?: string
        }
      }
      project_invitations: {
        Row: {
          id: string
          project_id: string
          email: string
          role: 'admin' | 'editor' | 'viewer'
          invited_by: string
          token: string
          status: 'pending' | 'accepted' | 'expired'
          created_at: string
          expires_at: string
        }
        Insert: {
          id?: string
          project_id: string
          email: string
          role: 'admin' | 'editor' | 'viewer'
          invited_by: string
          token: string
          status?: 'pending' | 'accepted' | 'expired'
          created_at?: string
          expires_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          email?: string
          role?: 'admin' | 'editor' | 'viewer'
          invited_by?: string
          token?: string
          status?: 'pending' | 'accepted' | 'expired'
          created_at?: string
          expires_at?: string
        }
      }
      test_cases: {
        Row: {
          id: string
          project_id: string
          title: string
          description: string | null
          steps: string | null
          expected_result: string | null
          priority: 'low' | 'medium' | 'high' | 'critical'
          status: 'draft' | 'active' | 'deprecated'
          folder_id: string | null
          test_case_number: number | null
          test_case_id: string | null
          // Extended fields
          preconditions: string | null
          postconditions: string | null
          tags: string[] | null
          severity: 'low' | 'medium' | 'high' | 'critical' | null
          type: string | null
          behavior: 'positive' | 'negative' | 'destructive' | null
          automation: 'manual' | 'automated' | 'to_be_automated'
          is_flaky: boolean
          layer: 'e2e' | 'integration' | 'unit' | 'api' | null
          steps_type: 'classic' | 'gherkin'
          steps_actions: Json | null
          steps_result: string | null
          steps_data: Json | null
          // Timestamps
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          title: string
          description?: string | null
          steps?: string | null
          expected_result?: string | null
          priority?: 'low' | 'medium' | 'high' | 'critical'
          status?: 'draft' | 'active' | 'deprecated'
          folder_id?: string | null
          test_case_number?: number | null
          test_case_id?: string | null
          // Extended fields
          preconditions?: string | null
          postconditions?: string | null
          tags?: string[] | null
          severity?: 'low' | 'medium' | 'high' | 'critical' | null
          type?: string | null
          behavior?: 'positive' | 'negative' | 'destructive' | null
          automation?: 'manual' | 'automated' | 'to_be_automated'
          is_flaky?: boolean
          layer?: 'e2e' | 'integration' | 'unit' | 'api' | null
          steps_type?: 'classic' | 'gherkin'
          steps_actions?: Json | null
          steps_result?: string | null
          steps_data?: Json | null
          // Timestamps
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          title?: string
          description?: string | null
          steps?: string | null
          expected_result?: string | null
          priority?: 'low' | 'medium' | 'high' | 'critical'
          status?: 'draft' | 'active' | 'deprecated'
          folder_id?: string | null
          test_case_number?: number | null
          test_case_id?: string | null
          // Extended fields
          preconditions?: string | null
          postconditions?: string | null
          tags?: string[] | null
          severity?: 'low' | 'medium' | 'high' | 'critical' | null
          type?: string | null
          behavior?: 'positive' | 'negative' | 'destructive' | null
          automation?: 'manual' | 'automated' | 'to_be_automated'
          is_flaky?: boolean
          layer?: 'e2e' | 'integration' | 'unit' | 'api' | null
          steps_type?: 'classic' | 'gherkin'
          steps_actions?: Json | null
          steps_result?: string | null
          steps_data?: Json | null
          // Timestamps
          created_at?: string
          updated_at?: string
        }
      }
      folders: {
        Row: {
          id: string
          project_id: string
          name: string
          parent_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          name: string
          parent_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          name?: string
          parent_id?: string | null
          created_at?: string
        }
      }
      test_runs: {
        Row: {
          id: string
          project_id: string
          name: string
          description: string | null
          created_at: string
          created_by: string
        }
        Insert: {
          id?: string
          project_id: string
          name: string
          description?: string | null
          created_at?: string
          created_by: string
        }
        Update: {
          id?: string
          project_id?: string
          name?: string
          description?: string | null
          created_at?: string
          created_by?: string
        }
      }
      test_results: {
        Row: {
          id: string
          test_run_id: string
          test_case_id: string
          status: 'passed' | 'failed' | 'blocked' | 'skipped'
          comment: string | null
          executed_by: string
          executed_at: string
        }
        Insert: {
          id?: string
          test_run_id: string
          test_case_id: string
          status: 'passed' | 'failed' | 'blocked' | 'skipped'
          comment?: string | null
          executed_by: string
          executed_at?: string
        }
        Update: {
          id?: string
          test_run_id?: string
          test_case_id?: string
          status?: 'passed' | 'failed' | 'blocked' | 'skipped'
          comment?: string | null
          executed_by?: string
          executed_at?: string
        }
      }
      defects: {
        Row: {
          id: string
          project_id: string
          title: string
          description: string | null
          severity: 'low' | 'medium' | 'high' | 'critical'
          status: 'open' | 'in_progress' | 'resolved' | 'closed' | 'reopened'
          test_case_id: string | null
          test_result_id: string | null
          reported_by: string
          assigned_to: string | null
          created_at: string
          updated_at: string
          resolved_at: string | null
        }
        Insert: {
          id?: string
          project_id: string
          title: string
          description?: string | null
          severity?: 'low' | 'medium' | 'high' | 'critical'
          status?: 'open' | 'in_progress' | 'resolved' | 'closed' | 'reopened'
          test_case_id?: string | null
          test_result_id?: string | null
          reported_by: string
          assigned_to?: string | null
          created_at?: string
          updated_at?: string
          resolved_at?: string | null
        }
        Update: {
          id?: string
          project_id?: string
          title?: string
          description?: string | null
          severity?: 'low' | 'medium' | 'high' | 'critical'
          status?: 'open' | 'in_progress' | 'resolved' | 'closed' | 'reopened'
          test_case_id?: string | null
          test_result_id?: string | null
          reported_by?: string
          assigned_to?: string | null
          created_at?: string
          updated_at?: string
          resolved_at?: string | null
        }
      }
      shared_steps: {
        Row: {
          id: string
          project_id: string
          name: string
          description: string | null
          action: string
          expected_result: string | null
          test_data: Json | null
          tags: string[] | null
          created_at: string
          updated_at: string
          created_by: string
        }
        Insert: {
          id?: string
          project_id: string
          name: string
          description?: string | null
          action: string
          expected_result?: string | null
          test_data?: Json | null
          tags?: string[] | null
          created_at?: string
          updated_at?: string
          created_by: string
        }
        Update: {
          id?: string
          project_id?: string
          name?: string
          description?: string | null
          action?: string
          expected_result?: string | null
          test_data?: Json | null
          tags?: string[] | null
          created_at?: string
          updated_at?: string
          created_by?: string
        }
      }
      test_case_shared_steps: {
        Row: {
          id: string
          test_case_id: string
          shared_step_id: string
          step_order: number
          created_at: string
        }
        Insert: {
          id?: string
          test_case_id: string
          shared_step_id: string
          step_order: number
          created_at?: string
        }
        Update: {
          id?: string
          test_case_id?: string
          shared_step_id?: string
          step_order?: number
          created_at?: string
        }
      }
    }
  }
}
