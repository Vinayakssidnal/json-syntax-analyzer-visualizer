import { useState } from "react";
import { Braces, Check, Clipboard, Code2, FileJson2, Play, RotateCcw, Sparkles, X } from "lucide-react";
import JsonTree from "./JsonTree.jsx";

const API = "http://localhost:5000/api";
const SAMPLE = `{
  "project": "Compiler Design",
  "features": ["validation", "formatting", "tree view"],
  "metadata": {
    "version": 1,
    "active": true,
    "notes": null
  }
}`;

async function post(endpoint, source) {
  const response = await fetch(`${API}/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source }),
  });
  const result = await response.json();
  if (!response.ok && !result.error) throw new Error(`Request failed (${response.status})`);
  return { ...result, status: response.status };
}

export default function App() {
  const [source, setSource] = useState("");
  const [validation, setValidation] = useState(null);
  const [parsed, setParsed] = useState(null);
  const [tokens, setTokens] = useState([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function validate() {
    setBusy(true);
    setNotice("");
    setParsed(null);
    try {
      const result = await post("validate", source);
      setValidation(result);
      setTokens(result.tokens ?? []);
      if (result.valid) {
        const parsedResult = await post("parse", source);
        if (parsedResult.valid) setParsed({ data: parsedResult.data });
      }
    } catch (error) {
      setValidation({ valid: false, error: { type: "ConnectionError", message: error.message } });
    } finally {
      setBusy(false);
    }
  }

  async function transform(endpoint) {
    setBusy(true);
    setNotice("");
    try {
      const result = await post(endpoint, source);
      if (result.valid) {
        setSource(result.result);
        setValidation({ valid: true });
        const parsedResult = await post("parse", result.result);
        setParsed({ data: parsedResult.data });
      } else {
        setValidation(result);
      }
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  function clear() {
    setSource("");
    setValidation(null);
    setParsed(null);
    setTokens([]);
    setNotice("");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      setNotice("Copied to clipboard");
      window.setTimeout(() => setNotice(""), 1800);
    } catch {
      setNotice("Clipboard access is unavailable in this browser");
    }
  }

  const lineCount = Math.max(source.split("\n").length, 1);
  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="JSON Lab home"><span className="brand-mark"><Braces size={21} /></span><span>JSON<span className="brand-muted">Lab</span></span></a>
        <span className="topbar-tag"><span className="status-dot" /> COMPILER DESIGN TOOL</span>
      </header>

      <section className="intro">
        <div className="eyebrow"><span className="eyebrow-line" /> DEVELOPER UTILITIES</div>
        <h1>JSON Syntax <span>Validator</span></h1>
        <p>Validate, format, and explore JSON with a clear view of every step.</p>
      </section>

      <section className="workspace">
        <div className="panel editor-panel">
          <div className="panel-heading">
            <div className="panel-title"><span className="icon-box purple"><Code2 size={17} /></span><div><h2>JSON Input</h2><p>Paste or write your JSON source</p></div></div>
            <div className="editor-actions">
              <button className="quiet-button" onClick={() => { setSource(SAMPLE); setValidation(null); setParsed(null); }}><Sparkles size={14} /> Sample</button>
              <button className="quiet-button" onClick={clear}><RotateCcw size={14} /> Clear</button>
            </div>
          </div>
          <div className="editor-wrap">
            <div className="line-numbers" aria-hidden="true">{Array.from({ length: lineCount }, (_, index) => <span key={index}>{index + 1}</span>)}</div>
            <textarea spellCheck="false" aria-label="JSON source editor" placeholder={'{\n  "hello": "world"\n}'} value={source} onChange={(event) => { setSource(event.target.value); setValidation(null); setParsed(null); }} />
          </div>
          <div className="editor-footer">
            <span>{source.length} characters <span className="footer-separator">·</span> {lineCount} lines</span>
            <button className="icon-button" aria-label="Copy source" title="Copy source" onClick={copy}><Clipboard size={15} /></button>
          </div>
          <div className="primary-actions">
            <button className="primary-button" onClick={validate} disabled={busy}><Play size={15} fill="currentColor" /> {busy ? "Working…" : "Validate JSON"}</button>
            <button className="secondary-button" onClick={() => transform("format")} disabled={busy}><Sparkles size={15} /> Pretty Print</button>
            <button className="secondary-button" onClick={() => transform("minify")} disabled={busy}><Code2 size={15} /> Minify</button>
          </div>
        </div>

        <div className="panel result-panel">
          <div className="panel-heading">
            <div className="panel-title"><span className="icon-box green"><Check size={17} /></span><div><h2>Validation</h2><p>Syntax check and error details</p></div></div>
            {validation && <span className={`result-badge ${validation.valid ? "badge-valid" : "badge-invalid"}`}>{validation.valid ? "VALID" : "INVALID"}</span>}
          </div>
          {!validation && <div className="empty-state"><span className="empty-icon"><FileJson2 size={23} /></span><strong>Ready to validate</strong><span>Your results will appear here</span></div>}
          {validation?.valid && <div className="result-content success-content"><div className="message-icon"><Check size={18} /></div><div><strong>Valid JSON</strong><p>Your input follows JSON syntax and parsed successfully.</p></div></div>}
          {validation && !validation.valid && <div className="result-content error-content"><div className="message-icon"><X size={18} /></div><div><strong>{validation.error?.type ?? "Invalid JSON"}</strong><p>{validation.error?.message}</p>{validation.error?.line && <span className="location">Line {validation.error.line}, column {validation.error.column}</span>}</div></div>}
          {notice && <p className="notice">{notice}</p>}
          {validation?.valid && tokens.length > 0 && <div className="token-summary"><div className="subheading">LEXICAL TOKENS <span>{tokens.length}</span></div><div className="token-list">{tokens.slice(0, 12).map((token, index) => <span className="token-chip" key={`${token.type}-${index}`}><b>{token.type}</b><code>{token.value.length > 12 ? `${token.value.slice(0, 12)}…` : token.value}</code></span>)}{tokens.length > 12 && <span className="token-more">+{tokens.length - 12} more</span>}</div></div>}
        </div>
      </section>

      {parsed !== null && <section className="lower-grid">
        <div className="panel tree-panel">
          <div className="panel-heading"><div className="panel-title"><span className="icon-box orange"><Braces size={17} /></span><div><h2>JSON Tree</h2><p>Collapsible parsed structure</p></div></div></div>
          <JsonTree data={parsed.data} />
        </div>
        <div className="panel stages-panel">
          <div className="panel-heading"><div className="panel-title"><span className="icon-box blue"><Sparkles size={17} /></span><div><h2>Compiler Pipeline</h2><p>How the input is processed</p></div></div></div>
          <ol className="stage-list">
            <li><span>01</span><div><strong>Input</strong><p>Raw JSON source text</p></div></li>
            <li><span>02</span><div><strong>Lexical analysis</strong><p>Scanner recognizes JSON-shaped tokens</p></div></li>
            <li><span>03</span><div><strong>Syntax analysis &amp; parsing</strong><p>Python JSON parser checks grammar and builds data</p></div></li>
            <li><span>04</span><div><strong>Structured output</strong><p>Parsed tree and formatted JSON</p></div></li>
          </ol>
          <p className="pipeline-note">The token scanner is illustrative; syntax validation and parsing are performed by Python’s built-in JSON parser.</p>
        </div>
      </section>}

      <footer className="page-footer"><span>JSON LAB <span className="footer-separator">/</span> COMPILER DESIGN</span><span>Built for precise, readable JSON workflows</span></footer>
    </main>
  );
}
