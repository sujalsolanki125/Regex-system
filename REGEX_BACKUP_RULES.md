# Regex Backup Rules

Date: 2026-04-16

This file is the backup reference for the current extraction system.
If regex rules change in the future, restore behavior using the rules below.

## Current Parsing Theme

The parser is question-block based.

1. Each question starts with a question header like `Q1`, `Q2`, `Question 3`, or `3.`.
2. Everything after the question header is part of the question statement until the first option line starts.
3. Formula lines are part of the statement, even if they appear after blank lines.
4. Options must appear as separate lines.
5. Answer, subject, chapter, marks, tags, difficulty, and explanation are parsed from the same block.

## Supported Question Start Patterns

- `Q1. ...`
- `Q2: ...`
- `Q3) ...`
- `Question 4 ...`
- `4. ...`

### Internal question start rule

- `questionStart`
- `questionNumber`

## Statement Rule

The statement includes:

- the main question text
- formula lines
- math symbols and ASCII formula text
- any additional statement lines before the first option line

The statement stops only when the first option line starts.

### Important

Blank lines do not end the statement anymore.

## Option Rules

Each option must be on its own line.

Supported formats:

- `A) option text`
- `B) option text`
- `C) option text`
- `D) option text`
- `(A) option text`
- `(B) option text`
- `(C) option text`
- `(D) option text`
- `A. option text`
- `B. option text`
- `C. option text`
- `D. option text`

## Answer Rule

Supported answer lines:

- `Ans: A`
- `Ans. B`
- `Answer: C`
- `Correct Answer: D`
- `Key: A`

## Metadata Rules

Supported metadata lines:

- `Subject: Physics`
- `Chapter: Laws of Motion`
- `Difficulty: Easy`
- `Difficulty: Medium`
- `Difficulty: Hard`
- `Marks: 2`
- `Negative Marks: 0.66`
- `Tags: kinetic energy, work`
- `Year: 2024`
- `PYQ: Yes`

Combined metadata line also works:

- `Subject: Physics | Chapter: Laws of Motion | Difficulty: Medium | Marks: 2 | Negative Marks: 0.66`

## File Behavior

### Word extraction
- Uses Mammoth to read `.docx` text.
- Splits the document into blocks using question headers.
- Each block is parsed independently.

### Excel extraction
- `.xlsx` uses the first row as headers.
- `.xls` uses table rows converted into JSON.
- Supported columns:
  - `Question` or `Statement`
  - `Option A`
  - `Option B`
  - `Option C`
  - `Option D`
  - `Answer`
  - `Marks`
  - `Subject`
  - `Chapter`
  - `Difficulty`
  - `Negative Marks`
  - `Tags`
  - `Explanation`
  - `Year`
  - `PYQ`

## Current Output Folder

Generated JSON output is written to:

- `D:\regex\project\outputs`

## Important Recovery Notes

If parsing breaks later:

1. Check [project/regexConfig.js](project/regexConfig.js)
2. Check [project/extractors/regexMapper.js](project/extractors/regexMapper.js)
3. Check [project/extractors/wordExtractor.js](project/extractors/wordExtractor.js)
4. Re-run extraction with a known sample file
5. Compare latest output in [project/outputs](project/outputs)

## Good Document Structure for Best Accuracy

Example block:

```text
Q1. Question text here
Formula: ASCII formula line here
A) Option 1
B) Option 2
C) Option 3
D) Option 4
Ans: C
Explanation: short explanation
Subject: Physics | Chapter: Topic | Difficulty: Medium | Marks: 2 | Negative Marks: 0.66
Tags: tag1, tag2
```

## Notes

- Keep one question per block.
- Keep options separated from statement.
- Keep formulas before the first option line.
- Avoid merging options into the question paragraph.
