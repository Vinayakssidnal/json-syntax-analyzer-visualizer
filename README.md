# JSON Syntax Analyzer and Visualizer

A Compiler Design demonstration application featuring a React/Vite frontend and Flask backend. It provides JSON syntax validation, lexical token visualization, formatting, minification, parsing, and interactive hierarchical visualization.

Python's built-in `json` module performs syntax parsing. A separate lightweight scanner recognizes JSON-shaped tokens for the lexical-analysis display; it is not the parser.

## Features

- **JSON Syntax Validation:** Detects valid and malformed JSON input.
- **Lexical Analysis:** Displays recognized JSON tokens.
- **Syntax Analysis:** Uses Python's built-in JSON parser to validate and parse input.
- **JSON Formatting:** Converts JSON into readable, indented output.
- **JSON Minification:** Removes unnecessary whitespace.
- **Interactive Visualization:** Represents parsed JSON data as a hierarchical graph.
- **Error Reporting:** Displays parser errors and their locations.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Python, Flask |
| JSON Parsing | Python `json` module |
| Graph Visualization | React Flow |
| Graph Layout | Dagre |

## Project Structure

```text
CD/
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   └── tests/
│       └── test_app.py
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── JsonTree.jsx
│       ├── main.jsx
│       └── styles.css
├── .gitignore
└── README.md
```

## Requirements

- Python 3.9+
- Node.js 20.19+ or 22.12+
- npm

## Run Locally

### 1. Start the Flask Backend

Open a terminal:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

The Flask API runs at:

`http://localhost:5000`

### 2. Start the React Frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal, normally:

`http://localhost:5173`

The frontend communicates with the Flask API at `http://localhost:5000`.

## API Endpoints

All endpoints accept a JSON request body in the following format:

```json
{
  "source": "{\"name\":\"JSON\",\"active\":true}"
}
```

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/validate` | Validates JSON and returns validity, token display data, and parser error location. |
| POST | `/api/format` | Formats JSON with two-space indentation. |
| POST | `/api/minify` | Produces compact JSON output. |
| POST | `/api/parse` | Parses JSON and returns the resulting data. |

Malformed JSON returns HTTP 400 for the formatting, minification, and parsing endpoints.

## Sample JSON Input

Try the following input in the application:

```json
{
  "student": {
    "name": "Alex",
    "department": "Computer Science",
    "semester": 5,
    "subjects": [
      "Compiler Design",
      "DBMS",
      "Operating Systems"
    ]
  },
  "active": true,
  "cgpa": 9.1
}
```

## Testing

### Backend Tests

```powershell
cd backend
pip install pytest
python -m pytest
```

### Frontend Production Build

```powershell
cd frontend
npm run build
```

## Compiler Design Concepts Demonstrated

This project demonstrates concepts related to compiler design through JSON processing:

- **Lexical Analysis:** Recognition and display of JSON-shaped tokens.
- **Syntax Analysis:** Validation and parsing using Python's built-in JSON parser.
- **Error Handling:** Reporting malformed JSON and parser error locations.
- **Hierarchical Representation:** Representing parsed JSON structures through an interactive graph.

**Note:** The project uses Python's existing JSON parsing implementation rather than implementing a complete custom lexer and parser.