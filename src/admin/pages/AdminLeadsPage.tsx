import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  Calculator,
  Calendar,
  Columns3,
  GripVertical,
  List,
  Mail,
  MessageCircle,
  Phone,
  Save,
  Trash2,
  User,
} from 'lucide-react';
import {
  adminApi,
  type AdminLead,
  type LeadStatus,
} from '../../lib/adminApi';
import {
  buildClientEmailReplyUrl,
  buildClientWhatsAppReplyUrl,
  extractClientEmail,
  extractClientPhone,
} from '../../lib/whatsapp';
import { SlideOverDrawer } from '../components/ui/SlideOverDrawer';

interface AdminLeadsPageProps {
  onNotify: (msg: string, undoAction?: () => void) => void;
  onCountsChanged: () => void;
}

const COLUMNS: Array<{
  id: LeadStatus;
  label: string;
  accent: string;
  badgeBg: string;
}> = [
  {
    id: 'new',
    label: 'جديد',
    accent: 'border-[#42D6B0]/50',
    badgeBg: 'bg-[#42D6B0]/15 text-[#42D6B0]',
  },
  {
    id: 'contacted',
    label: 'تم التواصل',
    accent: 'border-[#82939E]/40',
    badgeBg: 'bg-[#1D3444] text-[#F1F4F6]',
  },
  {
    id: 'in_progress',
    label: 'قيد التنفيذ',
    accent: 'border-[#42D6B0]/35',
    badgeBg: 'bg-[#42D6B0]/10 text-[#42D6B0]',
  },
  {
    id: 'closed',
    label: 'مغلق',
    accent: 'border-[#82939E]/25',
    badgeBg: 'bg-[#82939E]/15 text-[#82939E]',
  },
];

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('ar-SA', {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

function DraggableLeadCard({
  lead,
  onOpen,
  isOverlay = false,
}: {
  lead: AdminLead;
  onOpen?: (lead: AdminLead) => void;
  isOverlay?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: lead.id,
      data: { status: lead.status },
    });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  const clientPhone = extractClientPhone(lead.contact_info, lead.brief_json);
  const clientEmail = clientPhone
    ? null
    : extractClientEmail(lead.contact_info);

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      onClick={() => onOpen?.(lead)}
      className={`group cursor-pointer rounded-xl border border-[#82939E]/20 bg-[#101820]/90 p-3.5 transition hover:border-[#42D6B0]/45 ${
        isDragging ? 'opacity-40' : ''
      } ${isOverlay ? 'shadow-2xl ring-2 ring-[#42D6B0]/50' : ''}`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-sm font-bold text-[#F1F4F6]">
            {lead.client_name}
          </div>
          <div
            dir="ltr"
            className="truncate text-xs text-[#82939E]"
          >
            {lead.contact_info}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {!isOverlay && clientPhone && (
            <a
              href={buildClientWhatsAppReplyUrl(
                clientPhone,
                lead.client_name,
                lead.project_type,
              )}
              target="_blank"
              rel="noopener noreferrer"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              title="رد عبر واتساب"
              className="rounded-lg bg-[#42D6B0]/15 p-1 text-[#42D6B0] transition hover:bg-[#42D6B0] hover:text-[#101820]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
            </a>
          )}
          {!isOverlay && !clientPhone && clientEmail && (
            <a
              href={buildClientEmailReplyUrl(
                clientEmail,
                lead.client_name,
                lead.project_type,
              )}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              title="رد عبر الإيميل"
              className="rounded-lg bg-[#1D3444] p-1 text-[#42D6B0] transition hover:bg-[#42D6B0] hover:text-[#101820]"
            >
              <Mail className="h-3.5 w-3.5" />
            </a>
          )}

          <button
            type="button"
            {...(isOverlay ? {} : listeners)}
            {...(isOverlay ? {} : attributes)}
            onClick={(e) => e.stopPropagation()}
            title="اسحب لتغيير الحالة"
            className="cursor-grab rounded-lg p-1 text-[#82939E] hover:bg-[#1D3444] hover:text-[#F1F4F6] active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4" />
          </button>
        </div>
      </div>

      {lead.project_type && (
        <div className="mb-2 truncate text-xs font-medium text-[#42D6B0]">
          {lead.project_type}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#82939E]/15 pt-2 text-[11px] text-[#82939E]">
        <span className="inline-flex items-center gap-1 rounded-md bg-[#1D3444]/80 px-2 py-0.5 text-[#F1F4F6]">
          {lead.source === 'estimator' ? (
            <>
              <Calculator className="h-3 w-3 text-[#42D6B0]" />
              حاسبة الأسعار
            </>
          ) : (
            <>
              <MessageCircle className="h-3 w-3 text-[#42D6B0]" />
              تواصل مباشر
            </>
          )}
        </span>

        {lead.estimated_min !== null && lead.estimated_max !== null ? (
          <span dir="ltr" className="font-mono font-bold text-[#F1F4F6]">
            {lead.estimated_min.toLocaleString('en-US')}–
            {lead.estimated_max.toLocaleString('en-US')} SAR
          </span>
        ) : (
          <span>{formatDate(lead.created_at)}</span>
        )}
      </div>
    </div>
  );
}

function KanbanColumn({
  column,
  leads,
  onOpenLead,
}: {
  column: (typeof COLUMNS)[number];
  leads: AdminLead[];
  onOpenLead: (lead: AdminLead) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[340px] flex-col rounded-2xl border bg-[#1D3444]/35 p-3 transition ${
        isOver
          ? 'border-[#42D6B0] bg-[#1D3444]/65'
          : `${column.accent}`
      }`}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <span className="text-sm font-black text-[#F1F4F6]">
          {column.label}
        </span>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${column.badgeBg}`}
        >
          {leads.length}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2.5">
        {leads.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[#82939E]/20 p-4 text-center text-xs text-[#82939E]">
            اسحب الطلبات هنا
          </div>
        ) : (
          leads.map((lead) => (
            <DraggableLeadCard
              key={lead.id}
              lead={lead}
              onOpen={onOpenLead}
            />
          ))
        )}
      </div>
    </div>
  );
}

export function AdminLeadsPage({
  onNotify,
  onCountsChanged,
}: AdminLeadsPageProps) {
  const [leads, setLeads] = useState<AdminLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [sourceFilter, setSourceFilter] = useState<
    'all' | 'estimator' | 'contact'
  >('all');
  const [activeDragLead, setActiveDragLead] = useState<AdminLead | null>(null);

  const [selectedLead, setSelectedLead] = useState<AdminLead | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const pendingDeletes = useRef<Map<string, number>>(new Map());

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getLeads();
      setLeads(res.items);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل تحميل الطلبات');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const timers = pendingDeletes.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, []);

  const filteredLeads = useMemo(() => {
    if (sourceFilter === 'all') return leads;
    return leads.filter((l) => l.source === sourceFilter);
  }, [leads, sourceFilter]);

  const openLeadDrawer = (lead: AdminLead) => {
    setSelectedLead(lead);
    setNotesDraft(lead.notes ?? '');
  };

  const handleStatusChange = async (leadId: string, nextStatus: LeadStatus) => {
    const previous = leads;
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status: nextStatus } : l)),
    );
    if (selectedLead?.id === leadId) {
      setSelectedLead((prev) =>
        prev ? { ...prev, status: nextStatus } : prev,
      );
    }

    try {
      await adminApi.updateLead({ id: leadId, status: nextStatus });
      onCountsChanged();
    } catch (err) {
      setLeads(previous);
      onNotify(err instanceof Error ? err.message : 'فشل تحديث الحالة');
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const found = leads.find((l) => l.id === String(event.active.id)) ?? null;
    setActiveDragLead(found);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragLead(null);
    const { active, over } = event;
    if (!over) return;
    const leadId = String(active.id);
    const targetStatus = String(over.id) as LeadStatus;
    const lead = leads.find((l) => l.id === leadId);
    if (!lead || lead.status === targetStatus) return;
    void handleStatusChange(leadId, targetStatus);
  };

  const handleSaveNotes = async () => {
    if (!selectedLead) return;
    setSavingNotes(true);
    try {
      const res = await adminApi.updateLead({
        id: selectedLead.id,
        notes: notesDraft,
      });
      setLeads((prev) =>
        prev.map((l) => (l.id === selectedLead.id ? res.item : l)),
      );
      setSelectedLead(res.item);
      onNotify('تم حفظ الملاحظات بنجاح');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل حفظ الملاحظات');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDeleteLead = async (lead: AdminLead) => {
    setSelectedLead(null);
    const snapshot = [...leads];
    setLeads((prev) => prev.filter((l) => l.id !== lead.id));

    try {
      await adminApi.deleteLead(lead.id);
      onCountsChanged();
      onNotify(`تم حذف طلب "${lead.client_name}"`);
    } catch (err) {
      setLeads(snapshot);
      onNotify(err instanceof Error ? err.message : 'فشل حذف الطلب');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'الكل' },
              { id: 'estimator', label: 'حاسبة الأسعار' },
              { id: 'contact', label: 'تواصل مباشر' },
            ] as const
          ).map((f) => {
            const active = sourceFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSourceFilter(f.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-[#42D6B0] text-[#101820]'
                    : 'border border-[#82939E]/25 bg-[#1D3444]/40 text-[#F1F4F6] hover:border-[#42D6B0]/40'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[#82939E]/25 bg-[#1D3444]/40 p-1">
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              viewMode === 'kanban'
                ? 'bg-[#42D6B0] text-[#101820]'
                : 'text-[#82939E] hover:text-[#F1F4F6]'
            }`}
          >
            <Columns3 className="h-3.5 w-3.5" />
            كانبان
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              viewMode === 'list'
                ? 'bg-[#42D6B0] text-[#101820]'
                : 'text-[#82939E] hover:text-[#F1F4F6]'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            قائمة
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {COLUMNS.map((c) => (
            <div
              key={c.id}
              className="h-64 animate-pulse rounded-2xl border border-[#82939E]/15 bg-[#1D3444]/30"
            />
          ))}
        </div>
      ) : viewMode === 'kanban' ? (
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {COLUMNS.map((col) => (
              <KanbanColumn
                key={col.id}
                column={col}
                leads={filteredLeads.filter((l) => l.status === col.id)}
                onOpenLead={openLeadDrawer}
              />
            ))}
          </div>

          <DragOverlay>
            {activeDragLead ? (
              <DraggableLeadCard lead={activeDragLead} isOverlay />
            ) : null}
          </DragOverlay>
        </DndContext>
      ) : (
        <div className="space-y-2.5">
          {filteredLeads.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#82939E]/25 bg-[#1D3444]/25 p-10 text-center text-sm text-[#82939E]">
              لا توجد طلبات مطابقة حالياً.
            </div>
          ) : (
            filteredLeads.map((lead) => {
              const colMeta = COLUMNS.find((c) => c.id === lead.status);
              return (
                <div
                  key={lead.id}
                  onClick={() => openLeadDrawer(lead)}
                  className="flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#82939E]/20 bg-[#1D3444]/40 p-4 transition hover:border-[#42D6B0]/45"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#F1F4F6]">
                        {lead.client_name}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          colMeta?.badgeBg ?? ''
                        }`}
                      >
                        {colMeta?.label ?? lead.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#82939E]">
                      <span dir="ltr">{lead.contact_info}</span>
                      {lead.project_type && (
                        <span className="text-[#42D6B0]">
                          {lead.project_type}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-[#82939E]">
                    {lead.estimated_min !== null &&
                      lead.estimated_max !== null && (
                        <span dir="ltr" className="font-mono font-bold text-[#F1F4F6]">
                          {lead.estimated_min.toLocaleString('en-US')}–
                          {lead.estimated_max.toLocaleString('en-US')} SAR
                        </span>
                      )}
                    <span>{formatDate(lead.created_at)}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Lead Details Drawer */}
      <SlideOverDrawer
        isOpen={Boolean(selectedLead)}
        onClose={() => setSelectedLead(null)}
        title={selectedLead ? `تفاصيل طلب: ${selectedLead.client_name}` : ''}
      >
        {selectedLead && (
          <div className="space-y-5">
            {/* Client Info Summary */}
            <div className="space-y-2.5 rounded-2xl border border-[#82939E]/20 bg-[#1D3444]/45 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#F1F4F6]">
                <User className="h-4 w-4 text-[#42D6B0]" />
                <span>{selectedLead.client_name}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#82939E]">
                <Phone className="h-3.5 w-3.5 text-[#42D6B0]" />
                <span dir="ltr">{selectedLead.contact_info}</span>
              </div>
              {selectedLead.timeline && (
                <div className="flex items-center gap-2 text-xs text-[#82939E]">
                  <Calendar className="h-3.5 w-3.5 text-[#42D6B0]" />
                  <span>{selectedLead.timeline}</span>
                </div>
              )}
              {selectedLead.estimated_min !== null &&
                selectedLead.estimated_max !== null && (
                  <div className="pt-1 text-xs font-bold text-[#42D6B0]">
                    التقدير:{' '}
                    <span dir="ltr" className="font-mono">
                      {selectedLead.estimated_min.toLocaleString('en-US')} –{' '}
                      {selectedLead.estimated_max.toLocaleString('en-US')} SAR
                    </span>
                  </div>
                )}
            </div>

            {/* Status Switcher */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#82939E]">
                حالة الطلب
              </label>
              <div className="grid grid-cols-2 gap-2">
                {COLUMNS.map((col) => {
                  const active = selectedLead.status === col.id;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() =>
                        void handleStatusChange(selectedLead.id, col.id)
                      }
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        active
                          ? 'border-[#42D6B0] bg-[#42D6B0]/15 text-[#42D6B0]'
                          : 'border-[#82939E]/25 bg-[#101820]/60 text-[#F1F4F6] hover:border-[#42D6B0]/40'
                      }`}
                    >
                      {col.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Message / Brief */}
            {selectedLead.message && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#82939E]">
                  الرسالة / الملخص
                </label>
                <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#82939E]/20 bg-[#101820]/80 p-3.5 font-sans text-xs leading-relaxed text-[#F1F4F6]">
                  {selectedLead.message}
                </pre>
              </div>
            )}

            {selectedLead.brief_json && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#82939E]">
                  بيانات البريف التفصيلية
                </label>
                <div className="space-y-1.5 rounded-xl border border-[#82939E]/20 bg-[#101820]/80 p-3.5 text-xs">
                  {Object.entries(selectedLead.brief_json).map(([k, v]) => (
                    <div
                      key={k}
                      className="flex items-start justify-between gap-3 border-b border-[#82939E]/10 pb-1.5 last:border-0 last:pb-0"
                    >
                      <span className="font-bold text-[#82939E]">{k}</span>
                      <span className="text-end text-[#F1F4F6]">
                        {Array.isArray(v) ? v.join('، ') : String(v ?? '')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Internal Notes */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#82939E]">
                ملاحظات خاصة (داخلية)
              </label>
              <textarea
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="أضف ملاحظات المتابعة أو السعر المتفق عليه..."
                className="w-full rounded-xl border border-[#82939E]/25 bg-[#101820]/80 px-3.5 py-2.5 text-xs text-[#F1F4F6] placeholder-[#82939E]/60 focus:border-[#42D6B0] focus:outline-none"
              />
              <button
                type="button"
                disabled={savingNotes}
                onClick={() => void handleSaveNotes()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1D3444] px-4 py-2 text-xs font-bold text-[#42D6B0] transition hover:bg-[#1D3444]/80 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {savingNotes ? 'جاري الحفظ...' : 'حفظ الملاحظات'}
              </button>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2.5 border-t border-[#82939E]/15 pt-4">
              {(() => {
                const phone = extractClientPhone(
                  selectedLead.contact_info,
                  selectedLead.brief_json,
                );
                const email = phone
                  ? null
                  : extractClientEmail(selectedLead.contact_info);

                if (phone) {
                  return (
                    <a
                      href={buildClientWhatsAppReplyUrl(
                        phone,
                        selectedLead.client_name,
                        selectedLead.project_type,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#42D6B0] px-4 py-2.5 text-xs font-black text-[#101820] transition hover:brightness-105"
                    >
                      <MessageCircle className="h-4 w-4" />
                      رد عبر واتساب
                    </a>
                  );
                }

                if (email) {
                  return (
                    <a
                      href={buildClientEmailReplyUrl(
                        email,
                        selectedLead.client_name,
                        selectedLead.project_type,
                      )}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#42D6B0] px-4 py-2.5 text-xs font-black text-[#101820] transition hover:brightness-105"
                    >
                      <Mail className="h-4 w-4" />
                      رد عبر الإيميل
                    </a>
                  );
                }

                return (
                  <span className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#82939E]/25 bg-[#101820]/60 px-4 py-2.5 text-xs font-bold text-[#82939E]">
                    لا يوجد رقم واتساب أو إيميل صالح
                  </span>
                );
              })()}

              <button
                type="button"
                onClick={() => handleDeleteLead(selectedLead)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs font-bold text-red-300 transition hover:bg-red-500/20"
              >
                <Trash2 className="h-4 w-4" />
                حذف
              </button>
            </div>
          </div>
        )}
      </SlideOverDrawer>
    </div>
  );
}
