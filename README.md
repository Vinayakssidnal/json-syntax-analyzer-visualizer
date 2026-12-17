# JSON Syntax Validator and Formatter

A small compiler-design demonstration app with a React/Vite frontend and Flask API. Python's built-in `json` module performs syntax parsing; a separate lightweight scanner recognizes JSON-shaped tokens for the lexical-analysis display and is not the parser.

## Requirements

- Python 3.9+
- Node.js 20.19+ (or 22.12+)

## Run locally

In one terminal:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The frontend calls the Flask API at `http://localhost:5000`.

## Test and build

```powershell
cd backend
pip install pytest
python -m pytest
```

```powershell
cd frontend
npm run build
```

## API

All endpoints accept `{"source": "<JSON source>"}`:

- `POST /api/validate` — returns validity, token display data, and parser error location.
- `POST /api/format` — returns two-space-indented JSON; malformed JSON returns HTTP 400.
- `POST /api/minify` — returns compact JSON; malformed JSON returns HTTP 400.
- `POST /api/parse` — returns parsed JSON data; malformed JSON returns HTTP 400.
