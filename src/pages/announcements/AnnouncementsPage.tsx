import { useState } from "react";
import { CalendarClock, Megaphone, Pencil, Plus, Send, Star, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { AnnouncementDrawer } from "@/components/announcements/AnnouncementDrawer";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  IconButton,
  PriorityBadge,
  SkeletonCard,
  Tabs,
  TypeBadge,
} from "@/components/ui";
import { announcementService } from "@/services/announcementService";
import { classService } from "@/services/classService";
import { useAsync } from "@/lib/hooks";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { apiMessage } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Announcement } from "@/types";

export default function AnnouncementsPage() {
  const { hasRole } = useAuth();
  const toast = useToast();
  const canManage = hasRole("admin", "teacher");

  const [tab, setTab] = useState<"published" | "drafts">("published");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [deleting, setDeleting] = useState<Announcement | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [publishingId, setPublishingId] = useState<string | null>(null);

  const { data: classData } = useAsync(() => (canManage ? classService.all() : Promise.resolve([])), []);
  const { data, loading, error, reload } = useAsync(
    () => announcementService.list({ status: tab === "published" ? "published" : "draft", limit: 50 }),
    [tab],
  );

  function openNew() {
    setEditing(null);
    setDrawerOpen(true);
  }
  function openEdit(a: Announcement) {
    setEditing(a);
    setDrawerOpen(true);
  }

  async function publish(a: Announcement) {
    setPublishingId(a.id);
    try {
      await announcementService.publish(a.id);
      toast.success("Announcement published.");
      reload();
    } catch (err) {
      toast.error(apiMessage(err, "Could not publish."));
    } finally {
      setPublishingId(null);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await announcementService.remove(deleting.id);
      toast.success("Announcement deleted.");
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(apiMessage(err, "Could not delete."));
    } finally {
      setDeleteLoading(false);
    }
  }

  const items = data?.items ?? [];

  return (
    <div>
      <PageHeader
        title="Announcements"
        description="Broadcast updates to students, teachers, and parents."
        actions={
          canManage && (
            <Button leftIcon={<Plus size={18} />} onClick={openNew}>
              New Announcement
            </Button>
          )
        }
      />

      {canManage && (
        <Tabs
          tabs={[
            { key: "published", label: "Published" },
            { key: "drafts", label: "Drafts" },
          ]}
          active={tab}
          onChange={(k) => setTab(k as "published" | "drafts")}
          className="mb-6"
        />
      )}

      {error ? (
        <Card>
          <ErrorState message={error} onRetry={reload} />
        </Card>
      ) : loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Megaphone size={26} />}
            title={tab === "drafts" ? "No drafts" : "No announcements yet"}
            description={canManage ? "Create an announcement to keep your school informed." : "Check back later for school updates."}
            action={canManage ? <Button leftIcon={<Plus size={18} />} onClick={openNew}>New Announcement</Button> : undefined}
          />
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {items.map((a) => (
            <Card key={a.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <TypeBadge type={a.type} />
                  <PriorityBadge priority={a.priority} />
                </div>
                {a.isImportant && <Star size={18} className="shrink-0 fill-gold text-gold" />}
              </div>
              <h3 className="mt-3 text-base font-semibold text-ink">{a.title}</h3>
              <p className="mt-1.5 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{a.content}</p>

              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <span className="flex items-center gap-1.5 text-[12px] text-muted">
                  <CalendarClock size={14} />
                  {a.status === "published"
                    ? `Published ${formatDate(a.publishedAt ?? a.createdAt)}`
                    : `Draft · ${formatDate(a.createdAt)}`}
                  {a.expiresAt && <span className="text-muted">· expires {formatDate(a.expiresAt)}</span>}
                </span>
                {canManage && (
                  <div className="flex items-center gap-1">
                    {a.status === "draft" && (
                      <Button size="sm" variant="subtle" leftIcon={<Send size={14} />} isLoading={publishingId === a.id} onClick={() => publish(a)}>
                        Publish
                      </Button>
                    )}
                    <IconButton icon={<Pencil size={16} />} label="Edit" tone="gold" onClick={() => openEdit(a)} />
                    <IconButton icon={<Trash2 size={16} />} label="Delete" tone="danger" onClick={() => setDeleting(a)} />
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <AnnouncementDrawer
        key={editing?.id ?? "new"}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSaved={reload}
        announcement={editing}
        classes={classData ?? []}
      />

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Delete announcement?"
        message={`"${deleting?.title}" will be permanently removed.`}
      />
    </div>
  );
}
