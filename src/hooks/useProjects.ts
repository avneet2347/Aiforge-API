import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface Project {
  id: string;
  name: string;
  description: string | null;
  code_content: string | null;
  language: string | null;
  created_at: string;
  updated_at: string;
}

export function useProjects() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("updated_at", { ascending: false });
    if (error) {
      toast({ title: "Error loading projects", description: error.message, variant: "destructive" });
    } else {
      setProjects(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProjects();
  }, [user]);

  const createProject = async (name: string, code: string, language: string) => {
    if (!user) return null;
    const { data, error } = await supabase
      .from("projects")
      .insert({ name, code_content: code, language, user_id: user.id })
      .select()
      .single();
    if (error) {
      toast({ title: "Error creating project", description: error.message, variant: "destructive" });
      return null;
    }
    setProjects((prev) => [data, ...prev]);
    return data;
  };

  const updateProject = async (id: string, updates: { name?: string; code_content?: string }) => {
    const { error } = await supabase.from("projects").update(updates).eq("id", id);
    if (error) {
      toast({ title: "Error updating project", description: error.message, variant: "destructive" });
    } else {
      fetchProjects();
    }
  };

  const deleteProject = async (id: string) => {
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) {
      toast({ title: "Error deleting project", description: error.message, variant: "destructive" });
    } else {
      setProjects((prev) => prev.filter((p) => p.id !== id));
    }
  };

  return { projects, loading, createProject, updateProject, deleteProject, refetch: fetchProjects };
}
