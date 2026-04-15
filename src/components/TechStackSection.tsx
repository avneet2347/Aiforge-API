import { motion } from "framer-motion";

const layers = [
  {
    name: "Frontend",
    techs: ["React + TypeScript", "Tailwind CSS", "Framer Motion"],
  },
  {
    name: "Backend",
    techs: ["Node.js", "Express", "Python"],
  },
  {
    name: "Database",
    techs: ["MongoDB", "Redis"],
  },
  {
    name: "AI Framework",
    techs: ["OpenAI API", "Anthropic Claude", "LangChain"],
  },
  {
    name: "API Standards",
    techs: ["OpenAPI Spec", "GraphQL", "gRPC"],
  },
  {
    name: "Testing",
    techs: ["Jest", "Mocha", "Postman"],
  },
];

const TechStackSection = () => {
  return (
    <section id="docs" className="py-32 relative">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-xs font-mono text-primary tracking-widest uppercase">
            Architecture
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mt-3 tracking-tight">
            Technology <span className="text-gradient">Stack</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {layers.map((layer, i) => (
            <motion.div
              key={layer.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass rounded-xl p-5 hover:border-primary/20 transition-colors"
            >
              <h3 className="text-xs font-mono text-primary tracking-wider uppercase mb-3">
                {layer.name}
              </h3>
              <div className="flex flex-wrap gap-2">
                {layer.techs.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground font-mono"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechStackSection;
