/*
  # ChatOps 2.0 Local LLM System

  1. New Tables
    - chatops_conversations - Chat conversation sessions
    - chatops_messages - Individual messages in conversations
    - chatops_commands - Planned and executed commands
    - chatops_executions - Individual tool executions
    - chatops_memory - Vectorized memory for context retrieval
    - chatops_audit_log - Complete audit trail

  2. Security
    - Enable RLS on all tables
    - Add policies for agency-based access
    - Add policies for role-based permissions
*/

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS vector;

-- Create chatops_conversations table
CREATE TABLE IF NOT EXISTS chatops_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id uuid NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'New Conversation',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create chatops_messages table
CREATE TABLE IF NOT EXISTS chatops_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES chatops_conversations(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant', 'system', 'tool')),
  content text NOT NULL,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Create chatops_commands table
CREATE TABLE IF NOT EXISTS chatops_commands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid REFERENCES chatops_conversations(id) ON DELETE SET NULL,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  agency_id uuid NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  command_type text NOT NULL,
  plan jsonb NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'executing', 'completed', 'failed', 'cancelled')),
  approval_required boolean DEFAULT false,
  approved_by uuid REFERENCES users(id) ON DELETE SET NULL,
  approved_at timestamptz,
  signature text NOT NULL,
  ip_address inet,
  user_agent text,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create chatops_executions table
CREATE TABLE IF NOT EXISTS chatops_executions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  command_id uuid NOT NULL REFERENCES chatops_commands(id) ON DELETE CASCADE,
  tool_name text NOT NULL,
  tool_args jsonb NOT NULL,
  result jsonb,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'success', 'failed', 'rolled_back')),
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  duration_ms integer
);

-- Create chatops_memory table
CREATE TABLE IF NOT EXISTS chatops_memory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id uuid NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  content text NOT NULL,
  embedding vector(1024),
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Create chatops_audit_log table
CREATE TABLE IF NOT EXISTS chatops_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id uuid NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action text NOT NULL,
  details jsonb NOT NULL,
  ip_address inet,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_chatops_conversations_agency ON chatops_conversations(agency_id);
CREATE INDEX IF NOT EXISTS idx_chatops_conversations_user ON chatops_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_chatops_messages_conversation ON chatops_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_chatops_commands_agency ON chatops_commands(agency_id);
CREATE INDEX IF NOT EXISTS idx_chatops_commands_user ON chatops_commands(user_id);
CREATE INDEX IF NOT EXISTS idx_chatops_commands_status ON chatops_commands(status);
CREATE INDEX IF NOT EXISTS idx_chatops_executions_command ON chatops_executions(command_id);
CREATE INDEX IF NOT EXISTS idx_chatops_memory_agency ON chatops_memory(agency_id);
CREATE INDEX IF NOT EXISTS idx_chatops_audit_agency ON chatops_audit_log(agency_id);

-- Create vector similarity search index for memory
CREATE INDEX IF NOT EXISTS idx_chatops_memory_embedding ON chatops_memory USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Enable Row Level Security
ALTER TABLE chatops_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatops_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatops_commands ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatops_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatops_memory ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatops_audit_log ENABLE ROW LEVEL SECURITY;

-- Policies for chatops_conversations
CREATE POLICY "Users can view conversations in their agency"
  ON chatops_conversations FOR SELECT
  TO authenticated
  USING (
    agency_id IN (
      SELECT agency_id FROM agency_members
      WHERE user_id = auth.uid()
    )
    OR agency_id IN (
      SELECT id FROM agencies WHERE owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can create conversations in their agency"
  ON chatops_conversations FOR INSERT
  TO authenticated
  WITH CHECK (
    (
      agency_id IN (
        SELECT agency_id FROM agency_members
        WHERE user_id = auth.uid()
      )
      OR agency_id IN (
        SELECT id FROM agencies WHERE owner_id = auth.uid()
      )
    )
    AND user_id = auth.uid()
  );

CREATE POLICY "Users can update their own conversations"
  ON chatops_conversations FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Policies for chatops_messages
CREATE POLICY "Users can view messages in their agency conversations"
  ON chatops_messages FOR SELECT
  TO authenticated
  USING (
    conversation_id IN (
      SELECT id FROM chatops_conversations
      WHERE agency_id IN (
        SELECT agency_id FROM agency_members WHERE user_id = auth.uid()
      )
      OR agency_id IN (
        SELECT id FROM agencies WHERE owner_id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create messages in their conversations"
  ON chatops_messages FOR INSERT
  TO authenticated
  WITH CHECK (
    conversation_id IN (
      SELECT id FROM chatops_conversations
      WHERE agency_id IN (
        SELECT agency_id FROM agency_members WHERE user_id = auth.uid()
      )
      OR agency_id IN (
        SELECT id FROM agencies WHERE owner_id = auth.uid()
      )
    )
  );

-- Policies for chatops_commands
CREATE POLICY "Users can view commands in their agency"
  ON chatops_commands FOR SELECT
  TO authenticated
  USING (
    agency_id IN (
      SELECT agency_id FROM agency_members WHERE user_id = auth.uid()
    )
    OR agency_id IN (
      SELECT id FROM agencies WHERE owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can create commands in their agency"
  ON chatops_commands FOR INSERT
  TO authenticated
  WITH CHECK (
    (
      agency_id IN (
        SELECT agency_id FROM agency_members WHERE user_id = auth.uid()
      )
      OR agency_id IN (
        SELECT id FROM agencies WHERE owner_id = auth.uid()
      )
    )
    AND user_id = auth.uid()
  );

CREATE POLICY "Owners can approve commands"
  ON chatops_commands FOR UPDATE
  TO authenticated
  USING (
    agency_id IN (
      SELECT id FROM agencies WHERE owner_id = auth.uid()
    )
  )
  WITH CHECK (
    agency_id IN (
      SELECT id FROM agencies WHERE owner_id = auth.uid()
    )
  );

-- Policies for chatops_executions
CREATE POLICY "Users can view executions in their agency"
  ON chatops_executions FOR SELECT
  TO authenticated
  USING (
    command_id IN (
      SELECT id FROM chatops_commands
      WHERE agency_id IN (
        SELECT agency_id FROM agency_members WHERE user_id = auth.uid()
      )
      OR agency_id IN (
        SELECT id FROM agencies WHERE owner_id = auth.uid()
      )
    )
  );

CREATE POLICY "System can insert executions"
  ON chatops_executions FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "System can update executions"
  ON chatops_executions FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policies for chatops_memory
CREATE POLICY "Users can view memory in their agency"
  ON chatops_memory FOR SELECT
  TO authenticated
  USING (
    agency_id IN (
      SELECT agency_id FROM agency_members WHERE user_id = auth.uid()
    )
    OR agency_id IN (
      SELECT id FROM agencies WHERE owner_id = auth.uid()
    )
  );

CREATE POLICY "System can insert memory"
  ON chatops_memory FOR INSERT
  TO authenticated
  WITH CHECK (
    agency_id IN (
      SELECT agency_id FROM agency_members WHERE user_id = auth.uid()
    )
    OR agency_id IN (
      SELECT id FROM agencies WHERE owner_id = auth.uid()
    )
  );

-- Policies for chatops_audit_log
CREATE POLICY "Owners can view audit logs"
  ON chatops_audit_log FOR SELECT
  TO authenticated
  USING (
    agency_id IN (
      SELECT id FROM agencies WHERE owner_id = auth.uid()
    )
  );

CREATE POLICY "System can insert audit logs"
  ON chatops_audit_log FOR INSERT
  TO authenticated
  WITH CHECK (
    agency_id IN (
      SELECT agency_id FROM agency_members WHERE user_id = auth.uid()
    )
    OR agency_id IN (
      SELECT id FROM agencies WHERE owner_id = auth.uid()
    )
  );

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_chatops_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_chatops_conversations_updated_at
  BEFORE UPDATE ON chatops_conversations
  FOR EACH ROW
  EXECUTE FUNCTION update_chatops_updated_at();

CREATE TRIGGER update_chatops_commands_updated_at
  BEFORE UPDATE ON chatops_commands
  FOR EACH ROW
  EXECUTE FUNCTION update_chatops_updated_at();

-- Create function for vector similarity search
CREATE OR REPLACE FUNCTION search_chatops_memory(
  query_embedding vector(1024),
  match_agency_id uuid,
  match_count int DEFAULT 5,
  similarity_threshold float DEFAULT 0.7
)
RETURNS TABLE (
  id uuid,
  content text,
  similarity float,
  metadata jsonb,
  created_at timestamptz
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    chatops_memory.id,
    chatops_memory.content,
    1 - (chatops_memory.embedding <=> query_embedding) as similarity,
    chatops_memory.metadata,
    chatops_memory.created_at
  FROM chatops_memory
  WHERE chatops_memory.agency_id = match_agency_id
    AND 1 - (chatops_memory.embedding <=> query_embedding) > similarity_threshold
  ORDER BY chatops_memory.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;