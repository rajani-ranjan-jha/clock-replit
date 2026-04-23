import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Template, useTemplates } from "@/hooks/use-templates";
import { Plus, Trash2, Edit2, Check } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function TemplateManager({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { templates, activeTemplateId, setActiveTemplateId, addTemplate, updateTemplate, deleteTemplate } = useTemplates();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<Template>>({});

  const handleEdit = (template: Template) => {
    setEditingId(template.id);
    setEditValues(template);
  };

  const handleSave = () => {
    if (editingId && editValues.name) {
      updateTemplate(editingId, editValues);
      setEditingId(null);
    }
  };

  const handleAddNew = () => {
    const newT = addTemplate({ name: "New Template", focusMinutes: 25, breakMinutes: 5 });
    setEditingId(newT.id);
    setEditValues(newT);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Timer Templates</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4">
          <ScrollArea className="h-[300px] pr-4">
            <div className="flex flex-col gap-3">
              {templates.map((template) => (
                <div
                  key={template.id}
                  className={`flex flex-col gap-3 p-4 rounded-xl border transition-colors ${
                    activeTemplateId === template.id ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"
                  }`}
                >
                  {editingId === template.id ? (
                    <div className="flex flex-col gap-3">
                      <Input
                        value={editValues.name || ""}
                        onChange={(e) => setEditValues({ ...editValues, name: e.target.value })}
                        placeholder="Template Name"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <Label className="text-xs text-muted-foreground">Focus (min)</Label>
                          <Input
                            type="number"
                            value={editValues.focusMinutes || ""}
                            onChange={(e) => setEditValues({ ...editValues, focusMinutes: parseInt(e.target.value) || 0 })}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs text-muted-foreground">Break (min)</Label>
                          <Input
                            type="number"
                            value={editValues.breakMinutes || ""}
                            onChange={(e) => setEditValues({ ...editValues, breakMinutes: parseInt(e.target.value) || 0 })}
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>Cancel</Button>
                        <Button size="sm" onClick={handleSave}><Check className="w-4 h-4 mr-2" /> Save</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div
                        className="flex-1 cursor-pointer"
                        onClick={() => setActiveTemplateId(template.id)}
                      >
                        <h4 className="font-semibold">{template.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {template.focusMinutes}m focus / {template.breakMinutes}m break
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(template)}>
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteTemplate(template.id)} disabled={templates.length === 1}>
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
          <Button variant="outline" className="w-full" onClick={handleAddNew}>
            <Plus className="w-4 h-4 mr-2" /> Add Template
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
