-- Create defects table
CREATE TABLE defects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed', 'reopened')),
    test_case_id UUID REFERENCES test_cases(id) ON DELETE SET NULL,
    test_result_id UUID REFERENCES test_results(id) ON DELETE SET NULL,
    reported_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes
CREATE INDEX idx_defects_project_id ON defects(project_id);
CREATE INDEX idx_defects_test_case_id ON defects(test_case_id);
CREATE INDEX idx_defects_test_result_id ON defects(test_result_id);
CREATE INDEX idx_defects_status ON defects(status);
CREATE INDEX idx_defects_severity ON defects(severity);

-- Create trigger for updated_at
CREATE TRIGGER update_defects_updated_at
    BEFORE UPDATE ON defects
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS
ALTER TABLE defects ENABLE ROW LEVEL SECURITY;

-- RLS Policies for defects
CREATE POLICY "Users can view defects in their projects" ON defects
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = defects.project_id
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can create defects in their projects" ON defects
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = defects.project_id
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can update defects in their projects" ON defects
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = defects.project_id
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can delete defects in their projects" ON defects
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = defects.project_id
            AND projects.created_by = auth.uid()
        )
    );
