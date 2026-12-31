import type { Activity, CreateActivityRequest, UpdateActivityRequest } from "@ohhike/contracts";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Button,
  Card,
  Dialog,
  EmptyState,
  Field,
  Input,
  Section,
  Select,
  Skeleton,
  Textarea,
} from "@ohhike/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useForm, useWatch, type UseFormReturn } from "react-hook-form";

import {
  activityKindLabels,
  formatActivityTime,
  formatDistance,
  formatDuration,
  getActivityTitle,
} from "@/features/activity/activity-format";
import {
  activityFormSchema,
  activityToFormValues,
  formValuesToActivityRequest,
  getDefaultActivityFormValues,
  type ActivityFormInputValues,
  type ActivityFormValues,
} from "@/features/activity/activity-form-schema";
import {
  activityQueryKeys,
  createActivity,
  deleteActivity,
  getToday,
  listActivities,
  updateActivity,
} from "@/features/activity/activity-service";
import { useSession } from "@/features/auth/session-context";
import { ApiClientError } from "@/shared/api/client";
import { getLocalDate } from "@/shared/datetime/timezone";
import { TodayPlanSection } from "@/pages/planning/PlanningPage";

import "./activity-pages.css";

const fieldErrorMap: Record<string, keyof ActivityFormValues> = {
  customKind: "customKind",
  distanceMeters: "distanceKilometers",
  durationSeconds: "durationMinutes",
  kind: "kind",
  note: "note",
  startedAt: "startedAtLocal",
};

function useActivityRefresh() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: activityQueryKeys.all });
}

type ActivityFormReturn = UseFormReturn<ActivityFormInputValues, unknown, ActivityFormValues>;

function applyApiFormError(error: unknown, form: ActivityFormReturn) {
  if (error instanceof ApiClientError) {
    for (const [apiField, message] of Object.entries(error.fieldErrors ?? {})) {
      const formField = fieldErrorMap[apiField];
      if (formField) form.setError(formField, { message });
    }
    form.setError("root", { message: error.message });
    return;
  }

  form.setError("root", { message: "Aktivite kaydedilemedi. Lütfen yeniden deneyin." });
}

function ActivityFormDialog({
  activity,
  onSubmit,
  timeZone,
  trigger,
}: {
  activity?: Activity;
  onSubmit: (input: CreateActivityRequest | UpdateActivityRequest) => Promise<void>;
  timeZone: string;
  trigger: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const form = useForm<ActivityFormInputValues, unknown, ActivityFormValues>({
    defaultValues: activity
      ? activityToFormValues(activity, timeZone)
      : getDefaultActivityFormValues(timeZone),
    resolver: zodResolver(activityFormSchema),
  });
  const selectedKind = useWatch({ control: form.control, name: "kind" });

  useEffect(() => {
    if (!open) return;
    form.reset(
      activity ? activityToFormValues(activity, timeZone) : getDefaultActivityFormValues(timeZone),
    );
  }, [activity, form, open, timeZone]);

  const submit = form.handleSubmit(async (values) => {
    form.clearErrors("root");
    try {
      await onSubmit(formValuesToActivityRequest(values, timeZone));
      setOpen(false);
    } catch (error) {
      applyApiFormError(error, form);
    }
  });

  return (
    <Dialog
      description="Tür, zaman ve süreyi gir; yürüyüş/koşu için mesafe isteğe bağlı."
      onOpenChange={setOpen}
      open={open}
      title={activity ? "Aktiviteyi düzenle" : "Aktivite ekle"}
      trigger={trigger}
    >
      <form className="activity-form" noValidate onSubmit={(event) => void submit(event)}>
        {form.formState.errors.root?.message ? (
          <Alert title="Kayıt tamamlanamadı" tone="destructive">
            {form.formState.errors.root.message}
          </Alert>
        ) : null}
        <div className="activity-form__grid">
          <Field error={form.formState.errors.kind?.message} htmlFor="activity-kind" label="Tür">
            <Select {...form.register("kind")}>
              {Object.entries(activityKindLabels).map(([kind, label]) => (
                <option key={kind} value={kind}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          {selectedKind === "custom" ? (
            <Field
              error={form.formState.errors.customKind?.message}
              htmlFor="activity-custom-kind"
              label="Serbest spor adı"
            >
              <Input placeholder="Tırmanış, yoga..." {...form.register("customKind")} />
            </Field>
          ) : null}
          <Field
            error={form.formState.errors.startedAtLocal?.message}
            htmlFor="activity-started-at"
            label="Başlangıç"
          >
            <Input type="datetime-local" {...form.register("startedAtLocal")} />
          </Field>
          <Field
            error={form.formState.errors.durationMinutes?.message}
            htmlFor="activity-duration"
            label="Süre"
          >
            <Input min={1} step={1} type="number" {...form.register("durationMinutes")} />
          </Field>
          <Field
            error={form.formState.errors.distanceKilometers?.message}
            htmlFor="activity-distance"
            label="Mesafe"
            optional
          >
            <Input
              inputMode="decimal"
              min={0}
              placeholder="3.2"
              step="0.01"
              type="number"
              {...form.register("distanceKilometers")}
            />
          </Field>
        </div>
        <Field
          error={form.formState.errors.note?.message}
          htmlFor="activity-note"
          label="Not"
          optional
        >
          <Textarea placeholder="Kısa bir not ekleyebilirsin." {...form.register("note")} />
        </Field>
        <div className="activity-form__actions">
          <Button
            disabled={form.formState.isSubmitting}
            onClick={() => setOpen(false)}
            variant="secondary"
          >
            Vazgeç
          </Button>
          <Button isLoading={form.formState.isSubmitting} type="submit">
            {activity ? "Kaydet" : "Ekle"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function DeleteActivityDialog({
  activity,
  onDelete,
}: {
  activity: Activity;
  onDelete: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function confirmDelete() {
    setError(undefined);
    setPending(true);
    try {
      await onDelete();
      setOpen(false);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Aktivite silinemedi.");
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
      title={`${getActivityTitle(activity)} silinsin mi?`}
      trigger={
        <Button size="sm" variant="destructive-soft">
          <Trash2 aria-hidden="true" size={16} />
          Sil
        </Button>
      }
    >
      <p className="activity-delete-copy">Bu kayıt kalıcı olarak silinecek.</p>
      {error ? (
        <Alert title="Silme tamamlanamadı" tone="destructive">
          {error}
        </Alert>
      ) : null}
    </Dialog>
  );
}

function ActivityCard({
  activity,
  onDelete,
  onUpdate,
  timeZone,
}: {
  activity: Activity;
  onDelete: (activityId: string) => Promise<void>;
  onUpdate: (activityId: string, input: UpdateActivityRequest) => Promise<void>;
  timeZone: string;
}) {
  return (
    <Card className="activity-card" padding="compact">
      <div className="activity-card__main">
        <div>
          <h3>{getActivityTitle(activity)}</h3>
          <p>{formatActivityTime(activity.startedAt, timeZone)}</p>
        </div>
        <div className="activity-card__metrics" aria-label="Aktivite metrikleri">
          <span>{formatDuration(activity.durationSeconds)}</span>
          <span>{formatDistance(activity.distanceMeters)}</span>
        </div>
      </div>
      {activity.note ? <p className="activity-card__note">{activity.note}</p> : null}
      <div className="activity-card__actions">
        <ActivityFormDialog
          activity={activity}
          onSubmit={(input) => onUpdate(activity.id, input)}
          timeZone={timeZone}
          trigger={
            <Button size="sm" variant="secondary">
              <Pencil aria-hidden="true" size={16} />
              Düzenle
            </Button>
          }
        />
        <DeleteActivityDialog activity={activity} onDelete={() => onDelete(activity.id)} />
      </div>
    </Card>
  );
}

function ActivityList({
  activities,
  emptyAction,
  emptyDescription,
  onDelete,
  onUpdate,
  timeZone,
}: {
  activities: Activity[];
  emptyAction?: ReactNode;
  emptyDescription: string;
  onDelete: (activityId: string) => Promise<void>;
  onUpdate: (activityId: string, input: UpdateActivityRequest) => Promise<void>;
  timeZone: string;
}) {
  if (activities.length === 0) {
    return (
      <Card>
        <EmptyState
          action={emptyAction}
          description={emptyDescription}
          eyebrow="Gerçek veritabanı boş"
          title="Henüz aktivite yok"
        />
      </Card>
    );
  }

  return (
    <div className="activity-list">
      {activities.map((activity) => (
        <ActivityCard
          activity={activity}
          key={activity.id}
          onDelete={onDelete}
          onUpdate={onUpdate}
          timeZone={timeZone}
        />
      ))}
    </div>
  );
}

export function TodayPage() {
  const session = useSession();
  const timeZone = session.me?.preferences.timezone ?? "UTC";
  const [date, setDate] = useState(() => getLocalDate(timeZone));
  const refreshActivities = useActivityRefresh();
  const today = useQuery({
    queryFn: () => getToday(date),
    queryKey: activityQueryKeys.today(date),
  });
  const createMutation = useMutation({
    mutationFn: (input: CreateActivityRequest) => createActivity(input),
    onSuccess: refreshActivities,
  });
  const updateMutation = useMutation({
    mutationFn: ({ activityId, input }: { activityId: string; input: UpdateActivityRequest }) =>
      updateActivity(activityId, input),
    onSuccess: refreshActivities,
  });
  const deleteMutation = useMutation({
    mutationFn: (activityId: string) => deleteActivity(activityId),
    onSuccess: refreshActivities,
  });

  const createTrigger = (
    <Button>
      <Plus aria-hidden="true" size={17} />
      Aktivite ekle
    </Button>
  );

  return (
    <div className="activity-page">
      <div className="activity-toolbar">
        <Input
          aria-label="Gün seç"
          className="activity-toolbar__date"
          id="today-date"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
        <ActivityFormDialog
          onSubmit={async (input) => {
            await createMutation.mutateAsync(input as CreateActivityRequest);
          }}
          timeZone={timeZone}
          trigger={createTrigger}
        />
      </div>

      {today.isError ? (
        <Alert title="Bugün yüklenemedi" tone="destructive">
          Gerçek API yanıtı alınamadı.{" "}
          <button onClick={() => void today.refetch()}>Yeniden dene</button>
        </Alert>
      ) : null}

      {today.isPending ? (
        <div
          className="activity-summary-grid"
          aria-busy="true"
          aria-label="Aktivite özeti yükleniyor"
        >
          <Skeleton height="7rem" />
          <Skeleton height="7rem" />
          <Skeleton height="7rem" />
        </div>
      ) : today.data ? (
        <>
          <div className="activity-summary-grid">
            <Card padding="compact" tone="tinted">
              <span>Aktivite</span>
              <strong>{today.data.summary.activityCount}</strong>
            </Card>
            <Card padding="compact" tone="subtle">
              <span>Toplam süre</span>
              <strong>{formatDuration(today.data.summary.totalDurationSeconds)}</strong>
            </Card>
            <Card padding="compact">
              <span>Mesafe</span>
              <strong>{formatDistance(today.data.summary.totalDistanceMeters)}</strong>
            </Card>
          </div>
          <TodayPlanSection date={today.data.date} items={today.data.planItems} />
          <Section
            action={
              <Button onClick={() => void today.refetch()} size="sm" variant="secondary">
                <RefreshCw aria-hidden="true" size={16} />
                Yenile
              </Button>
            }
            title="Bugünün aktiviteleri"
          >
            <ActivityList
              activities={today.data.activities}
              emptyAction={
                <ActivityFormDialog
                  onSubmit={async (input) => {
                    await createMutation.mutateAsync(input as CreateActivityRequest);
                  }}
                  timeZone={timeZone}
                  trigger={createTrigger}
                />
              }
              emptyDescription="Bu gün için gerçek veritabanında kayıt bulunmuyor."
              onDelete={(activityId) => deleteMutation.mutateAsync(activityId)}
              onUpdate={async (activityId, input) => {
                await updateMutation.mutateAsync({ activityId, input });
              }}
              timeZone={timeZone}
            />
          </Section>
        </>
      ) : null}
    </div>
  );
}

export function RecordsPage() {
  const session = useSession();
  const timeZone = session.me?.preferences.timezone ?? "UTC";
  const [range] = useState(() => ({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    to: new Date().toISOString(),
  }));
  const refreshActivities = useActivityRefresh();
  const records = useQuery({
    queryFn: () => listActivities(range.from, range.to),
    queryKey: activityQueryKeys.list(range.from, range.to),
  });
  const updateMutation = useMutation({
    mutationFn: ({ activityId, input }: { activityId: string; input: UpdateActivityRequest }) =>
      updateActivity(activityId, input),
    onSuccess: refreshActivities,
  });
  const deleteMutation = useMutation({
    mutationFn: (activityId: string) => deleteActivity(activityId),
    onSuccess: refreshActivities,
  });

  return (
    <div className="activity-page">
      {records.isError ? (
        <Alert title="Kayıtlar yüklenemedi" tone="destructive">
          Gerçek API yanıtı alınamadı.
        </Alert>
      ) : null}
      <Section
        action={
          <Button onClick={() => void records.refetch()} size="sm" variant="secondary">
            <RefreshCw aria-hidden="true" size={16} />
            Yenile
          </Button>
        }
        description="Son 30 gün, doğrudan activity list endpoint'inden okunur."
        title="Aktivite geçmişi"
      >
        {records.isPending ? (
          <div className="activity-list" aria-busy="true" aria-label="Aktiviteler yükleniyor">
            <Skeleton height="7rem" />
            <Skeleton height="7rem" />
          </div>
        ) : (
          <ActivityList
            activities={records.data ?? []}
            emptyDescription="Son 30 günde gerçek veritabanında aktivite yok."
            onDelete={(activityId) => deleteMutation.mutateAsync(activityId)}
            onUpdate={async (activityId, input) => {
              await updateMutation.mutateAsync({ activityId, input });
            }}
            timeZone={timeZone}
          />
        )}
      </Section>
    </div>
  );
}
