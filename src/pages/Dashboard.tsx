import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, TestTubes, Server, Shield, AlertTriangle, Activity,
  Play, CheckCircle2, Loader2, Zap, Search,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useProjects } from "@/hooks/useProjects";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import CodeInput from "@/components/dashboard/CodeInput";
import AnalysisResults from "@/components/dashboard/AnalysisResults";
import EndpointExplorer from "@/components/dashboard/EndpointExplorer";
import ExportPanel from "@/components/dashboard/ExportPanel";
import ProjectSidebar from "@/components/dashboard/ProjectSidebar";

type Tab = "docs" | "tests" | "mock" | "security" | "breaking" | "perf";

const tabs: { id: Tab; label: string; icon: typeof FileText }[] = [
  { id: "docs", label: "Documentation", icon: FileText },
  { id: "tests", label: "Test Suite", icon: TestTubes },
  { id: "mock", label: "Mock Server", icon: Server },
  { id: "security", label: "Security Scan", icon: Shield },
  { id: "breaking", label: "Breaking Changes", icon: AlertTriangle },
  { id: "perf", label: "Performance", icon: Activity },
];

const tabDescriptions: Record<Tab, string> = {
  docs: "Analyze your code and generate OpenAPI 3.1 compliant documentation automatically.",
  tests: "Generate comprehensive unit, integration, and contract tests with edge case detection.",
  mock: "Create realistic mock API servers for frontend development.",
  security: "Validate authentication, authorization, and input sanitization.",
  breaking: "Identify API changes that break existing client integrations.",
  perf: "Measure and report endpoint performance with optimization suggestions.",
};

const DashboardPage = () => {
  const { user, loading: authLoading } = useAuth();
  const { projects, createProject, deleteProject } = useProjects();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<Tab>("docs");
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [activeProject, setActiveProject] = useState<any>(null);
  const [showExplorer, setShowExplorer] = useState(false);

  const handleRun = async () => {
    if (!code.trim()) {
      toast({ title: "No code provided", description: "Paste or upload code first.", variant: "destructive" });
      return;
    }
    if (!user) {
      toast({ title: "Sign in required", description: "Please sign in to analyze code.", variant: "destructive" });
      return;
    }

    setRunning(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("analyze-code", {
        body: { code: code.slice(0, 15000), analysisType: activeTab },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setResult(data.result);

      // Save to project if active
      if (activeProject) {
        await supabase.from("analysis_results").insert({
          project_id: activeProject.id,
          user_id: user.id,
          analysis_type: activeTab,
          result: data.result,
          status: "completed",
        });
      }

      toast({ title: "Analysis complete!" });
    } catch (err: any) {
      toast({ title: "Analysis failed", description: err.message, variant: "destructive" });
    } finally {
      setRunning(false);
    }
  };

  const handleNewProject = async () => {
    const name = prompt("Project name:");
    if (!name) return;
    const p = await createProject(name, code, language);
    if (p) {
      setActiveProject(p);
      toast({ title: "Project created!" });
    }
  };

  const handleSelectProject = (p: any) => {
    setActiveProject(p);
    if (p.code_content) setCode(p.code_content);
    if (p.language) setLanguage(p.language);
    setResult(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">Sign in required</h2>
          <p className="text-sm text-muted-foreground mb-4">Please sign in to access the dashboard.</p>
          <Link to="/auth" className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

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
          {activeProject && (
            <span className="text-xs text-muted-foreground font-mono truncate max-w-[200px]">
              {activeProject.name}
            </span>
          )}
          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
            {user.email?.[0]?.toUpperCase()}
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 border-r border-border/30 min-h-[calc(100vh-3.5rem)] p-4 hidden lg:flex flex-col">
          <div className="mb-6">
            <h3 className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase mb-3">Tools</h3>
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); setResult(null); setShowExplorer(false); }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.id && !showExplorer
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
              <button
                onClick={() => setShowExplorer(true)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  showExplorer
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                <Search className="w-4 h-4" />
                Endpoint Explorer
              </button>
            </nav>
          </div>

          <div className="flex-1">
            <ProjectSidebar
              projects={projects}
              activeProject={activeProject}
              onSelectProject={handleSelectProject}
              onNewProject={handleNewProject}
              onDeleteProject={deleteProject}
            />
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-6 lg:p-10 max-w-4xl">
          {/* Mobile tabs */}
          <div className="lg:hidden flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setResult(null); setShowExplorer(false); }}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id ? "bg-primary/10 text-primary" : "text-muted-foreground glass"
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {showExplorer ? (
              <motion.div
                key="explorer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <h1 className="text-2xl font-bold tracking-tight mb-2">Endpoint Explorer</h1>
                <p className="text-sm text-muted-foreground mb-6">Browse, search, and inspect discovered API endpoints.</p>
                {result?.endpoints ? (
                  <EndpointExplorer endpoints={result.endpoints} />
                ) : (
                  <div className="glass rounded-2xl p-8 text-center">
                    <Search className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">Run a Documentation or Mock Server analysis first to discover endpoints.</p>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                      {tabs.find((t) => t.id === activeTab)?.label}
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1 max-w-lg">
                      {tabDescriptions[activeTab]}
                    </p>
                  </div>
                  <button
                    onClick={handleRun}
                    disabled={running || !code.trim()}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors glow-primary disabled:opacity-50 shrink-0"
                  >
                    {running ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : result ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                    {running ? "Analyzing..." : result ? "Re-run" : "Run Analysis"}
                  </button>
                </div>

                {/* Code input */}
                <div className="mb-6">
                  <CodeInput
                    code={code}
                    onCodeChange={setCode}
                    language={language}
                    onLanguageChange={setLanguage}
                  />
                </div>

                {/* Results */}
                {running && (
                  <div className="glass rounded-2xl p-8 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">AI is analyzing your code...</p>
                  </div>
                )}

                {result && !running && (
                  <div className="space-y-4">
                    <ExportPanel result={result} analysisType={activeTab} />
                    <AnalysisResults result={result} analysisType={activeTab} />
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
