-- Add extended test case fields
-- This migration adds additional fields to support more comprehensive test case management

-- Add new columns to test_cases table
ALTER TABLE test_cases
ADD COLUMN IF NOT EXISTS preconditions TEXT,
ADD COLUMN IF NOT EXISTS postconditions TEXT,
ADD COLUMN IF NOT EXISTS tags TEXT[],
ADD COLUMN IF NOT EXISTS severity VARCHAR(20) CHECK (severity IN ('low', 'medium', 'high', 'critical')),
ADD COLUMN IF NOT EXISTS type VARCHAR(50),
ADD COLUMN IF NOT EXISTS behavior VARCHAR(20) CHECK (behavior IN ('positive', 'negative', 'destructive')),
ADD COLUMN IF NOT EXISTS automation VARCHAR(20) DEFAULT 'manual' CHECK (automation IN ('manual', 'automated', 'to_be_automated')),
ADD COLUMN IF NOT EXISTS is_flaky BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS layer VARCHAR(20) CHECK (layer IN ('e2e', 'integration', 'unit', 'api')),
ADD COLUMN IF NOT EXISTS steps_type VARCHAR(20) DEFAULT 'classic' CHECK (steps_type IN ('classic', 'gherkin')),
ADD COLUMN IF NOT EXISTS steps_actions JSONB,
ADD COLUMN IF NOT EXISTS steps_result TEXT,
ADD COLUMN IF NOT EXISTS steps_data JSONB;

-- Add comments to document the new fields
COMMENT ON COLUMN test_cases.preconditions IS 'Setup and conditions required before executing the test';
COMMENT ON COLUMN test_cases.postconditions IS 'Cleanup and expected state after test execution';
COMMENT ON COLUMN test_cases.tags IS 'Array of tags for categorizing and filtering test cases';
COMMENT ON COLUMN test_cases.severity IS 'Impact severity if this test fails (low, medium, high, critical)';
COMMENT ON COLUMN test_cases.type IS 'Test type: functional, regression, smoke, integration, performance, security, etc.';
COMMENT ON COLUMN test_cases.behavior IS 'Test behavior type: positive (happy path), negative (error cases), destructive (data deletion)';
COMMENT ON COLUMN test_cases.automation IS 'Automation status: manual, automated, or to_be_automated';
COMMENT ON COLUMN test_cases.is_flaky IS 'Flag indicating if this test is known to have intermittent failures';
COMMENT ON COLUMN test_cases.layer IS 'Testing layer: e2e (end-to-end), integration, unit, or api';
COMMENT ON COLUMN test_cases.steps_type IS 'Format of test steps: classic (numbered steps) or gherkin (Given/When/Then)';
COMMENT ON COLUMN test_cases.steps_actions IS 'Structured JSON array of step actions for programmatic access';
COMMENT ON COLUMN test_cases.steps_result IS 'Expected result for structured steps (complements steps_actions)';
COMMENT ON COLUMN test_cases.steps_data IS 'Test data in JSON format for data-driven testing';

-- Create indexes for frequently queried fields
CREATE INDEX IF NOT EXISTS idx_test_cases_severity ON test_cases(severity) WHERE severity IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_test_cases_type ON test_cases(type) WHERE type IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_test_cases_automation ON test_cases(automation);
CREATE INDEX IF NOT EXISTS idx_test_cases_is_flaky ON test_cases(is_flaky) WHERE is_flaky = true;
CREATE INDEX IF NOT EXISTS idx_test_cases_layer ON test_cases(layer) WHERE layer IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_test_cases_tags ON test_cases USING GIN(tags) WHERE tags IS NOT NULL;

-- Note: Existing fields 'steps' and 'expected_result' are retained for backward compatibility
-- Users can choose between:
-- 1. Simple format: Use 'steps' (text) and 'expected_result' (text)
-- 2. Structured format: Use 'steps_type', 'steps_actions', 'steps_result', 'steps_data'
