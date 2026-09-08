import { useState } from "react";
import { Send, Star } from "lucide-react";
import { Button, Drawer, Input, Select, Textarea } from "@/components/ui";
import { announcementService } from "@/services/announcementService";
import { useToast } from "@/context/ToastContext";
import { apiMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import type {
  Announcement,
  AnnouncementAudience,
  AnnouncementInput,
  AnnouncementPriority,
  AnnouncementType,
  SchoolClass,
} from "@/types";

const TYPES = [
  { value: "general", label: "General" },
  { value: "academic", label: "Academic" },
  { value: "emergency", label: "Emergency" },
  { value: "event", label: "Event" },
  { value: "holiday", label: "Holiday" },
];
const PRIORITIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];
const AUDIENCES = [
  { value: "all", label: "Everyone" },
  { value: "students", label: "Students" },
  { value: "teachers", label: "Teachers" },
  { value: "parents", label: "Parents" },
  { value: "class", label: "Specific Class" },
];

export function AnnouncementDrawer({
  open,
  onClose,
  onSaved,
  announcement,
  classes,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  announcement: Announcement | null;
  classes: SchoolClass[];
}) {
  const toast = useToast();
  const isPublished = announcement?.status === "published";

  const [title, setTitle] = useState(announcement?.title ?? "");
  const [content, setContent] = useState(announcement?.content ?? "");
  const [type, setType] = useState<AnnouncementType>(announcement?.type ?? "general");
  const [priority, setPriority] = useState<AnnouncementPriority>(announcement?.priority ?? "medium");
  const [audience, setAudience] = useState<AnnouncementAudience>(announcement?.targetAudience ?? "all");
  const [targetClassId, setTargetClassId] = useState(announcement?.targetClassId ?? "");
  const [expiresAt, setExpiresAt] = useState(announcement?.expiresAt?.slice(0, 10) ?? "");
  const [isImportant, setIsImportant] = useState(announcement?.isImportant ?? false);
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});
  const [savingAs, setSavingAs] = useState<"draft" | "published" | null>(null);

  async function save(status: "draft" | "published") {
    const next: typeof errors = {};
    if (!title.trim()) next.title = "Title is required";
    if (!content.trim()) next.content = "Content is required";
    setErrors(next);
    if (Object.keys(next).length) return;

    const payload: AnnouncementInput = {
      title: title.trim(),
      content: content.trim(),
      type,
      priority,
      targetAudience: audience,
      targetClassId: audience === "class" ? targetClassId || null : null,
      expiresAt: expiresAt || null,
      isImportant,
    };

    setSavingAs(status);
    try {
      if (announcement) {
        await announcementService.update(announcement.id, payload);
        if (status === "published" && announcement.status === "draft") {
          await announcementService.publish(announcement.id);
        }
        toast.success("Announcement updated.");
      } else {
        await announcementService.create({ ...payload, status });
        toast.success(status === "published" ? "Announcement published." : "Draft saved.");
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(apiMessage(err, "Could not save announcement."));
    } finally {
      setSavingAs(null);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={560}
      title={announcement ? "Edit Announcement" : "New Announcement"}
      description={announcement ? undefined : "Compose a message for your school community"}
      footer={
        <>
          {!isPublished && (
            <Button variant="outline" onClick={() => save("draft")} isLoading={savingAs === "draft"}>
              Save Draft
            </Button>
          )}
          <Button onClick={() => save("published")} isLoading={savingAs === "published"} leftIcon={<Send size={16} />}>
            {isPublished ? "Save Changes" : "Publish Now"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} placeholder="e.g. Mid-Term Break Schedule" required />
        <Textarea label="Content" rows={6} value={content} onChange={(e) => setContent(e.target.value)} error={errors.content} placeholder="Write your announcement…" required />
        <div className="grid grid-cols-2 gap-4">
          <Select label="Type" options={TYPES} value={type} onChange={(e) => setType(e.target.value as AnnouncementType)} />
          <Select label="Priority" options={PRIORITIES} value={priority} onChange={(e) => setPriority(e.target.value as AnnouncementPriority)} />
          <Select label="Target Audience" options={AUDIENCES} value={audience} onChange={(e) => setAudience(e.target.value as AnnouncementAudience)} />
          {audience === "class" ? (
            <Select
              label="Target Class"
              placeholder="Select class"
              options={classes.map((c) => ({ value: c.id, label: c.name }))}
              value={targetClassId}
              onChange={(e) => setTargetClassId(e.target.value)}
            />
          ) : (
            <Input label="Expires At" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
          )}
          {audience === "class" && (
            <Input label="Expires At" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
          )}
        </div>

        {/* Important toggle */}
        <button
          type="button"
          onClick={() => setIsImportant((v) => !v)}
          className="flex w-full items-center justify-between rounded-xl border border-line px-4 py-3 text-left transition-colors hover:bg-canvas"
        >
          <span className="flex items-center gap-2">
            <Star size={18} className={cn(isImportant ? "fill-gold text-gold" : "text-muted")} />
            <span>
              <span className="block text-sm font-semibold text-ink">Mark as Important</span>
              <span className="block text-[12px] text-muted">Pin with a gold star at the top of lists</span>
            </span>
          </span>
          <span className={cn("relative h-6 w-11 rounded-full transition-colors", isImportant ? "bg-gold" : "bg-slate-300")}>
            <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", isImportant ? "left-[22px]" : "left-0.5")} />
          </span>
        </button>
      </div>
    </Drawer>
  );
}
