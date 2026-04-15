import { useState } from "react";
import { FolderOpen, Plus, Trash2, LogOut } from "lucide-react";
import type { Project } from "@/hooks/useProjects";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

interface ProjectSidebarProps {
  projects: Project[];
  activeProject: Project | null;
  onSelectProject: (p: Project) => void;
  onNewProject: () => void;
  onDeleteProject: (id: string) => void;
}

const ProjectSidebar = ({ projects, activeProject, onSelectProject, onNewProject, onDeleteProject }: ProjectSidebarProps) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="flex flex-col h-full">
      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">Projects</h3>
          <button
            onClick={onNewProject}
            className="w-6 h-6 rounded-md bg-primary/20 flex items-center justify-center hover:bg-primary/30 transition-colors"
          >
            <Plus className="w-3 h-3 text-primary" />
          </button>
        </div>
        <div className="space-y-1 max-h-[300px] overflow-y-auto">
          {projects.map((p) => (
            <div
              key={p.id}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm cursor-pointer transition-colors group ${
                activeProject?.id === p.id ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
              onClick={() => onSelectProject(p)}
            >
              <FolderOpen className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate flex-1 text-xs">{p.name}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirmDelete === p.id) {
                    onDeleteProject(p.id);
                    setConfirmDelete(null);
                  } else {
                    setConfirmDelete(p.id);
                    setTimeout(() => setConfirmDelete(null), 3000);
                  }
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className={`w-3 h-3 ${confirmDelete === p.id ? "text-destructive" : "text-muted-foreground hover:text-destructive"}`} />
              </button>
            </div>
          ))}
          {projects.length === 0 && (
            <p className="text-xs text-muted-foreground/60 px-3 py-2">No projects yet</p>
          )}
        </div>
      </div>

      <div className="mt-auto border-t border-border/30 pt-4">
        <div className="flex items-center gap-2 px-2 mb-3">
          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
            {user?.email?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );
};

export default ProjectSidebar;
