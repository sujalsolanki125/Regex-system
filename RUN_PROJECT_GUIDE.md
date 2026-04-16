# Run Project Guide

Use these steps to run the project and get the final JSON output.

## 1. Open terminal in project folder

```powershell
cd D:\regex\project
```

## 2. Install dependencies

Run this once if packages are not installed yet:

```powershell
npm install
```

## 3. Start the server

```powershell
node server.js
```

You should see:

```text
Server running on http://localhost:3000
```

## 4. Put input file in uploads folder

Place your `.docx`, `.xlsx`, or `.xls` file in:

```text
D:\regex\project\uploads
```

Example file:

```text
D:\regex\project\uploads\test_questions.docx
```

## 5. Send file to extract API

Open a second terminal in the same folder:

```powershell
cd D:\regex\project
```

Run one of these commands based on file type:

### DOCX

```powershell
curl.exe -X POST -F "file=@uploads\test_questions.docx" http://localhost:3000/api/extract
```

### XLSX

```powershell
curl.exe -X POST -F "file=@uploads\your_file.xlsx" http://localhost:3000/api/extract
```

### XLS

```powershell
curl.exe -X POST -F "file=@uploads\your_file.xls" http://localhost:3000/api/extract
```

## 6. Get the final output JSON

The API creates a new `.json` file in:

```text
D:\regex\project\outputs
```

To see the latest output file:

```powershell
Get-ChildItem outputs | Sort-Object LastWriteTime -Descending | Select-Object -First 5 Name,LastWriteTime,Length
```

## 7. Open latest output in browser

You can also use the latest-output API:

```text
http://localhost:3000/api/outputs/latest
```

## 8. Important notes

- Just placing the file in `uploads` will not generate output.
- You must call `POST /api/extract` to create the JSON file.
- Output is saved in `outputs` and also returned in the API response.
- Keep the server running while sending the file.
