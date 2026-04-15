import { motion } from "framer-motion";
import {
  FileText,
  TestTubes,
  Shield,
  Server,
  AlertTriangle,
  Activity,
} from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "Auto Documentation",
    description:
      "Generates OpenAPI-compliant docs from code comments, types, and structure using AST parsing + LLM.",
    tag: "LLM + AST",
  },
  {
    icon: TestTubes,
    title: "Smart Test Generation",
    description:
      "Creates unit, integration, and contract tests with edge cases using evolutionary algorithms.",
    tag: "Evolutionary AI",
  },
  {
    icon: Shield,
    title: "Security Scanning",
    description:
      "Validates authentication, authorization, and input sanitization via automated fuzzing techniques.",
    tag: "Fuzzing",
  },
  {
    icon: Server,
    title: "Mock Server Generation",
    description:
      "Spins up realistic mock API servers instantly for parallel frontend-backend development.",
    tag: "Generative AI",
  },
  {
    icon: AlertTriangle,
    title: "Breaking Change Detection",
    description:
      "Identifies API changes that would break existing client integrations before deployment.",
    tag: "Diff Analysis",
  },
  {
    icon: Activity,
    title: "Performance Benchmarking",
    description:
      "Measures and reports endpoint response times with statistical analysis and percentiles.",
    tag: "Profiling",
  },
];

const FeaturesSection = () => {
  return (
    <section id="features" className="py-32 relative">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-xs font-mono text-primary tracking-widest uppercase">
            Capabilities
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mt-3 tracking-tight">
            Intelligent API <span className="text-gradient">Tooling</span>
          </h2>
          <p className="text-muted-foreground mt-4 max-w-lg mx-auto">
            Six AI-powered features that transform how you build, test, and
            document APIs.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group glass rounded-2xl p-6 hover:border-primary/30 transition-all duration-300 hover:glow-primary"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <span className="text-[10px] font-mono text-accent px-2 py-0.5 rounded-full bg-accent/10">
                  {f.tag}
                </span>
              </div>
              <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {f.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
