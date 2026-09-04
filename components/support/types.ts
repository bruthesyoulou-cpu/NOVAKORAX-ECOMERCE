export type SupportTicket = {
  id: string;
  user_id: string;
  user_name: string;
  order_id: string | null;
  status: 'open' | 'in_progress' | 'resolved';
  priority: 'low' | 'normal' | 'critical';
  subject: string;
  assigned_agent_id: string | null;
  created_at: string;
  updated_at: string;
};

export type SupportMessage = {
  id: string;
  ticket_id: string;
  sender_id: string;
  sender_role: 'client' | 'agent' | 'ai';
  content: string;
  media_url?: string;
  created_at: string;
};

export type KathDiagnosis = {
  sentiment: 'Serein' | 'Impatient' | 'Mécontent';
  summary_bullets: string[];
  smart_reply: string;
  recommended_action: string;
};
