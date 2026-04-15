import { useState, useRef } from "react";
import { Upload, FileText, X } from "lucide-react";

interface CodeInputProps {
  code: string;
  onCodeChange: (code: string) => void;
  language: string;
  onLanguageChange: (lang: string) => void;
}

const languages = ["javascript", "typescript", "python", "go", "java", "rust"];

const CodeInput = ({ code, onCodeChange, language, onLanguageChange }: CodeInputProps) => {
  const [fileName, setFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      onCodeChange(text);
      // Auto-detect language from extension
      const ext = file.name.split(".").pop()?.toLowerCase();
      const langMap: Record<string, string> = {
        js: "javascript", ts: "typescript", py: "python", go: "go", java: "java", rs: "rust",
        jsx: "javascript", tsx: "typescript",
      };
      if (ext && langMap[ext]) onLanguageChange(langMap[ext]);
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 flex-wrap">
        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-secondary border border-border/50 text-xs font-mono text-foreground"
        >
          {languages.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>

        <button
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg glass text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <Upload className="w-3.5 h-3.5" />
          Upload file
        </button>
        <input ref={fileRef} type="file" className="hidden" accept=".js,.ts,.jsx,.tsx,.py,.go,.java,.rs,.rb,.php,.cs" onChange={handleFileUpload} />

        {fileName && (
          <span className="flex items-center gap-1 text-xs text-primary font-mono">
            <FileText className="w-3 h-3" />
            {fileName}
            <button onClick={() => { setFileName(null); onCodeChange(""); }} className="text-muted-foreground hover:text-destructive">
              <X className="w-3 h-3" />
            </button>
          </span>
        )}
      </div>

      <textarea
        value={code}
        onChange={(e) => onCodeChange(e.target.value)}
        placeholder={`Paste your ${language} code here, or upload a file above...`}
        className="w-full h-64 p-4 rounded-xl bg-secondary/50 border border-border/30 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 resize-y focus:outline-none focus:ring-2 focus:ring-primary/30"
        spellCheck={false}
      />
    </div>
  );
};

export default CodeInput;
