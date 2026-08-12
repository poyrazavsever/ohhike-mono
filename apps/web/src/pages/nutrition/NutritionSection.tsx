import type {
  CreateNutritionEntryRequest,
  NutritionEntry,
  NutritionSummary,
  UpdateNutritionEntryRequest,
} from "@ohhike/contracts";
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
  Textarea,
} from "@ohhike/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";

import { activityQueryKeys } from "@/features/activity/activity-service";
import { formatCalories, nutritionMealTypeLabels } from "@/features/nutrition/nutrition-format";
import {
  formValuesToNutritionRequest,
  getDefaultNutritionFormValues,
  nutritionEntryToFormValues,
  nutritionFormSchema,
  type NutritionFormInputValues,
  type NutritionFormValues,
} from "@/features/nutrition/nutrition-form-schema";
import {
  createNutritionEntry,
  deleteNutritionEntry,
  nutritionQueryKeys,
  updateNutritionEntry,
} from "@/features/nutrition/nutrition-service";
import { ApiClientError } from "@/shared/api/client";

import "./nutrition-section.css";

const fieldErrorMap: Record<string, keyof NutritionFormValues> = {
  calories: "calories",
  localDate: "localDate",
  mealType: "mealType",
  note: "note",
};

type NutritionFormReturn = UseFormReturn<NutritionFormInputValues, unknown, NutritionFormValues>;

function applyApiFormError(error: unknown, form: NutritionFormReturn) {
  if (error instanceof ApiClientError) {
    for (const [apiField, message] of Object.entries(error.fieldErrors ?? {})) {
      const formField = fieldErrorMap[apiField];
      if (formField) form.setError(formField, { message });
    }
    form.setError("root", { message: error.message });
    return;
  }

  form.setError("root", { message: "Beslenme kaydı kaydedilemedi. Lütfen yeniden deneyin." });
}

function NutritionFormDialog({
  defaultDate,
  entry,
  onSubmit,
  trigger,
}: {
  defaultDate: string;
  entry?: NutritionEntry;
  onSubmit: (input: CreateNutritionEntryRequest | UpdateNutritionEntryRequest) => Promise<void>;
  trigger: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const form = useForm<NutritionFormInputValues, unknown, NutritionFormValues>({
    defaultValues: entry
      ? nutritionEntryToFormValues(entry)
      : getDefaultNutritionFormValues(defaultDate),
    resolver: zodResolver(nutritionFormSchema),
  });

  useEffect(() => {
    if (!open) return;
    form.reset(
      entry ? nutritionEntryToFormValues(entry) : getDefaultNutritionFormValues(defaultDate),
    );
  }, [defaultDate, entry, form, open]);

  const submit = form.handleSubmit(async (values) => {
    form.clearErrors("root");
    try {
      await onSubmit(formValuesToNutritionRequest(values));
      setOpen(false);
    } catch (error) {
      applyApiFormError(error, form);
    }
  });

  return (
    <Dialog
      description="Not veya kalori bilgisinden biri yeterlidir. Kalori alanı isteğe bağlıdır."
      onOpenChange={setOpen}
      open={open}
      title={entry ? "Beslenme kaydını düzenle" : "Beslenme kaydı ekle"}
      trigger={trigger}
    >
      <form className="nutrition-form" noValidate onSubmit={(event) => void submit(event)}>
        {form.formState.errors.root?.message ? (
          <Alert title="Kayıt tamamlanamadı" tone="destructive">
            {form.formState.errors.root.message}
          </Alert>
        ) : null}
        <div className="nutrition-form__grid">
          <Field
            error={form.formState.errors.localDate?.message}
            htmlFor="nutrition-local-date"
            label="Gün"
          >
            <Input id="nutrition-local-date" type="date" {...form.register("localDate")} />
          </Field>
          <Field
            error={form.formState.errors.mealType?.message}
            htmlFor="nutrition-meal-type"
            label="Öğün"
            optional
          >
            <Select id="nutrition-meal-type" {...form.register("mealType")}>
              <option value="">Seçilmedi</option>
              {Object.entries(nutritionMealTypeLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            error={form.formState.errors.calories?.message}
            htmlFor="nutrition-calories"
            label="Kalori"
            optional
          >
            <Input
              id="nutrition-calories"
              inputMode="numeric"
              min={0}
              placeholder="650"
              step={1}
              type="number"
              {...form.register("calories")}
            />
          </Field>
        </div>
        <Field
          error={form.formState.errors.note?.message}
          htmlFor="nutrition-note"
          label="Not"
          optional
        >
          <Textarea
            id="nutrition-note"
            placeholder="Örn. Mercimek çorbası ve salata"
            {...form.register("note")}
          />
        </Field>
        <div className="nutrition-form__actions">
          <Button
            disabled={form.formState.isSubmitting}
            onClick={() => setOpen(false)}
            variant="secondary"
          >
            Vazgeç
          </Button>
          <Button isLoading={form.formState.isSubmitting} type="submit">
            {entry ? "Kaydet" : "Ekle"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function DeleteNutritionDialog({
  onDelete,
}: {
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
      setError(deleteError instanceof Error ? deleteError.message : "Beslenme kaydı silinemedi.");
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
      title="Beslenme kaydı silinsin mi?"
      trigger={
        <Button size="sm" variant="destructive-soft">
          <Trash2 aria-hidden="true" size={16} />
          Sil
        </Button>
      }
    >
      <p className="nutrition-delete-copy">Bu kayıt kalıcı olarak silinecek.</p>
      {error ? (
        <Alert title="Silme tamamlanamadı" tone="destructive">
          {error}
        </Alert>
      ) : null}
    </Dialog>
  );
}

function NutritionEntryCard({
  entry,
  onDelete,
  onUpdate,
}: {
  entry: NutritionEntry;
  onDelete: (entry: NutritionEntry) => Promise<void>;
  onUpdate: (entry: NutritionEntry, input: UpdateNutritionEntryRequest) => Promise<void>;
}) {
  return (
    <Card className="nutrition-entry" padding="compact">
      <div className="nutrition-entry__main">
        <div>
          <span className="nutrition-entry__meal">
            {entry.mealType ? nutritionMealTypeLabels[entry.mealType] : "Günlük not"}
          </span>
          {entry.note ? <h3>{entry.note}</h3> : <h3>Kalori kaydı</h3>}
        </div>
        <strong data-missing={entry.calories === null}>{formatCalories(entry.calories)}</strong>
      </div>
      <div className="nutrition-entry__actions">
        <NutritionFormDialog
          defaultDate={entry.localDate}
          entry={entry}
          onSubmit={(input) => onUpdate(entry, input)}
          trigger={
            <Button size="sm" variant="secondary">
              <Pencil aria-hidden="true" size={16} />
              Düzenle
            </Button>
          }
        />
        <DeleteNutritionDialog onDelete={() => onDelete(entry)} />
      </div>
    </Card>
  );
}

function NutritionSummaryStrip({ summary }: { summary: NutritionSummary }) {
  const totalLabel =
    summary.knownCaloriesTotal === null
      ? "Kalori toplamı bilinmiyor"
      : `${summary.knownCaloriesTotal.toLocaleString("tr-TR")} kcal bilinen toplam`;

  return (
    <div className="nutrition-summary" aria-label="Beslenme özeti">
      <span>
        <strong>{summary.entryCount}</strong> kayıt
      </span>
      <span>
        <strong>{totalLabel}</strong>
      </span>
      {summary.hasIncompleteCalories ? (
        <span>{summary.entriesWithoutCalories} kayıtta kalori bilgisi yok</span>
      ) : null}
    </div>
  );
}

export function TodayNutritionSection({
  date,
  entries,
  summary,
}: {
  date: string;
  entries: NutritionEntry[];
  summary: NutritionSummary;
}) {
  const queryClient = useQueryClient();
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: nutritionQueryKeys.all });
    void queryClient.invalidateQueries({ queryKey: activityQueryKeys.all });
  };
  const createMutation = useMutation({
    mutationFn: (input: CreateNutritionEntryRequest) => createNutritionEntry(input),
    onSuccess: refresh,
  });
  const updateMutation = useMutation({
    mutationFn: ({ entry, input }: { entry: NutritionEntry; input: UpdateNutritionEntryRequest }) =>
      updateNutritionEntry(entry.id, input),
    onSuccess: refresh,
  });
  const deleteMutation = useMutation({
    mutationFn: (entry: NutritionEntry) => deleteNutritionEntry(entry.id),
    onSuccess: refresh,
  });

  const addTrigger = (
    <Button size="sm" variant="secondary">
      <Plus aria-hidden="true" size={16} />
      Beslenme ekle
    </Button>
  );

  return (
    <Section
      action={
        <NutritionFormDialog
          defaultDate={date}
          onSubmit={async (input) => {
            await createMutation.mutateAsync(input as CreateNutritionEntryRequest);
          }}
          trigger={addTrigger}
        />
      }
      description="Kalori alanı isteğe bağlıdır; eksik değerler sıfır kabul edilmez."
      title="Bugünün beslenmesi"
    >
      <NutritionSummaryStrip summary={summary} />
      {entries.length ? (
        <div className="nutrition-list">
          {entries.map((entry) => (
            <NutritionEntryCard
              entry={entry}
              key={entry.id}
              onDelete={(currentEntry) => deleteMutation.mutateAsync(currentEntry)}
              onUpdate={async (currentEntry, input) => {
                await updateMutation.mutateAsync({ entry: currentEntry, input });
              }}
            />
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            action={
              <NutritionFormDialog
                defaultDate={date}
                onSubmit={async (input) => {
                  await createMutation.mutateAsync(input as CreateNutritionEntryRequest);
                }}
                trigger={addTrigger}
              />
            }
            description="Bu gün için gerçek veritabanında beslenme kaydı bulunmuyor."
            eyebrow="Yargısız takip"
            title="Beslenme kaydı yok"
          />
        </Card>
      )}
    </Section>
  );
}
