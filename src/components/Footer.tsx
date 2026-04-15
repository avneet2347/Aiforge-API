import { Zap } from "lucide-react";

const Footer = () => (
  <footer className="border-t border-border/30 py-10">
    <div className="container flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-md bg-primary/20 flex items-center justify-center">
          <Zap className="w-3 h-3 text-primary" />
        </div>
        <span className="text-sm font-mono text-muted-foreground">
          AIForge<span className="text-primary">API</span> © 2026
        </span>
      </div>
      <p className="text-xs text-muted-foreground">
        AI-powered API Documentation & Testing Platform
      </p>
    </div>
  </footer>
);

export default Footer;
