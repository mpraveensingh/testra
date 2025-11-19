-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create projects table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Create folders table
CREATE TABLE folders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    parent_id UUID REFERENCES folders(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create test_cases table
CREATE TABLE test_cases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    steps TEXT,
    expected_result TEXT,
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('draft', 'active', 'deprecated')),
    folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create test_runs table
CREATE TABLE test_runs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Create test_results table
CREATE TABLE test_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    test_run_id UUID NOT NULL REFERENCES test_runs(id) ON DELETE CASCADE,
    test_case_id UUID NOT NULL REFERENCES test_cases(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL CHECK (status IN ('passed', 'failed', 'blocked', 'skipped')),
    comment TEXT,
    executed_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    executed_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    UNIQUE(test_run_id, test_case_id)
);

-- Create indexes for better performance
CREATE INDEX idx_projects_created_by ON projects(created_by);
CREATE INDEX idx_folders_project_id ON folders(project_id);
CREATE INDEX idx_folders_parent_id ON folders(parent_id);
CREATE INDEX idx_test_cases_project_id ON test_cases(project_id);
CREATE INDEX idx_test_cases_folder_id ON test_cases(folder_id);
CREATE INDEX idx_test_runs_project_id ON test_runs(project_id);
CREATE INDEX idx_test_results_test_run_id ON test_results(test_run_id);
CREATE INDEX idx_test_results_test_case_id ON test_results(test_case_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc', NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for test_cases
CREATE TRIGGER update_test_cases_updated_at
    BEFORE UPDATE ON test_cases
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_results ENABLE ROW LEVEL SECURITY;

-- RLS Policies for projects
CREATE POLICY "Users can view projects they created" ON projects
    FOR SELECT USING (auth.uid() = created_by);

CREATE POLICY "Users can create projects" ON projects
    FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own projects" ON projects
    FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own projects" ON projects
    FOR DELETE USING (auth.uid() = created_by);

-- RLS Policies for folders
CREATE POLICY "Users can view folders in their projects" ON folders
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = folders.project_id 
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can create folders in their projects" ON folders
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = folders.project_id 
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can update folders in their projects" ON folders
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = folders.project_id 
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can delete folders in their projects" ON folders
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = folders.project_id 
            AND projects.created_by = auth.uid()
        )
    );

-- RLS Policies for test_cases
CREATE POLICY "Users can view test cases in their projects" ON test_cases
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = test_cases.project_id 
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can create test cases in their projects" ON test_cases
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = test_cases.project_id 
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can update test cases in their projects" ON test_cases
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = test_cases.project_id 
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can delete test cases in their projects" ON test_cases
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = test_cases.project_id 
            AND projects.created_by = auth.uid()
        )
    );

-- RLS Policies for test_runs
CREATE POLICY "Users can view test runs in their projects" ON test_runs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = test_runs.project_id 
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can create test runs in their projects" ON test_runs
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = test_runs.project_id 
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can update test runs in their projects" ON test_runs
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = test_runs.project_id 
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can delete test runs in their projects" ON test_runs
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = test_runs.project_id 
            AND projects.created_by = auth.uid()
        )
    );

-- RLS Policies for test_results
CREATE POLICY "Users can view test results in their projects" ON test_results
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM test_runs 
            JOIN projects ON projects.id = test_runs.project_id
            WHERE test_runs.id = test_results.test_run_id 
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can create test results in their projects" ON test_results
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM test_runs 
            JOIN projects ON projects.id = test_runs.project_id
            WHERE test_runs.id = test_results.test_run_id 
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can update test results in their projects" ON test_results
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM test_runs 
            JOIN projects ON projects.id = test_runs.project_id
            WHERE test_runs.id = test_results.test_run_id 
            AND projects.created_by = auth.uid()
        )
    );

CREATE POLICY "Users can delete test results in their projects" ON test_results
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM test_runs 
            JOIN projects ON projects.id = test_runs.project_id
            WHERE test_runs.id = test_results.test_run_id 
            AND projects.created_by = auth.uid()
        )
    );
