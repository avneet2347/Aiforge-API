import { useState } from "react";
import { motion } from "framer-motion";
import { Search, ChevronDown, ChevronRight, Copy, CheckCircle2 } from "lucide-react";

interface Endpoint {
  method: string;
  path: string;
  description?: string;
  params?: { name: string; type: string; required: boolean }[];
  response?: string;
}

interface EndpointExplorerProps {
  endpoints: Endpoint[];
}

const EndpointExplorer = ({ endpoints }: EndpointExplorerProps) => {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [copied, setCopied] = useState<number | null>(null);

  const filtered = endpoints.filter(
    (ep) =>
      ep.path.toLowerCase().includes(search.toLowerCase()) ||
      ep.method.toLowerCase().includes(search.toLowerCase()) ||
      ep.description?.toLowerCase().includes(search.toLowerCase())
  );

  const methodColors: Record<string, string> = {
    GET: "bg-success/20 text-success",
    POST: "bg-primary/20 text-primary",
    PUT: "bg-warning/20 text-warning",
    PATCH: "bg-warning/20 text-warning",
    DELETE: "bg-destructive/20 text-destructive",
  };

  const handleCopy = (idx: number, ep: Endpoint) => {
    const curl = `curl -X ${ep.method} "https://api.example.com${ep.path}"${ep.method !== "GET" ? ' \\\n  -H "Content-Type: application/json"' : ""}`;
    navigator.clipboard.writeText(curl);
    setCopied(idx);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search endpoints..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-xl bg-secondary border border-border/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      <div className="text-xs text-muted-foreground">{filtered.length} endpoint{filtered.length !== 1 ? "s" : ""} found</div>

      <div className="space-y-2">
        {filtered.map((ep, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className="glass rounded-xl border border-border/20 overflow-hidden"
          >
            <button
              onClick={() => setExpanded(expanded === i ? null : i)}
              className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-secondary/50 transition-colors"
            >
              {expanded === i ? (
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              )}
              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${methodColors[ep.method] || "bg-muted text-muted-foreground"}`}>
                {ep.method}
              </span>
              <span className="text-sm font-mono text-foreground flex-1">{ep.path}</span>
              <button
                onClick={(e) => { e.stopPropagation(); handleCopy(i, ep); }}
                className="text-muted-foreground hover:text-foreground"
              >
                {copied === i ? <CheckCircle2 className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </button>

            {expanded === i && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                className="px-4 pb-4 border-t border-border/20"
              >
                {ep.description && (
                  <p className="text-xs text-muted-foreground mt-3">{ep.description}</p>
                )}
                {ep.params && ep.params.length > 0 && (
                  <div className="mt-3">
                    <h5 className="text-[10px] font-mono text-primary mb-1.5">Parameters</h5>
                    <div className="space-y-1">
                      {ep.params.map((p, j) => (
                        <div key={j} className="flex items-center gap-2 text-xs">
                          <span className="font-mono text-foreground">{p.name}</span>
                          <span className="text-muted-foreground">{p.type}</span>
                          {p.required && <span className="text-destructive text-[10px]">required</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {ep.response && (
                  <div className="mt-3">
                    <h5 className="text-[10px] font-mono text-primary mb-1.5">Response</h5>
                    <pre className="text-[11px] font-mono bg-background/50 rounded-lg p-2 overflow-x-auto text-muted-foreground">{ep.response}</pre>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default EndpointExplorer;
