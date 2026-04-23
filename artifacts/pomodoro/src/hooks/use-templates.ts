import { useLocalStorage } from "./use-local-storage";

export interface Template {
  id: string;
  name: string;
  focusMinutes: number;
  breakMinutes: number;
  longBreakMinutes?: number;
  longBreakInterval?: number;
}

const DEFAULT_TEMPLATES: Template[] = [
  { id: "1", name: "Classic", focusMinutes: 25, breakMinutes: 5, longBreakMinutes: 15, longBreakInterval: 4 },
  { id: "2", name: "Deep Work", focusMinutes: 50, breakMinutes: 10, longBreakMinutes: 30, longBreakInterval: 4 },
  { id: "3", name: "Sprint", focusMinutes: 15, breakMinutes: 3 },
];

export function useTemplates() {
  const [templates, setTemplates] = useLocalStorage<Template[]>("pomodoro-templates", DEFAULT_TEMPLATES);
  const [activeTemplateId, setActiveTemplateId] = useLocalStorage<string>("pomodoro-active-template-id", "1");

  const activeTemplate = templates.find((t) => t.id === activeTemplateId) || templates[0];

  const addTemplate = (template: Omit<Template, "id">) => {
    const newTemplate = { ...template, id: Math.random().toString(36).substr(2, 9) };
    setTemplates((prev) => [...prev, newTemplate]);
    return newTemplate;
  };

  const updateTemplate = (id: string, updates: Partial<Omit<Template, "id">>) => {
    setTemplates((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  };

  const deleteTemplate = (id: string) => {
    if (templates.length <= 1) return; // Don't delete the last template
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    if (activeTemplateId === id) {
      setActiveTemplateId(templates.find((t) => t.id !== id)?.id || templates[0].id);
    }
  };

  return {
    templates,
    activeTemplate,
    activeTemplateId,
    setActiveTemplateId,
    addTemplate,
    updateTemplate,
    deleteTemplate,
  };
}
