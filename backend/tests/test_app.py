import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app import app  # noqa: E402


@pytest.fixture()
def client():
    app.config["TESTING"] = True
    return app.test_client()


@pytest.mark.parametrize("source", [
    '{"name":"Ada","active":true,"score":null}',
    '[{"items":[1,2]},{}]',
    '{}',
    '[]',
    '{"text":"quote: \\" and slash: \\\\"}',
])
def test_validate_accepts_valid_json(client, source):
    response = client.post("/api/validate", json={"source": source})
    assert response.status_code == 200
    assert response.json["valid"] is True
    assert response.json["tokens"]


@pytest.mark.parametrize("source", [
    '{"a":1 "b":2}',
    '{"a" 1}',
    '{"a":',
    '{"a":1,}',
    '[1,]',
    '{"a":unquoted}',
    '{"a":NaN}',
    '',
])
def test_validate_reports_invalid_json(client, source):
    response = client.post("/api/validate", json={"source": source})
    assert response.status_code == 200
    assert response.json["valid"] is False
    error = response.json["error"]
    if "line" in error:
        assert error["line"] >= 1
        assert error["column"] >= 1


def test_format_and_minify_return_transformed_json(client):
    source = '{ "a": [1, true] }'
    pretty = client.post("/api/format", json={"source": source})
    compact = client.post("/api/minify", json={"source": source})
    assert json.loads(pretty.json["result"]) == {"a": [1, True]}
    assert compact.json["result"] == '{"a":[1,true]}'


def test_invalid_input_is_not_formatted(client):
    response = client.post("/api/format", json={"source": '{"a":}'})
    assert response.status_code == 400
    assert response.json["valid"] is False


def test_parse_returns_data_and_rejects_bad_request(client):
    parsed = client.post("/api/parse", json={"source": '[1, null]'})
    malformed = client.post("/api/parse", json={})
    assert parsed.json == {"valid": True, "data": [1, None]}
    assert malformed.status_code == 400
