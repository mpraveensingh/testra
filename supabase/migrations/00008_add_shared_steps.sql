-- Add shared steps feature
-- This migration creates tables and relationships for reusable test steps

-- Create shared_steps table for reusable step library
CREATE TABLE shared_steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    action TEXT NOT NULL,
    expected_result TEXT,
    test_data JSONB,
    tags TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Create junction table for test cases that reference shared steps
-- This allows shared steps to be reused across multiple test cases
CREATE TABLE test_case_shared_steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    test_case_id UUID NOT NULL REFERENCES test_cases(id) ON DELETE CASCADE,
    shared_step_id UUID NOT NULL REFERENCES shared_steps(id) ON DELETE CASCADE,
    step_order INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    UNIQUE(test_case_id, step_order)
);

-- Create indexes for performance
CREATE INDEX idx_shared_steps_project_id ON shared_steps(project_id);
CREATE INDEX idx_shared_steps_created_by ON shared_steps(created_by);
CREATE INDEX idx_shared_steps_tags ON shared_steps USING GIN(tags) WHERE tags IS NOT NULL;
CREATE INDEX idx_test_case_shared_steps_test_case_id ON test_case_shared_steps(test_case_id);
CREATE INDEX idx_test_case_shared_steps_shared_step_id ON test_case_shared_steps(shared_step_id);
CREATE INDEX idx_test_case_shared_steps_order ON test_case_shared_steps(test_case_id, step_order);

-- Create trigger for shared_steps updated_at
CREATE TRIGGER update_shared_steps_updated_at
    BEFORE UPDATE ON shared_steps
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE shared_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_case_shared_steps ENABLE ROW LEVEL SECURITY;

-- RLS Policies for shared_steps
CREATE POLICY "Users can view shared steps in their projects" ON shared_steps
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = shared_steps.project_id
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can create shared steps in their projects" ON shared_steps
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = shared_steps.project_id
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can update shared steps in their projects" ON shared_steps
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = shared_steps.project_id
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can delete shared steps in their projects" ON shared_steps
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = shared_steps.project_id
            AND projects.created_by = auth.uid()
        )
    );

-- RLS Policies for test_case_shared_steps
CREATE POLICY "Users can view test case shared steps in their projects" ON test_case_shared_steps
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM test_cases
            JOIN projects ON projects.id = test_cases.project_id
            WHERE test_cases.id = test_case_shared_steps.test_case_id
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can create test case shared steps in their projects" ON test_case_shared_steps
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM test_cases
            JOIN projects ON projects.id = test_cases.project_id
            WHERE test_cases.id = test_case_shared_steps.test_case_id
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can update test case shared steps in their projects" ON test_case_shared_steps
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM test_cases
            JOIN projects ON projects.id = test_cases.project_id
            WHERE test_cases.id = test_case_shared_steps.test_case_id
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can delete test case shared steps in their projects" ON test_case_shared_steps
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM test_cases
            JOIN projects ON projects.id = test_cases.project_id
            WHERE test_cases.id = test_case_shared_steps.test_case_id
            AND projects.created_by = auth.uid()
        )
    );

-- Add comments to document the tables
COMMENT ON TABLE shared_steps IS 'Reusable test steps that can be referenced by multiple test cases';
COMMENT ON TABLE test_case_shared_steps IS 'Junction table linking test cases to shared steps with ordering';
COMMENT ON COLUMN shared_steps.action IS 'The action to perform in this step';
COMMENT ON COLUMN shared_steps.expected_result IS 'What should happen after performing the action';
COMMENT ON COLUMN shared_steps.test_data IS 'Test data needed for this step in JSON format';
COMMENT ON COLUMN test_case_shared_steps.step_order IS 'Order of the shared step within the test case';
