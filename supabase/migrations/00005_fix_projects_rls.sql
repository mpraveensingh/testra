-- Fix projects RLS policy to allow viewing projects where user is a member
DROP POLICY IF EXISTS "Users can view projects they created" ON projects;

-- Policy: Users can view projects they created OR projects where they are a member
CREATE POLICY "Users can view their projects"
  ON projects
  FOR SELECT
  USING (
    created_by = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM project_members pm
      WHERE pm.project_id = projects.id
      AND pm.user_id = auth.uid()
    )
  );

-- Update policy: Users can update projects if they created them OR are an owner/admin member
DROP POLICY IF EXISTS "Project creators can update projects" ON projects;

CREATE POLICY "Project creators and admins can update projects"
  ON projects
  FOR UPDATE
  USING (
    created_by = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM project_members pm
      WHERE pm.project_id = projects.id
      AND pm.user_id = auth.uid()
      AND pm.role IN ('owner', 'admin')
    )
  );
