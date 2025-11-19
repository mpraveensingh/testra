-- Create invitations table
CREATE TABLE IF NOT EXISTS project_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'editor', 'viewer')),
  invited_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days'),
  UNIQUE(project_id, email, status)
);

-- Create index for faster lookups
CREATE INDEX idx_invitations_project_id ON project_invitations(project_id);
CREATE INDEX idx_invitations_email ON project_invitations(email);
CREATE INDEX idx_invitations_token ON project_invitations(token);
CREATE INDEX idx_invitations_status ON project_invitations(status);

-- Enable RLS
ALTER TABLE project_invitations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view invitations for projects they created
CREATE POLICY "Project creators can view invitations"
  ON project_invitations
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_invitations.project_id
      AND p.created_by = auth.uid()
    )
    OR
    invited_by = auth.uid()
  );

-- Policy: Project creators can create invitations
CREATE POLICY "Project creators can create invitations"
  ON project_invitations
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_invitations.project_id
      AND p.created_by = auth.uid()
    )
    AND invited_by = auth.uid()
  );

-- Policy: Project creators can delete invitations
CREATE POLICY "Project creators can delete invitations"
  ON project_invitations
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_invitations.project_id
      AND p.created_by = auth.uid()
    )
  );

-- Policy: Anyone can update invitations they were sent (for acceptance)
CREATE POLICY "Users can accept their invitations"
  ON project_invitations
  FOR UPDATE
  USING (
    email = (SELECT email FROM auth.users WHERE id = auth.uid())
    OR
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_invitations.project_id
      AND p.created_by = auth.uid()
    )
  );

-- Function to generate invitation token
CREATE OR REPLACE FUNCTION generate_invitation_token()
RETURNS TEXT AS $$
BEGIN
  RETURN encode(gen_random_bytes(32), 'base64');
END;
$$ LANGUAGE plpgsql;

-- Function to accept invitation
CREATE OR REPLACE FUNCTION accept_invitation(invitation_token TEXT)
RETURNS JSON AS $$
DECLARE
  v_invitation project_invitations;
  v_user_email TEXT;
  v_result JSON;
BEGIN
  -- Get current user's email
  SELECT email INTO v_user_email
  FROM auth.users
  WHERE id = auth.uid();

  -- Find the invitation
  SELECT * INTO v_invitation
  FROM project_invitations
  WHERE token = invitation_token
  AND status = 'pending'
  AND expires_at > NOW();

  -- Check if invitation exists and matches user's email
  IF v_invitation IS NULL THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Invitation not found or expired'
    );
  END IF;

  IF v_invitation.email != v_user_email THEN
    RETURN json_build_object(
      'success', false,
      'error', 'This invitation was sent to a different email address'
    );
  END IF;

  -- Check if user is already a member
  IF EXISTS (
    SELECT 1 FROM project_members
    WHERE project_id = v_invitation.project_id
    AND user_id = auth.uid()
  ) THEN
    -- Update invitation status
    UPDATE project_invitations
    SET status = 'accepted'
    WHERE id = v_invitation.id;

    RETURN json_build_object(
      'success', false,
      'error', 'You are already a member of this project'
    );
  END IF;

  -- Add user to project
  INSERT INTO project_members (project_id, user_id, role)
  VALUES (v_invitation.project_id, auth.uid(), v_invitation.role);

  -- Update invitation status
  UPDATE project_invitations
  SET status = 'accepted'
  WHERE id = v_invitation.id;

  RETURN json_build_object(
    'success', true,
    'project_id', v_invitation.project_id,
    'role', v_invitation.role
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
