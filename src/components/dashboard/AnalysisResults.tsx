import { motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, ShieldAlert, Bug, Zap } from "lucide-react";

interface AnalysisResultsProps {
  result: any;
  analysisType: string;
}

const AnalysisResults = ({ result, analysisType }: AnalysisResultsProps) => {
  if (!result) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Docs */}
      {analysisType === "docs" && result.endpoints && (
        <div className="space-y-3">
          {result.summary && (
            <p className="text-sm text-muted-foreground">{result.summary}</p>
          )}
          <div className="grid gap-2">
            {result.endpoints.map((ep: any, i: number) => (
              <div key={i} className="glass rounded-xl p-4 border border-border/20">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                    ep.method === "GET" ? "bg-success/20 text-success" :
                    ep.method === "POST" ? "bg-primary/20 text-primary" :
                    ep.method === "PUT" ? "bg-warning/20 text-warning" :
                    "bg-destructive/20 text-destructive"
                  }`}>
                    {ep.method}
                  </span>
                  <span className="text-sm font-mono text-foreground">{ep.path}</span>
                </div>
                <p className="text-xs text-muted-foreground">{ep.description}</p>
                {ep.params?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {ep.params.map((p: any, j: number) => (
                      <span key={j} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                        {p.name}: {p.type}{p.required ? " *" : ""}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          {result.openapi_snippet && (
            <div className="glass rounded-xl p-4">
              <h4 className="text-xs font-mono text-primary mb-2">OpenAPI Snippet</h4>
              <pre className="text-xs font-mono text-muted-foreground overflow-x-auto whitespace-pre-wrap">{result.openapi_snippet}</pre>
            </div>
          )}
        </div>
      )}

      {/* Tests */}
      {analysisType === "tests" && (
        <div className="space-y-3">
          {result.coverage_estimate && (
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-success" />
              <span className="text-foreground">Estimated coverage: <strong className="text-success">{result.coverage_estimate}</strong></span>
            </div>
          )}
          {result.tests?.map((t: any, i: number) => (
            <div key={i} className="glass rounded-xl p-4 border border-border/20">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                  t.type === "unit" ? "bg-primary/20 text-primary" :
                  t.type === "integration" ? "bg-accent/20 text-accent" :
                  "bg-warning/20 text-warning"
                }`}>
                  {t.type}
                </span>
                <span className="text-sm font-medium text-foreground">{t.name}</span>
              </div>
              <p className="text-xs text-muted-foreground mb-2">{t.description}</p>
              {t.code && (
                <pre className="text-[11px] font-mono bg-background/50 rounded-lg p-3 overflow-x-auto text-muted-foreground">{t.code}</pre>
              )}
            </div>
          ))}
          {result.edge_cases?.length > 0 && (
            <div className="glass rounded-xl p-4">
              <h4 className="text-xs font-mono text-warning mb-2 flex items-center gap-1">
                <Bug className="w-3 h-3" /> Edge Cases Found
              </h4>
              <ul className="space-y-1">
                {result.edge_cases.map((ec: string, i: number) => (
                  <li key={i} className="text-xs text-muted-foreground">• {ec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Security */}
      {analysisType === "security" && (
        <div className="space-y-3">
          {result.score !== undefined && (
            <div className="flex items-center gap-2 text-sm">
              <ShieldAlert className="w-4 h-4 text-primary" />
              <span className="text-foreground">Security Score: <strong className={result.score >= 80 ? "text-success" : result.score >= 50 ? "text-warning" : "text-destructive"}>{result.score}/100</strong></span>
            </div>
          )}
          {result.vulnerabilities?.map((v: any, i: number) => (
            <div key={i} className="glass rounded-xl p-4 border border-border/20">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                  v.severity === "critical" ? "bg-destructive/20 text-destructive" :
                  v.severity === "high" ? "bg-destructive/20 text-destructive" :
                  v.severity === "medium" ? "bg-warning/20 text-warning" :
                  "bg-muted text-muted-foreground"
                }`}>
                  {v.severity}
                </span>
                <span className="text-sm font-medium text-foreground">{v.type}</span>
              </div>
              <p className="text-xs text-muted-foreground">{v.description}</p>
              {v.fix && <p className="text-xs text-success mt-1">Fix: {v.fix}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Mock */}
      {analysisType === "mock" && (
        <div className="space-y-3">
          {result.summary && <p className="text-sm text-muted-foreground">{result.summary}</p>}
          {result.endpoints?.map((ep: any, i: number) => (
            <div key={i} className="glass rounded-xl p-4 border border-border/20">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-primary/20 text-primary">{ep.method}</span>
                <span className="text-sm font-mono text-foreground">{ep.path}</span>
                <span className="text-[10px] text-muted-foreground ml-auto">Status: {ep.status}</span>
              </div>
              <pre className="text-[11px] font-mono bg-background/50 rounded-lg p-2 mt-2 overflow-x-auto text-muted-foreground">
                {JSON.stringify(ep.mock_response, null, 2)}
              </pre>
            </div>
          ))}
          {result.setup_code && (
            <div className="glass rounded-xl p-4">
              <h4 className="text-xs font-mono text-primary mb-2">Mock Server Setup</h4>
              <pre className="text-[11px] font-mono overflow-x-auto text-muted-foreground whitespace-pre-wrap">{result.setup_code}</pre>
            </div>
          )}
        </div>
      )}

      {/* Breaking Changes */}
      {analysisType === "breaking" && (
        <div className="space-y-3">
          {result.summary && <p className="text-sm text-muted-foreground">{result.summary}</p>}
          {result.changes?.map((c: any, i: number) => (
            <div key={i} className="glass rounded-xl p-4 border border-border/20">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                  c.breaking ? "bg-destructive/20 text-destructive" : "bg-success/20 text-success"
                }`}>
                  {c.breaking ? "BREAKING" : "safe"}
                </span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                  c.type === "removed" ? "bg-destructive/20 text-destructive" :
                  c.type === "modified" ? "bg-warning/20 text-warning" :
                  "bg-success/20 text-success"
                }`}>
                  {c.type}
                </span>
              </div>
              <p className="text-xs text-foreground mt-1">{c.description}</p>
              {c.impact && <p className="text-xs text-muted-foreground mt-1">Impact: {c.impact}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Performance */}
      {analysisType === "perf" && (
        <div className="space-y-3">
          {result.score !== undefined && (
            <div className="flex items-center gap-2 text-sm">
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-foreground">Performance Score: <strong className={result.score >= 80 ? "text-success" : result.score >= 50 ? "text-warning" : "text-destructive"}>{result.score}/100</strong></span>
            </div>
          )}
          {result.issues?.map((issue: any, i: number) => (
            <div key={i} className="glass rounded-xl p-4 border border-border/20">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle className={`w-3.5 h-3.5 ${
                  issue.severity === "critical" || issue.severity === "high" ? "text-destructive" : "text-warning"
                }`} />
                <span className="text-sm text-foreground">{issue.description}</span>
              </div>
              {issue.suggestion && <p className="text-xs text-success mt-1">{issue.suggestion}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Fallback for raw/unexpected formats */}
      {result.raw && (
        <div className="glass rounded-xl p-4">
          <pre className="text-xs font-mono text-muted-foreground whitespace-pre-wrap">{typeof result.raw === 'string' ? result.raw : JSON.stringify(result.raw, null, 2)}</pre>
        </div>
      )}
    </motion.div>
  );
};

export default AnalysisResults;
