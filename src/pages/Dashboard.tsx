import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  TestTubes,
  Server,
  Shield,
  AlertTriangle,
  Activity,
  Play,
  CheckCircle2,
  Loader2,
  Upload,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

type Tab = "docs" | "tests" | "mock" | "security" | "breaking" | "perf";

const tabs: { id: Tab; label: string; icon: typeof FileText }[] = [
  { id: "docs", label: "Documentation", icon: FileText },
  { id: "tests", label: "Test Suite", icon: TestTubes },
  { id: "mock", label: "Mock Server", icon: Server },
  { id: "security", label: "Security Scan", icon: Shield },
  { id: "breaking", label: "Breaking Changes", icon: AlertTriangle },
  { id: "perf", label: "Performance", icon: Activity },
];

const DashboardPage = () => {
  const [activeTab, setActiveTab] = useState<Tab>("docs");
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  const handleRun = () => {
    setRunning(true);
    setDone(false);
    setTimeout(() => {
      setRunning(false);
      setDone(true);
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="h-14 border-b border-border/30 glass flex items-center px-6 justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-primary" />
          </div>
          <span className="text-sm font-bold font-mono">
            AIForge<span className="text-primary">API</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground font-mono">
            v1.0.0-beta
          </span>
          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
            M
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 border-r border-border/30 min-h-[calc(100vh-3.5rem)] p-4 hidden lg:block">
          <div className="mb-6">
            <h3 className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase mb-3">
              Tools
            </h3>
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setDone(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="glass rounded-xl p-4 mt-8">
            <h4 className="text-xs font-mono text-primary mb-2">Project</h4>
            <p className="text-xs text-muted-foreground font-mono">
              my-api-project/
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">
              47 endpoints • 12 controllers
            </p>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-6 lg:p-10">
          {/* Mobile tabs */}
          <div className="lg:hidden flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setDone(false);
                }}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground glass"
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <TabContent
                tab={activeTab}
                running={running}
                done={done}
                onRun={handleRun}
              />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

function TabContent({
  tab,
  running,
  done,
  onRun,
}: {
  tab: Tab;
  running: boolean;
  done: boolean;
  onRun: () => void;
}) {
  const config: Record<Tab, { title: string; desc: string; output: string[] }> =
    {
      docs: {
        title: "API Documentation Generator",
        desc: "Analyze your codebase and generate OpenAPI 3.1 compliant documentation automatically.",
        output: [
          "Scanning source files...",
          "Parsing AST for 47 endpoints",
          "Extracting request/response schemas",
          "Generating OpenAPI 3.1 specification",
          "Building interactive documentation site",
          "✓ Documentation generated: docs/openapi.yaml (2,847 lines)",
        ],
      },
      tests: {
        title: "Smart Test Suite Generator",
        desc: "Generate comprehensive unit, integration, and contract tests with intelligent edge case detection.",
        output: [
          "Analyzing endpoint signatures...",
          "Generating boundary conditions for 47 endpoints",
          "Creating negative test scenarios",
          "Building integration test chains",
          "✓ Generated 283 tests • 95.4% coverage • 12 edge cases found",
        ],
      },
      mock: {
        title: "Mock Server Generator",
        desc: "Create realistic mock API servers for frontend development in seconds.",
        output: [
          "Analyzing response schemas...",
          "Generating realistic mock data (faker.js)",
          "Setting up Express mock server",
          "Configuring CORS and delay simulation",
          "✓ Mock server started on http://localhost:4000 • 47 endpoints live",
        ],
      },
      security: {
        title: "Endpoint Security Scanner",
        desc: "Validate authentication, authorization, and input sanitization across all endpoints.",
        output: [
          "Initializing fuzzing engine...",
          "Testing auth token validation on 47 endpoints",
          "Injecting SQL / XSS / SSRF payloads",
          "Checking rate limiting configuration",
          "⚠ 2 endpoints missing auth • 1 SQL injection vector found",
        ],
      },
      breaking: {
        title: "Breaking Change Detector",
        desc: "Compare API versions and identify changes that break existing client integrations.",
        output: [
          "Diffing v2.1.0 ↔ v2.2.0-rc1...",
          "Comparing 47 endpoint signatures",
          "Checking response schema compatibility",
          "Validating required field changes",
          "⚠ 3 breaking changes: removed field 'legacy_id', type change on 'status', new required param",
        ],
      },
      perf: {
        title: "Performance Benchmarking",
        desc: "Measure endpoint response times with statistical analysis and percentile reporting.",
        output: [
          "Warming up connection pool...",
          "Running 1000 requests per endpoint",
          "Computing p50, p95, p99 latencies",
          "Detecting outliers and bottlenecks",
          "✓ Avg: 42ms • p95: 128ms • p99: 340ms • 2 slow endpoints flagged",
        ],
      },
    };

  const c = config[tab];

  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{c.title}</h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-lg">
            {c.desc}
          </p>
        </div>
        <button
          onClick={onRun}
          disabled={running}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors glow-primary disabled:opacity-50"
        >
          {running ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : done ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4" />
          )}
          {running ? "Analyzing..." : done ? "Complete" : "Run Analysis"}
        </button>
      </div>

      {/* Upload area */}
      <div className="glass rounded-2xl p-8 mb-6 border-dashed border-2 border-border/50 text-center">
        <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">
          Drop your project folder or paste a Git URL
        </p>
        <p className="text-xs text-muted-foreground/60 mt-1 font-mono">
          Supports Node.js, Python, Go, Java, Rust
        </p>
      </div>

      {/* Output terminal */}
      {(running || done) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl overflow-hidden"
        >
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border/30">
            <div className="w-2.5 h-2.5 rounded-full bg-destructive/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-warning/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-success/60" />
            <span className="ml-2 text-[10px] text-muted-foreground font-mono">
              output
            </span>
          </div>
          <div className="p-5 font-mono text-sm space-y-1.5">
            {c.output.map((line, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: running ? i * 0.4 : 0 }}
                className={
                  line.startsWith("✓")
                    ? "text-success"
                    : line.startsWith("⚠")
                    ? "text-warning"
                    : "text-muted-foreground"
                }
              >
                {line}
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default DashboardPage;
