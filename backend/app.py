import json
import re

from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

NUMBER_PATTERN = re.compile(r"-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?")
LITERALS = ("true", "false", "null")


def scan_tokens(source):
    """Recognize JSON-shaped tokens for display; json.loads remains the parser."""
    tokens = []
    index = 0
    punctuation = {"{": "LEFT_BRACE", "}": "RIGHT_BRACE", "[": "LEFT_BRACKET",
                   "]": "RIGHT_BRACKET", ":": "COLON", ",": "COMMA"}

    while index < len(source):
        char = source[index]
        if char.isspace():
            index += 1
            continue

        start = index
        token_type = "INVALID"
        if char in punctuation:
            token_type = punctuation[char]
            index += 1
        elif char == '"':
            index += 1
            escaped = False
            while index < len(source):
                current = source[index]
                index += 1
                if escaped:
                    escaped = False
                elif current == "\\":
                    escaped = True
                elif current == '"':
                    token_type = "STRING"
                    break
        else:
            number = NUMBER_PATTERN.match(source, index)
            literal = next((value for value in LITERALS if source.startswith(value, index)), None)
            if number:
                token_type = "NUMBER"
                index = number.end()
            elif literal:
                token_type = {"true": "BOOLEAN", "false": "BOOLEAN", "null": "NULL"}[literal]
                index += len(literal)
            else:
                index += 1

        tokens.append({"type": token_type, "value": source[start:index]})
    return tokens


def get_source():
    if not request.is_json:
        return None, (jsonify(error="Request body must be JSON with a 'source' string."), 400)
    body = request.get_json(silent=True)
    if not isinstance(body, dict) or not isinstance(body.get("source"), str):
        return None, (jsonify(error="Request body must include a string 'source' field."), 400)
    return body["source"], None


def parse_source(source):
    def reject_constant(value):
        raise ValueError(f"Invalid JSON constant: {value}")

    try:
        return json.loads(source, parse_constant=reject_constant), None
    except json.JSONDecodeError as error:
        return None, {
            "type": "JSONDecodeError",
            "message": error.msg,
            "line": error.lineno,
            "column": error.colno,
            "position": error.pos,
        }
    except ValueError as error:
        return None, {
            "type": "InvalidConstant",
            "message": str(error),
        }


@app.post("/api/validate")
def validate():
    source, problem = get_source()
    if problem:
        return problem
    data, error = parse_source(source)
    result = {"valid": error is None, "tokens": scan_tokens(source)}
    if error:
        result["error"] = error
    return jsonify(result)


def transform(source, compact=False):
    data, error = parse_source(source)
    if error:
        return jsonify(valid=False, error=error), 400
    formatted = json.dumps(data, ensure_ascii=False, separators=(",", ":") if compact else None,
                           indent=None if compact else 2)
    return jsonify(valid=True, result=formatted)


@app.post("/api/format")
def format_json():
    source, problem = get_source()
    if problem:
        return problem
    return transform(source)


@app.post("/api/minify")
def minify():
    source, problem = get_source()
    if problem:
        return problem
    return transform(source, compact=True)


@app.post("/api/parse")
def parse():
    source, problem = get_source()
    if problem:
        return problem
    data, error = parse_source(source)
    if error:
        return jsonify(valid=False, error=error), 400
    return jsonify(valid=True, data=data)


if __name__ == "__main__":
    app.run(debug=True)
