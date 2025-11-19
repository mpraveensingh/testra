-- Add fields for test case ID generation
ALTER TABLE test_cases
ADD COLUMN test_case_number INTEGER,
ADD COLUMN test_case_id TEXT;

-- Add project prefix field to projects table (2-char abbreviation)
ALTER TABLE projects
ADD COLUMN project_prefix VARCHAR(2);

-- Function to generate project prefix from project name
CREATE OR REPLACE FUNCTION generate_project_prefix(project_name TEXT)
RETURNS VARCHAR(2) AS $$
DECLARE
  words TEXT[];
  prefix TEXT;
BEGIN
  -- Split project name into words
  words := string_to_array(project_name, ' ');

  -- If multiple words, take first letter of first two words
  IF array_length(words, 1) >= 2 THEN
    prefix := UPPER(substring(words[1], 1, 1) || substring(words[2], 1, 1));
  -- If single word, take first two characters
  ELSE
    prefix := UPPER(substring(project_name, 1, 2));
  END IF;

  RETURN prefix;
END;
$$ LANGUAGE plpgsql;

-- Function to get next test case number for a project
CREATE OR REPLACE FUNCTION get_next_test_case_number(proj_id UUID)
RETURNS INTEGER AS $$
DECLARE
  next_number INTEGER;
BEGIN
  -- Get the maximum test case number for this project and add 1
  SELECT COALESCE(MAX(test_case_number), 0) + 1
  INTO next_number
  FROM test_cases
  WHERE project_id = proj_id;

  RETURN next_number;
END;
$$ LANGUAGE plpgsql;

-- Trigger function to auto-generate test case ID on insert
CREATE OR REPLACE FUNCTION set_test_case_id()
RETURNS TRIGGER AS $$
DECLARE
  proj_prefix VARCHAR(2);
  next_num INTEGER;
BEGIN
  -- Get or create project prefix
  SELECT project_prefix INTO proj_prefix
  FROM projects
  WHERE id = NEW.project_id;

  -- If project doesn't have a prefix yet, generate one
  IF proj_prefix IS NULL THEN
    SELECT generate_project_prefix(name) INTO proj_prefix
    FROM projects
    WHERE id = NEW.project_id;

    -- Update the project with the generated prefix
    UPDATE projects
    SET project_prefix = proj_prefix
    WHERE id = NEW.project_id;
  END IF;

  -- Get next test case number for this project
  next_num := get_next_test_case_number(NEW.project_id);

  -- Set the test case number and ID
  NEW.test_case_number := next_num;
  NEW.test_case_id := proj_prefix || '-' || LPAD(next_num::TEXT, 3, '0');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-generate test case ID before insert
DROP TRIGGER IF EXISTS trigger_set_test_case_id ON test_cases;
CREATE TRIGGER trigger_set_test_case_id
  BEFORE INSERT ON test_cases
  FOR EACH ROW
  EXECUTE FUNCTION set_test_case_id();

-- Update existing projects with prefixes
UPDATE projects
SET project_prefix = generate_project_prefix(name)
WHERE project_prefix IS NULL;

-- Update existing test cases with IDs (in order of creation)
DO $$
DECLARE
  proj RECORD;
  tc RECORD;
  counter INTEGER;
BEGIN
  -- For each project
  FOR proj IN SELECT id, project_prefix FROM projects LOOP
    counter := 1;

    -- For each test case in this project (ordered by creation date)
    FOR tc IN
      SELECT id
      FROM test_cases
      WHERE project_id = proj.id
      ORDER BY created_at ASC
    LOOP
      -- Update test case with number and ID
      UPDATE test_cases
      SET
        test_case_number = counter,
        test_case_id = proj.project_prefix || '-' || LPAD(counter::TEXT, 3, '0')
      WHERE id = tc.id;

      counter := counter + 1;
    END LOOP;
  END LOOP;
END $$;

-- Create index for faster lookups
CREATE INDEX idx_test_cases_test_case_id ON test_cases(test_case_id);
CREATE INDEX idx_test_cases_project_number ON test_cases(project_id, test_case_number);
