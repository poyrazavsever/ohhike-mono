import type {
  CreatePlanItemRequest,
  PlanItem,
  UpdatePlanItemRequest,
  WeekDay,
} from "@ohhike/contracts";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Button,
  Card,
  Dialog,
  EmptyState,
  Field,
  IconButton,
  Input,
  Section,
  Select,
  Skeleton,
  Textarea,
} from "@ohhike/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";

import { activityQueryKeys } from "@/features/activity/activity-service";
import { useSession } from "@/features/auth/session-context";
import {
  formatLocalDateLabel,
  formatMonthDayLabel,
  formatWeekdayLabel,
  planItemCategoryLabels,
} from "@/features/planning/planning-format";
import {
  formValuesToPlanItemRequest,
  getDefaultPlanItemFormValues,
  planItemFormSchema,
  planItemToFormValues,
  type PlanItemFormValues,
} from "@/features/planning/planning-form-schema";
import {
  completePlanItem,
  createPlanItem,
  deletePlanItem,
  getWeek,
  movePlanItem,
  planningQueryKeys,
  updatePlanItem,
} from "@/features/planning/planning-service";
import { ApiClientError } from "@/shared/api/client";
import { addLocalDays, getLocalDate, getWeekDates, getWeekStart } from "@/shared/datetime/timezone";

import "./planning-page.css";

const fieldErrorMap: Record<string, keyof PlanItemFormValues> = {
  category: "category",
  localDate: "localDate",
  target: "target",
  title: "title",
};

function usePlanningRefresh() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: planningQueryKeys.all });
    void queryClient.invalidateQueries({ queryKey: activityQueryKeys.all });
  };
}

function applyApiFormError(error: unknown, form: ReturnType<typeof useForm<PlanItemFormValues>>) {
  if (error instanceof ApiClientError) {
    for (const [apiField, message] of Object.entries(error.fieldErrors ?? {})) {
      const formField = fieldErrorMap[apiField];
      if (formField) form.setError(formField, { message });
    }
    form.setError("root", { message: error.message });
    return;
  }

  form.setError("root", { message: "Plan maddesi kaydedilemedi. Lütfen yeniden deneyin." });
}

function PlanItemFormDialog({
  defaultDate,
  item,
  onSubmit,
  trigger,
  weekStart,
}: {
  defaultDate: string;
  item?: PlanItem;
  onSubmit: (input: CreatePlanItemRequest | UpdatePlanItemRequest) => Promise<void>;
  trigger: ReactNode;
  weekStart: string;
}) {
  const [open, setOpen] = useState(false);
  const weekDates = getWeekDates(weekStart);
  const form = useForm<PlanItemFormValues>({
    defaultValues: item ? planItemToFormValues(item) : getDefaultPlanItemFormValues(defaultDate),
    resolver: zodResolver(planItemFormSchema),
  });

  useEffect(() => {
    if (!open) return;
    form.reset(item ? planItemToFormValues(item) : getDefaultPlanItemFormValues(defaultDate));
  }, [defaultDate, form, item, open]);

  const submit = form.handleSubmit(async (values) => {
    form.clearErrors("root");
    try {
      await onSubmit(formValuesToPlanItemRequest(values));
      setOpen(false);
    } catch (error) {
      applyApiFormError(error, form);
    }
  });

  return (
    <Dialog
      description="Kategori, gün ve başlık yeterli; hedef kısmı isteğe bağlıdır."
      onOpenChange={setOpen}
      open={open}
      title={item ? "Plan maddesini düzenle" : "Plan maddesi ekle"}
      trigger={trigger}
    >
      <form className="planning-form" noValidate onSubmit={(event) => void submit(event)}>
        {form.formState.errors.root?.message ? (
          <Alert title="Plan kaydedilemedi" tone="destructive">
            {form.formState.errors.root.message}
          </Alert>
        ) : null}
        <div className="planning-form__grid">
          <Field
            error={form.formState.errors.category?.message}
            htmlFor="plan-category"
            label="Kategori"
          >
            <Select {...form.register("category")}>
              {Object.entries(planItemCategoryLabels).map(([category, label]) => (
                <option key={category} value={category}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            error={form.formState.errors.localDate?.message}
            htmlFor="plan-local-date"
            label="Gün"
          >
            <Select {...form.register("localDate")}>
              {weekDates.map((date) => (
                <option key={date} value={date}>
                  {formatLocalDateLabel(date)}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field error={form.formState.errors.title?.message} htmlFor="plan-title" label="Başlık">
          <Input placeholder="Örn. 20 dk yürüyüş" {...form.register("title")} />
        </Field>
        <Field
          error={form.formState.errors.target?.message}
          htmlFor="plan-target"
          label="Hedef"
          optional
        >
          <Textarea placeholder="Kısa açıklama veya hedef." {...form.register("target")} />
        </Field>
        <div className="planning-form__actions">
          <Button
            disabled={form.formState.isSubmitting}
            onClick={() => setOpen(false)}
            variant="secondary"
          >
            Vazgeç
          </Button>
          <Button isLoading={form.formState.isSubmitting} type="submit">
            {item ? "Kaydet" : "Ekle"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function DeletePlanItemDialog({
  item,
  onDelete,
}: {
  item: PlanItem;
  onDelete: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  async function confirmDelete() {
    setPending(true);
    setError(undefined);
    try {
      await onDelete();
      setOpen(false);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Plan maddesi silinemedi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog
      footer={
        <>
          <Button disabled={pending} onClick={() => setOpen(false)} variant="secondary">
            Vazgeç
          </Button>
          <Button
            isLoading={pending}
            onClick={() => void confirmDelete()}
            variant="destructive-soft"
          >
            Sil
          </Button>
        </>
      }
      onOpenChange={setOpen}
      open={open}
      title={`${item.title} silinsin mi?`}
      trigger={
        <Button size="sm" variant="destructive-soft">
          <Trash2 aria-hidden="true" size={16} />
          Sil
        </Button>
      }
    >
      <p className="planning-delete-copy">Bu plan maddesi kalıcı olarak silinecek.</p>
      {error ? (
        <Alert title="Silme tamamlanamadı" tone="destructive">
          {error}
        </Alert>
      ) : null}
    </Dialog>
  );
}

function PlanItemCard({
  item,
  onComplete,
  onDelete,
  onMove,
  onUpdate,
  weekStart,
}: {
  item: PlanItem;
  onComplete: (item: PlanItem) => Promise<void>;
  onDelete: (item: PlanItem) => Promise<void>;
  onMove: (item: PlanItem, localDate: string) => Promise<void>;
  onUpdate: (item: PlanItem, input: UpdatePlanItemRequest) => Promise<void>;
  weekStart: string;
}) {
  const weekDates = getWeekDates(weekStart);

  return (
    <Card
      className="plan-item-card"
      padding="compact"
      tone={item.completedAt ? "tinted" : "default"}
    >
      <div className="plan-item-card__main">
        <div>
          <span className="plan-item-card__category">{planItemCategoryLabels[item.category]}</span>
          <h3>{item.title}</h3>
          {item.target ? <p>{item.target}</p> : null}
        </div>
        <Button
          aria-pressed={Boolean(item.completedAt)}
          onClick={() => void onComplete(item)}
          size="sm"
          variant={item.completedAt ? "soft" : "secondary"}
        >
          <Check aria-hidden="true" size={16} />
          {item.completedAt ? "Tamamlandı" : "Tamamla"}
        </Button>
      </div>
      <div className="plan-item-card__controls">
        <label>
          Taşı
          <select
            value={item.localDate}
            onChange={(event) => void onMove(item, event.target.value)}
          >
            {weekDates.map((date) => (
              <option key={date} value={date}>
                {formatLocalDateLabel(date)}
              </option>
            ))}
          </select>
        </label>
        <PlanItemFormDialog
          defaultDate={item.localDate}
          item={item}
          onSubmit={(input) => onUpdate(item, input)}
          weekStart={weekStart}
          trigger={
            <Button size="sm" variant="secondary">
              <Pencil aria-hidden="true" size={16} />
              Düzenle
            </Button>
          }
        />
        <DeletePlanItemDialog item={item} onDelete={() => onDelete(item)} />
      </div>
    </Card>
  );
}

function WeekDayColumn({
  day,
  mutations,
  weekStart,
}: {
  day: WeekDay;
  mutations: PlanningMutations;
  weekStart: string;
}) {
  return (
    <section className="week-day-column" aria-labelledby={`week-day-${day.date}`}>
      <div className="week-day-column__header">
        <h2 id={`week-day-${day.date}`}>
          <span>{formatWeekdayLabel(day.date)}</span>
          <strong>{formatMonthDayLabel(day.date)}</strong>
        </h2>
        <PlanItemFormDialog
          defaultDate={day.date}
          onSubmit={(input) => mutations.create(input as CreatePlanItemRequest)}
          weekStart={weekStart}
          trigger={
            <IconButton
              label={`${formatLocalDateLabel(day.date)} için plan ekle`}
              size="sm"
              variant="secondary"
            >
              <Plus aria-hidden="true" size={16} />
            </IconButton>
          }
        />
      </div>
      {day.items.length ? (
        <div className="week-day-column__items">
          {day.items.map((item) => (
            <PlanItemCard
              item={item}
              key={item.id}
              onComplete={mutations.complete}
              onDelete={mutations.delete}
              onMove={mutations.move}
              onUpdate={mutations.update}
              weekStart={weekStart}
            />
          ))}
        </div>
      ) : (
        <p className="week-day-column__empty">Bu gün için plan yok.</p>
      )}
    </section>
  );
}

interface PlanningMutations {
  complete: (item: PlanItem) => Promise<void>;
  create: (input: CreatePlanItemRequest) => Promise<void>;
  delete: (item: PlanItem) => Promise<void>;
  move: (item: PlanItem, localDate: string) => Promise<void>;
  update: (item: PlanItem, input: UpdatePlanItemRequest) => Promise<void>;
}

function usePlanningMutations(): PlanningMutations {
  const refreshPlanning = usePlanningRefresh();
  const createMutation = useMutation({
    mutationFn: (input: CreatePlanItemRequest) => createPlanItem(input),
    onSuccess: refreshPlanning,
  });
  const updateMutation = useMutation({
    mutationFn: ({ item, input }: { item: PlanItem; input: UpdatePlanItemRequest }) =>
      updatePlanItem(item.id, input),
    onSuccess: refreshPlanning,
  });
  const completeMutation = useMutation({
    mutationFn: (item: PlanItem) => completePlanItem(item.id, { completed: !item.completedAt }),
    onSuccess: refreshPlanning,
  });
  const moveMutation = useMutation({
    mutationFn: ({ item, localDate }: { item: PlanItem; localDate: string }) =>
      movePlanItem(item.id, { localDate }),
    onSuccess: refreshPlanning,
  });
  const deleteMutation = useMutation({
    mutationFn: (item: PlanItem) => deletePlanItem(item.id),
    onSuccess: refreshPlanning,
  });

  return {
    complete: async (item) => {
      await completeMutation.mutateAsync(item);
    },
    create: async (input) => {
      await createMutation.mutateAsync(input);
    },
    delete: async (item) => {
      await deleteMutation.mutateAsync(item);
    },
    move: async (item, localDate) => {
      if (item.localDate === localDate) return;
      await moveMutation.mutateAsync({ item, localDate });
    },
    update: async (item, input) => {
      await updateMutation.mutateAsync({ item, input });
    },
  };
}

export function TodayPlanSection({ date, items }: { date: string; items: PlanItem[] }) {
  const weekStart = getWeekStart(date);
  const mutations = usePlanningMutations();

  return (
    <Section
      action={
        <PlanItemFormDialog
          defaultDate={date}
          onSubmit={(input) => mutations.create(input as CreatePlanItemRequest)}
          weekStart={weekStart}
          trigger={
            <Button size="sm" variant="secondary">
              <Plus aria-hidden="true" size={16} />
              Plan ekle
            </Button>
          }
        />
      }
      title="Bugünün planı"
    >
      {items.length ? (
        <div className="week-day-column__items">
          {items.map((item) => (
            <PlanItemCard
              item={item}
              key={item.id}
              onComplete={mutations.complete}
              onDelete={mutations.delete}
              onMove={mutations.move}
              onUpdate={mutations.update}
              weekStart={weekStart}
            />
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            description="Bu gün için gerçek veritabanında plan maddesi bulunmuyor."
            eyebrow="Bugün yeniden başla"
            title="Plan boş"
          />
        </Card>
      )}
    </Section>
  );
}

export function WeekPage() {
  const session = useSession();
  const timeZone = session.me?.preferences.timezone ?? "UTC";
  const [weekStart, setWeekStart] = useState(() => getWeekStart(getLocalDate(timeZone)));
  const week = useQuery({
    queryFn: () => getWeek(weekStart),
    queryKey: planningQueryKeys.week(weekStart),
  });
  const mutations = usePlanningMutations();

  return (
    <div className="planning-page">
      <div className="planning-toolbar">
        <Input
          aria-label="Hafta seç"
          className="planning-toolbar__date"
          id="week-start"
          type="date"
          value={weekStart}
          onChange={(event) => setWeekStart(getWeekStart(event.target.value))}
        />
        <div className="planning-toolbar__actions">
          <Button onClick={() => setWeekStart(addLocalDays(weekStart, -7))} variant="secondary">
            Önceki hafta
          </Button>
          <Button
            onClick={() => setWeekStart(getWeekStart(getLocalDate(timeZone)))}
            variant="secondary"
          >
            Bu hafta
          </Button>
          <Button onClick={() => setWeekStart(addLocalDays(weekStart, 7))} variant="secondary">
            Sonraki hafta
          </Button>
        </div>
      </div>

      {week.isError ? (
        <Alert title="Hafta yüklenemedi" tone="destructive">
          Gerçek API yanıtı alınamadı.{" "}
          <button onClick={() => void week.refetch()}>Yeniden dene</button>
        </Alert>
      ) : null}

      {week.isPending ? (
        <div className="week-grid" aria-busy="true" aria-label="Haftalık plan yükleniyor">
          {Array.from({ length: 7 }, (_value, index) => (
            <Skeleton height="14rem" key={index} />
          ))}
        </div>
      ) : week.data ? (
        <>
          <div className="planning-summary">
            <Card padding="compact" tone="tinted">
              <span>Plan</span>
              <strong>{week.data.summary.totalCount}</strong>
            </Card>
            <Card padding="compact" tone="subtle">
              <span>Tamamlanan</span>
              <strong>{week.data.summary.completedCount}</strong>
            </Card>
          </div>
          <div className="week-grid">
            {week.data.days.map((day) => (
              <WeekDayColumn day={day} key={day.date} mutations={mutations} weekStart={weekStart} />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
