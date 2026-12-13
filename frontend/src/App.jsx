import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowDown, ArrowUpRight, Clock3, Code2, Database, Globe2, History, LayoutDashboard, Play, Plus, RefreshCw, Save, Send, Trash2, Webhook, X } from "lucide-react";

const emptyRequest = { name: "Untitled request", method: "GET", url: "https://jsonplaceholder.typicode.com/posts/1", headersText: '{\n  "Accept": "application/json"\n}', paramsText: "{}", bodyText: '{\n  "title": "IntegrateX test",\n  "body": "Hello API",\n  "userId": 1\n}' };
const API = "/api";
const parseObject = (text, label) => { try { const value = JSON.parse(text || "{}"); if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(); return value; } catch { throw new Error(`${label} must be valid JSON object.`); } };
const pretty = value => JSON.stringify(value, null, 2);

function App() {
  const [tab, setTab] = useState("workspace");
  const [request, setRequest] = useState(emptyRequest);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState([]);
  const [history, setHistory] = useState([]);
  const [webhooks, setWebhooks] = useState([]);
  const [metrics, setMetrics] = useState({ total: 0, successful: 0, failed: 0, successRate: 0, avgLatency: 0, webhooks: 0, recent: [] });
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState(null);

  const loadAll = async () => {
    try {
      const [s, h, w, m] = await Promise.all([
        fetch(`${API}/configs`), fetch(`${API}/requests/history`), fetch(`${API}/webhooks`), fetch(`${API}/monitoring/summary`)
      ]);
      if ([s,h,w,m].some(r => !r.ok)) throw new Error("Could not load dashboard data");
      setSaved(await s.json()); setHistory(await h.json()); setWebhooks(await w.json()); setMetrics(await m.json());
    } catch (e) { setNotice(`${e.message}. Is the backend running and MongoDB connected?`); }
  };
  useEffect(() => { loadAll(); }, []);

  const update = (key, value) => setRequest(prev => ({ ...prev, [key]: value }));
  const execute = async (override = null) => {
    setLoading(true); setNotice(""); setResult(null);
    try {
      const r = override || request;
      const payload = { method: r.method, url: r.url, headers: parseObject(r.headersText ?? pretty(r.headers || {}), "Headers"), params: parseObject(r.paramsText ?? pretty(r.params || {}), "Query parameters"), body: ["POST","PUT","PATCH"].includes(r.method) ? parseObject(r.bodyText ?? pretty(r.body || {}), "Request body") : null };
      const response = await fetch(`${API}/requests/execute`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Request could not be executed");
      setResult(data); setTab("workspace"); await loadAll();
    } catch (e) { setNotice(e.message); }
    finally { setLoading(false); }
  };
  const saveRequest = async () => {
    try {
      const payload = { name: request.name || "Untitled request", method: request.method, url: request.url,
        headers: parseObject(request.headersText, "Headers"), params: parseObject(request.paramsText, "Query parameters"),
        body: ["POST","PUT","PATCH"].includes(request.method) ? parseObject(request.bodyText, "Request body") : null };
      const response = await fetch(editingId ? `${API}/configs/${editingId}` : `${API}/configs`, { method: editingId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json(); if (!response.ok) throw new Error(data.message);
      setNotice(editingId ? "Saved request updated." : "Request saved."); setEditingId(null); await loadAll();
    } catch (e) { setNotice(e.message); }
  };
  const loadConfig = config => {
    setRequest({ name: config.name, method: config.method, url: config.url, headersText: pretty(config.headers || {}), paramsText: pretty(config.params || {}), bodyText: pretty(config.body || {}) });
    setEditingId(config._id); setResult(null); setTab("workspace");
  };
  const runSaved = async config => {
    setLoading(true); setNotice("");
    try { const response = await fetch(`${API}/configs/${config._id}/run`, { method: "POST" }); const data = await response.json(); if (!response.ok) throw new Error(data.message); setResult(data); setTab("workspace"); await loadAll(); }
    catch (e) { setNotice(e.message); } finally { setLoading(false); }
  };
  const deleteConfig = async id => { if (!confirm("Delete this saved request?")) return; await fetch(`${API}/configs/${id}`, { method: "DELETE" }); await loadAll(); };
  const newRequest = () => { setRequest(emptyRequest); setEditingId(null); setResult(null); setNotice(""); setTab("workspace"); };
  const nav = [{ id: "workspace", label: "API Workspace", icon: Code2 }, { id: "dashboard", label: "Monitoring", icon: LayoutDashboard }, { id: "saved", label: "Saved Requests", icon: Database }, { id: "history", label: "Request History", icon: History }, { id: "webhooks", label: "Webhook Events", icon: Webhook }];
  const statusColor = result?.ok ? "good" : "bad";

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Activity size={20}/></div><div><b>IntegrateX</b><span>API WORKSPACE</span></div></div>
      <div className="workspace-tag"><span className="live-dot"/> LOCAL WORKSPACE</div>
      <div className="nav-label">DEVELOPER TOOLS</div>
      {nav.map(item => <button key={item.id} className={`nav-item ${tab === item.id ? "active" : ""}`} onClick={() => setTab(item.id)}><item.icon size={17}/>{item.label}{item.id === "webhooks" && webhooks.length > 0 && <small>{webhooks.length}</small>}</button>)}
      <div className="sidebar-bottom"><div className="connected"><span className="live-dot"/> API server connected</div><div className="side-foot">IntegrateX <span>v1.0.0</span></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="crumb">Workspace <span>/</span> {nav.find(n => n.id === tab)?.label}</div><h1>{tab === "workspace" ? "API Request Builder" : nav.find(n => n.id === tab)?.label}</h1></div><div className="top-actions"><span className="server-pill"><span className="live-dot"/> Server online</span><button className="icon-btn" onClick={loadAll} title="Refresh"><RefreshCw size={17}/></button><button className="primary-btn" onClick={newRequest}><Plus size={16}/> New Request</button></div></header>
      {notice && <div className="notice"><span>{notice}</span><button onClick={() => setNotice("")}><X size={15}/></button></div>}
      {tab === "workspace" && <div className="workspace-grid">
        <section className="panel request-panel">
          <div className="panel-heading"><div><span className="eyebrow">REQUEST CONFIGURATION</span><h2>Build your request</h2></div><span className="method-hint">HTTP CLIENT</span></div>
          <label className="field-label">Request name</label><input className="text-input" value={request.name} onChange={e => update("name", e.target.value)} placeholder="e.g. Get user profile"/>
          <label className="field-label">Request URL</label><div className="url-row"><select value={request.method} onChange={e => update("method", e.target.value)} className={`method-select ${request.method.toLowerCase()}`}>{["GET","POST","PUT","PATCH","DELETE"].map(m => <option key={m}>{m}</option>)}</select><input className="url-input" value={request.url} onChange={e => update("url", e.target.value)} placeholder="https://api.example.com/endpoint"/></div>
          <div className="tabs-mini"><span className="selected">Headers</span><span>Query Params</span><span>Body</span></div>
          <div className="editor-grid">
            <div><label className="field-label">Headers <span>JSON</span></label><textarea className="code-input" spellCheck="false" value={request.headersText} onChange={e => update("headersText", e.target.value)}/></div>
            <div><label className="field-label">Query parameters <span>JSON</span></label><textarea className="code-input short" spellCheck="false" value={request.paramsText} onChange={e => update("paramsText", e.target.value)}/></div>
          </div>
          {["POST","PUT","PATCH"].includes(request.method) && <div className="body-editor"><label className="field-label">Request body <span>JSON</span></label><textarea className="code-input body-code" spellCheck="false" value={request.bodyText} onChange={e => update("bodyText", e.target.value)}/></div>}
          <div className="request-actions"><button className="secondary-btn" onClick={saveRequest}><Save size={16}/>{editingId ? "Update saved" : "Save request"}</button><button className="primary-btn send-btn" onClick={() => execute()} disabled={loading}><Send size={16}/>{loading ? "Sending..." : "Send Request"}<ArrowUpRight size={15}/></button></div>
        </section>
        <section className="panel response-panel">
          <div className="panel-heading"><div><span className="eyebrow">RESPONSE INSPECTOR</span><h2>Response</h2></div>{result && <span className={`status-chip ${statusColor}`}>{result.status || "ERR"} {result.statusText}</span>}</div>
          {!result ? <div className="empty-response"><div className="empty-icon"><Send size={23}/></div><h3>Ready when you are</h3><p>Send an API request to inspect its response, status code and performance.</p><div className="empty-tip"><Code2 size={15}/> Try the sample JSONPlaceholder endpoint</div></div> :
            <><div className="response-stats"><div><span>STATUS</span><b className={result.ok ? "green" : "red"}>{result.status || "Error"}</b></div><div><span>TIME</span><b>{result.durationMs} ms</b></div><div><span>SIZE</span><b>{new Blob([JSON.stringify(result.data ?? {})]).size} B</b></div></div>
            {result.error && <div className="error-box">{result.error}</div>}
            <div className="response-toolbar"><b>Response body</b><button className="tiny-btn" onClick={() => navigator.clipboard?.writeText(pretty(result.data))}>Copy JSON</button></div><pre className="response-code">{pretty(result.data)}</pre>
            <details className="response-details"><summary>Response headers</summary><pre>{pretty(result.headers)}</pre></details></>}
        </section>
      </div>}
      {tab === "dashboard" && <div className="content-area">
        <div className="metric-grid">
          <Metric icon={Activity} label="Total Requests" value={metrics.total} detail="Last 100 recorded requests"/>
          <Metric icon={ArrowUpRight} label="Successful" value={metrics.successful} detail={`${metrics.successRate}% success rate`} green/>
          <Metric icon={ArrowDown} label="Failed Requests" value={metrics.failed} detail="Requests needing attention" red/>
          <Metric icon={Clock3} label="Avg. Response Time" value={`${metrics.avgLatency} ms`} detail="Across recorded requests"/>
        </div>
        <div className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">PERFORMANCE</span><h2>Recent response times</h2></div><span className="muted-label">Latest 12 requests</span></div>
          {metrics.recent.length ? <div className="bars">{metrics.recent.map((r,i) => <div className="bar-col" key={i}><div className={`bar ${r.success ? "" : "bar-fail"}`} style={{height: `${Math.max(8, Math.min(100, r.durationMs / Math.max(1,...metrics.recent.map(x=>x.durationMs)) * 100))}%`}} title={`${r.durationMs} ms`}/><span>{i+1}</span></div>)}</div> : <div className="empty-inline">No request metrics yet. Run a request in API Workspace to start monitoring.</div>}
        </div>
        <div className="panel lower-panel"><div className="panel-heading"><div><span className="eyebrow">INTEGRATION ACTIVITY</span><h2>Webhook events</h2></div><button className="text-action" onClick={() => setTab("webhooks")}>View all <ArrowUpRight size={14}/></button></div><div className="inline-stat"><Webhook size={19}/><b>{metrics.webhooks}</b><span>events received by your local webhook endpoints</span></div></div>
      </div>}
      {tab === "saved" && <div className="content-area"><div className="section-intro"><p>Reusable API configurations saved to your MongoDB database.</p><button className="primary-btn" onClick={newRequest}><Plus size={15}/> Create request</button></div>
        {saved.length ? <div className="saved-list">{saved.map(c => <div className="saved-card" key={c._id}><div className="saved-icon"><Code2 size={18}/></div><div className="saved-main"><b>{c.name}</b><span><strong className={`method-text ${c.method.toLowerCase()}`}>{c.method}</strong> {c.url}</span></div><button className="secondary-btn compact" onClick={() => loadConfig(c)}>Edit</button><button className="secondary-btn compact" onClick={() => runSaved(c)}><Play size={14}/> Run</button><button className="icon-btn danger-icon" onClick={() => deleteConfig(c._id)}><Trash2 size={15}/></button></div>)}</div> : <Empty title="No saved requests yet" text="Build a request in the workspace and save it for quick reuse."/>}
      </div>}
      {tab === "history" && <div className="content-area"><div className="section-intro"><p>Your latest API calls, including status and response duration.</p><button className="secondary-btn" onClick={loadAll}><RefreshCw size={15}/> Refresh</button></div>
        <div className="panel table-panel">{history.length ? <table><thead><tr><th>METHOD</th><th>URL</th><th>STATUS</th><th>DURATION</th><th>TIME</th></tr></thead><tbody>{history.map(h => <tr key={h._id}><td><strong className={`method-text ${(h.method||"get").toLowerCase()}`}>{h.method}</strong></td><td className="url-cell">{h.url}</td><td><span className={`status-dot ${h.success ? "success-dot" : "failed-dot"}`}>{h.status || "ERR"}</span></td><td>{h.durationMs} ms</td><td>{new Date(h.createdAt).toLocaleString()}</td></tr>)}</tbody></table> : <Empty title="No request history" text="Your API request activity will appear here."/>}</div>
      </div>}
      {tab === "webhooks" && <div className="content-area"><div className="panel webhook-guide"><div className="guide-icon"><Webhook size={21}/></div><div><span className="eyebrow">YOUR WEBHOOK RECEIVER</span><h2>Send events to IntegrateX</h2><p>Point a webhook sender or test client to this local endpoint. Every incoming POST body is saved in MongoDB.</p><code>POST http://localhost:5000/api/webhooks/demo</code></div></div>
        <div className="section-intro"><p>Recently received webhook payloads.</p><button className="secondary-btn" onClick={loadAll}><RefreshCw size={15}/> Refresh</button></div>
        {webhooks.length ? <div className="event-list">{webhooks.map(w => <details className="event-card" key={w._id}><summary><span className="event-badge">POST</span><b>/{w.endpoint}</b><time>{new Date(w.receivedAt).toLocaleString()}</time></summary><pre>{pretty(w.body)}</pre></details>)}</div> : <Empty title="Waiting for webhook events" text="Send a POST request to the endpoint above to see your first event."/>}
      </div>}
      <footer>Built for developers <span>•</span> IntegrateX API Integration & Monitoring Platform</footer>
    </main>
  </div>;
}
function Metric({icon: Icon,label,value,detail,green,red}) { return <div className="panel metric-card"><div className="metric-top"><span>{label}</span><div className="metric-icon"><Icon size={17}/></div></div><b className={`metric-value ${green?"green":red?"red":""}`}>{value}</b><small>{detail}</small></div>; }
function Empty({title,text}) { return <div className="empty-state"><div className="empty-icon"><Database size={22}/></div><h3>{title}</h3><p>{text}</p></div>; }
export default App;
