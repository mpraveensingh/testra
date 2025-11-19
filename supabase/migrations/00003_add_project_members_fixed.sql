-- Clean up: Drop all existing policies first
DROP POLICY IF EXISTS "Users can view project members" ON project_members;
DROP POLICY IF EXISTS "Owners and admins can add members" ON project_members;
DROP POLICY IF EXISTS "Owners and admins can update members" ON project_members;
DROP POLICY IF EXISTS "Owners and admins can remove members" ON project_members;
DROP POLICY IF EXISTS "Users can view their projects" ON projects;
DROP POLICY IF EXISTS "Users can view projects they created" ON projects;
DROP POLICY IF EXISTS "Users can create projects" ON projects;
DROP POLICY IF EXISTS "Project creators can update projects" ON projects;
DROP POLICY IF EXISTS "Owners and admins can update projects" ON projects;
DROP POLICY IF EXISTS "Project creators can delete projects" ON projects;
DROP POLICY IF EXISTS "Only owners can delete projects" ON projects;

-- Drop trigger if exists
DROP TRIGGER IF EXISTS on_project_created ON projects;
DROP FUNCTION IF EXISTS add_project_owner();

-- Drop table if exists
DROP TABLE IF EXISTS project_members;

-- Create project_members table for team management
CREATE TABLE project_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'editor', 'viewer')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(project_id, user_id)
);

-- Create indexes for faster lookups
CREATE INDEX idx_project_members_project_id ON project_members(project_id);
CREATE INDEX idx_project_members_user_id ON project_members(user_id);

-- Enable RLS
ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view members if they created the project or if viewing their own record
CREATE POLICY "Users can view project members"
  ON project_members
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_members.project_id
      AND p.created_by = auth.uid()
    )
    OR
    project_members.user_id = auth.uid()
  );

-- Policy: Allow inserting if adding yourself as owner OR if you created the project
CREATE POLICY "Owners and admins can add members"
  ON project_members
  FOR INSERT
  WITH CHECK (
    (project_members.user_id = auth.uid() AND project_members.role = 'owner') OR
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_members.project_id
      AND p.created_by = auth.uid()
    )
  );

-- Policy: Project creators can update members
CREATE POLICY "Owners and admins can update members"
  ON project_members
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_members.project_id
      AND p.created_by = auth.uid()
    )
  );

-- Policy: Project creators can remove members
CREATE POLICY "Owners and admins can remove members"
  ON project_members
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_members.project_id
      AND p.created_by = auth.uid()
    )
  );

-- Add project owner as member when project is created
CREATE OR REPLACE FUNCTION add_project_owner()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO project_members (project_id, user_id, role)
  VALUES (NEW.id, NEW.created_by, 'owner');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to add owner when project is created
CREATE TRIGGER on_project_created
  AFTER INSERT ON projects
  FOR EACH ROW
  EXECUTE FUNCTION add_project_owner();

-- Update projects RLS policies to use created_by only (no circular dependency)
DROP POLICY IF EXISTS "Users can view projects they created" ON projects;
DROP POLICY IF EXISTS "Users can create projects" ON projects;
DROP POLICY IF EXISTS "Users can update their own projects" ON projects;
DROP POLICY IF EXISTS "Users can delete their own projects" ON projects;

-- Policy: Users can view projects they created
CREATE POLICY "Users can view projects they created"
  ON projects
  FOR SELECT
  USING (created_by = auth.uid());

-- Policy: Any authenticated user can create projects
CREATE POLICY "Users can create projects"
  ON projects
  FOR INSERT
  WITH CHECK (auth.uid() = created_by);

-- Policy: Only project creators can update projects
CREATE POLICY "Project creators can update projects"
  ON projects
  FOR UPDATE
  USING (created_by = auth.uid());

-- Policy: Only project creators can delete projects
CREATE POLICY "Project creators can delete projects"
  ON projects
  FOR DELETE
  USING (created_by = auth.uid());

-- Migrate existing projects to have the creator as owner
INSERT INTO project_members (project_id, user_id, role)
SELECT id, created_by, 'owner'
FROM projects
WHERE NOT EXISTS (
  SELECT 1 FROM project_members pm
  WHERE pm.project_id = projects.id
  AND pm.user_id = projects.created_by
);
