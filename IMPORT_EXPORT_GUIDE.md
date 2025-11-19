# Import/Export Guide

## Overview

Testra supports importing and exporting data in both CSV and JSON formats for:
- **Test Cases**
- **Defects**
- **Test Results** (export only)

This allows you to:
- Bulk import test cases from spreadsheets
- Backup your data
- Share data between projects
- Migrate from other test management tools

---

## Export Features

### Export Test Cases

**Location:** Test Cases tab

**Available Formats:**
- CSV - For spreadsheet applications (Excel, Google Sheets)
- JSON - For programmatic processing

**What's Exported:**
- Title
- Description
- Steps
- Expected Result
- Priority (low, medium, high, critical)
- Status (draft, active, deprecated)

**How to Export:**
1. Go to Test Cases tab
2. Click **"Export CSV"** or **"Export JSON"**
3. File downloads automatically

### Export Defects

**Location:** Defects tab

**Available Formats:**
- CSV
- JSON

**What's Exported:**
- Title
- Description
- Severity (critical, high, medium, low)
- Status (open, in_progress, resolved, closed)

**How to Export:**
1. Go to Defects tab
2. Click **"Export CSV"** or **"Export JSON"**
3. File downloads automatically

### Export Test Results

**Location:** Results & Reports tab

**Format:** CSV only

**What's Exported:**
- Run Name
- Date
- Total Tests
- Passed
- Failed
- Blocked
- Skipped
- Pass Rate

**How to Export:**
1. Go to Results & Reports tab
2. Click **"Export to CSV"** button
3. File downloads automatically

---

## Import Features

### Import Test Cases

**Supported Formats:**
- CSV (.csv)
- JSON (.json)

**CSV Format:**
```csv
Title,Description,Steps,Expected Result,Priority,Status
"Test login","Verify login works","1. Open app\n2. Enter credentials","Should login",high,active
```

**JSON Format:**
```json
[
  {
    "title": "Test login",
    "description": "Verify login works",
    "steps": "1. Open app\n2. Enter credentials",
    "expected_result": "Should login",
    "priority": "high",
    "status": "active"
  }
]
```

**Field Requirements:**
- **Title**: Required (rows without title are skipped)
- **Description**: Optional
- **Steps**: Optional
- **Expected Result**: Optional
- **Priority**: Optional (defaults to 'medium'). Valid values: low, medium, high, critical
- **Status**: Optional (defaults to 'active'). Valid values: draft, active, deprecated

**How to Import:**
1. Go to Test Cases tab
2. Click **"Import"** button
3. Select CSV or JSON file
4. Review format requirements in modal
5. Click **"Import"**
6. Wait for success message
7. Test cases are added to the project

### Import Defects

**Supported Formats:**
- CSV (.csv)
- JSON (.json)

**CSV Format:**
```csv
Title,Description,Severity,Status
"Login broken","Login button doesn't work",critical,open
```

**JSON Format:**
```json
[
  {
    "title": "Login broken",
    "description": "Login button doesn't work",
    "severity": "critical",
    "status": "open"
  }
]
```

**Field Requirements:**
- **Title**: Required
- **Description**: Optional
- **Severity**: Optional (defaults to 'medium'). Valid values: critical, high, medium, low
- **Status**: Optional (defaults to 'open'). Valid values: open, in_progress, resolved, closed

**How to Import:**
1. Go to Defects tab
2. Click **"Import"** button
3. Select CSV or JSON file
4. Review format requirements
5. Click **"Import"**
6. Defects are added to the project

---

## Sample Templates

Sample template files are provided in `/sample_templates/`:

### Test Cases
- `test_cases_template.csv` - CSV format example
- `test_cases_template.json` - JSON format example

### Defects
- `defects_template.csv` - CSV format example
- `defects_template.json` - JSON format example

**Usage:**
1. Download the appropriate template
2. Replace sample data with your own
3. Import the file

---

## Tips & Best Practices

### CSV Tips
1. **Quotes**: Wrap text in quotes if it contains commas or line breaks
2. **Line Breaks**: Use `\n` for line breaks in steps
3. **Excel**: Save as "CSV UTF-8" for best compatibility
4. **Special Characters**: Use double quotes (`""`) to escape quotes

### JSON Tips
1. **Array Format**: JSON must be an array of objects `[{}, {}]`
2. **Line Breaks**: Use `\n` for line breaks in multi-line fields
3. **Validation**: Use a JSON validator before importing
4. **Encoding**: Save as UTF-8

### General Tips
1. **Start Small**: Import 5-10 items first to test the format
2. **Backup First**: Export existing data before bulk import
3. **Required Fields**: Ensure all required fields are present
4. **Valid Values**: Use only valid priority/severity/status values
5. **Duplicates**: Imports always create new records (no duplicate checking)

---

## Format Reference

### Priority Values (Test Cases)
- `low`
- `medium` (default)
- `high`
- `critical`

### Status Values (Test Cases)
- `draft`
- `active` (default)
- `deprecated`

### Severity Values (Defects)
- `low`
- `medium` (default)
- `high`
- `critical`

### Status Values (Defects)
- `open` (default)
- `in_progress`
- `resolved`
- `closed`

---

## Common Issues

### Import Fails

**Problem:** "CSV file is empty or invalid"
**Solution:** Ensure file has headers and at least one data row

**Problem:** "JSON file must contain an array"
**Solution:** JSON must start with `[` and end with `]`

**Problem:** No data imported
**Solution:** Check that Title field is not empty for all rows

### Excel Issues

**Problem:** Special characters appear wrong
**Solution:**
1. In Excel: File → Save As
2. Select "CSV UTF-8 (Comma delimited)"
3. Save and import

**Problem:** Line breaks don't work
**Solution:** In Excel, use Alt+Enter for line breaks, not just Enter

### JSON Formatting

**Problem:** JSON parse error
**Solution:**
1. Validate JSON at jsonlint.com
2. Ensure all quotes are properly escaped
3. Check for trailing commas

---

## Migration from Other Tools

### From Excel/Google Sheets
1. Export as CSV
2. Rename columns to match format
3. Import to Testra

### From Jira
1. Export issues as CSV
2. Map fields (Summary → Title, Description → Description, Priority → Priority)
3. Import to Testra

### From TestRail
1. Export test cases as CSV
2. Map fields accordingly
3. Import to Testra

---

## Automation

### Programmatic Export
```javascript
// Example: Export via script
const exportData = testCases.map(tc => ({
  title: tc.title,
  description: tc.description,
  steps: tc.steps,
  expected_result: tc.expected_result,
  priority: tc.priority,
  status: tc.status
}))

const json = JSON.stringify(exportData, null, 2)
// Save or process as needed
```

### Bulk Operations
For large imports (>100 items):
1. Split into smaller batches
2. Import one batch at a time
3. Verify each batch before proceeding

---

## Support

For issues with import/export:
1. Check file format matches examples
2. Verify field values are valid
3. Try sample templates first
4. Review browser console for detailed errors

---

**Need Help?** See the main DOCUMENTATION.md or QUICK_START.md files.
