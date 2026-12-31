import type { CreateNutritionMealRequest, FoodCatalogItem, NutritionMeal } from "@ohhike/contracts";
import {
  Alert,
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  Field,
  IconButton,
  Input,
  Section,
  Skeleton,
} from "@ohhike/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, CalendarDays, Pencil, Plus, Search, Trash2, Utensils } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { useSession } from "@/features/auth/session-context";
import {
  createNutritionMeal,
  deleteNutritionMeal,
  listNutritionMeals,
  nutritionQueryKeys,
  searchFoods,
} from "@/features/nutrition/nutrition-service";
import { ApiClientError } from "@/shared/api/client";
import { addLocalDays, getLocalDate } from "@/shared/datetime/timezone";

import "./nutrition-page.css";

interface SelectedFood {
  food: FoodCatalogItem;
  grams: number;
}

interface MealDraft {
  localDate: string;
  name: string;
  selectedFoods: SelectedFood[];
}

function formatCalories(value: number) {
  return `${new Intl.NumberFormat("tr-TR").format(value)} kcal`;
}

function formatDate(value: string, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    year: "numeric",
    ...options,
  }).format(new Date(`${value}T00:00:00Z`));
}

function calculateFoodCalories(food: FoodCatalogItem, grams: number) {
  return Math.round((food.kcalPer100g * grams) / 100);
}

function MealSetupDialog({
  defaultDate,
  onContinue,
}: {
  defaultDate: string;
  onContinue: (draft: MealDraft) => void;
}) {
  const [open, setOpen] = useState(false);
  const [localDate, setLocalDate] = useState(defaultDate);
  const [name, setName] = useState("");
  const [error, setError] = useState<string>();

  function continueToFoods() {
    const normalizedName = name.trim();
    if (!normalizedName) {
      setError("Öğüne bir ad verin.");
      return;
    }
    onContinue({ localDate, name: normalizedName, selectedFoods: [] });
    setName("");
    setLocalDate(defaultDate);
    setError(undefined);
    setOpen(false);
  }

  return (
    <Dialog
      description="Tarihi ve öğün adını belirle; sonraki adımda yiyecekleri seç."
      footer={
        <>
          <Button onClick={() => setOpen(false)} variant="secondary">
            İptal
          </Button>
          <Button onClick={continueToFoods}>
            Devam et
            <ArrowRight aria-hidden="true" size={17} />
          </Button>
        </>
      }
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) {
          setLocalDate(defaultDate);
          setError(undefined);
        } else {
          setName("");
        }
      }}
      open={open}
      title="Yeni öğün"
      trigger={
        <Button>
          <Plus aria-hidden="true" size={17} />
          Öğün ekle
        </Button>
      }
    >
      <div className="nutrition-dialog-form">
        <Field htmlFor="meal-date" label="Tarih">
          <Input
            id="meal-date"
            onChange={(event) => setLocalDate(event.target.value)}
            type="date"
            value={localDate}
          />
        </Field>
        <Field error={error} htmlFor="meal-name" label="Öğün adı">
          <Input
            id="meal-name"
            maxLength={80}
            onChange={(event) => {
              setName(event.target.value);
              setError(undefined);
            }}
            placeholder="Örn. Kahvaltı, antrenman sonrası"
            value={name}
          />
        </Field>
      </div>
    </Dialog>
  );
}

function FoodQuantityDialog({
  food,
  initialGrams,
  onClose,
  onRemove,
  onSave,
}: {
  food: FoodCatalogItem;
  initialGrams?: number;
  onClose: () => void;
  onRemove?: () => void;
  onSave: (grams: number) => void;
}) {
  const [grams, setGrams] = useState(initialGrams ?? (food.weightPerUnit || 100));
  const validGrams = Number.isInteger(grams) && grams >= 1 && grams <= 5_000;

  return (
    <Dialog
      description={`${food.name} için tüketilen miktarı gir.`}
      footer={
        <>
          {initialGrams && onRemove ? (
            <Button
              onClick={() => {
                onRemove();
                onClose();
              }}
              variant="destructive-soft"
            >
              Öğünden çıkar
            </Button>
          ) : null}
          <Button onClick={onClose} variant="secondary">
            Vazgeç
          </Button>
          <Button
            disabled={!validGrams}
            onClick={() => {
              onSave(grams);
              onClose();
            }}
          >
            {initialGrams ? "Güncelle" : "Öğüne ekle"}
          </Button>
        </>
      }
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      open
      title={`${food.emoji} ${food.name}`}
    >
      <div className="nutrition-quantity">
        <Field
          error={validGrams ? undefined : "1 ile 5.000 gram arasında tam sayı girin."}
          hint={`100 gramı ${food.kcalPer100g} kcal`}
          htmlFor="food-grams"
          label="Gramaj"
        >
          <Input
            id="food-grams"
            max={5000}
            min={1}
            onChange={(event) => setGrams(event.target.valueAsNumber)}
            type="number"
            value={Number.isNaN(grams) ? "" : grams}
          />
        </Field>
        <Card className="nutrition-quantity__result" padding="compact" tone="tinted">
          <span>Bu porsiyon</span>
          <strong>{validGrams ? formatCalories(calculateFoodCalories(food, grams)) : "—"}</strong>
        </Card>
      </div>
    </Dialog>
  );
}

function MealSummaryDialog({
  draft,
  isSaving,
  onClose,
  onSave,
  open,
  saveError,
}: {
  draft: MealDraft;
  isSaving: boolean;
  onClose: () => void;
  onSave: () => void;
  open: boolean;
  saveError?: string;
}) {
  const totalGrams = draft.selectedFoods.reduce((total, item) => total + item.grams, 0);
  const totalCalories = draft.selectedFoods.reduce(
    (total, item) => total + calculateFoodCalories(item.food, item.grams),
    0,
  );

  return (
    <Dialog
      description="Kaydetmeden önce seçimlerini ve toplamı kontrol et."
      footer={
        <>
          <Button disabled={isSaving} onClick={onClose} variant="secondary">
            Geri dön
          </Button>
          <Button isLoading={isSaving} onClick={onSave}>
            Öğünü kaydet
          </Button>
        </>
      }
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSaving) onClose();
      }}
      open={open}
      title="Öğün özeti"
    >
      <div className="nutrition-summary-dialog">
        <div className="nutrition-summary-dialog__heading">
          <div>
            <strong>{draft.name}</strong>
            <span>{formatDate(draft.localDate)}</span>
          </div>
          <Badge tone="primary">{draft.selectedFoods.length} yiyecek</Badge>
        </div>
        <div className="nutrition-summary-dialog__items">
          {draft.selectedFoods.map(({ food, grams }) => (
            <div className="nutrition-summary-dialog__item" key={food.id}>
              <span className="nutrition-summary-dialog__emoji">{food.emoji}</span>
              <div>
                <strong>{food.name}</strong>
                <span>{grams} g</span>
              </div>
              <b>{formatCalories(calculateFoodCalories(food, grams))}</b>
            </div>
          ))}
        </div>
        <div className="nutrition-summary-dialog__total">
          <span>Toplam · {new Intl.NumberFormat("tr-TR").format(totalGrams)} g</span>
          <strong>{formatCalories(totalCalories)}</strong>
        </div>
        {saveError ? (
          <Alert title="Öğün kaydedilemedi" tone="destructive">
            {saveError}
          </Alert>
        ) : null}
      </div>
    </Dialog>
  );
}

function FoodSelection({
  draft,
  onCancel,
  onChange,
  onSaved,
}: {
  draft: MealDraft;
  onCancel: () => void;
  onChange: (draft: MealDraft) => void;
  onSaved: () => void;
}) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeFood, setActiveFood] = useState<FoodCatalogItem>();
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const foods = useQuery({
    queryFn: () => searchFoods(debouncedSearch),
    queryKey: nutritionQueryKeys.catalog(debouncedSearch),
  });
  const createMeal = useMutation({
    mutationFn: (input: CreateNutritionMealRequest) => createNutritionMeal(input),
  });
  const selectedById = new Map(draft.selectedFoods.map((item) => [item.food.id, item]));

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => window.clearTimeout(timeout);
  }, [search]);

  function setFood(food: FoodCatalogItem, grams: number) {
    const next = draft.selectedFoods.filter((item) => item.food.id !== food.id);
    next.push({ food, grams });
    onChange({ ...draft, selectedFoods: next });
  }

  async function save() {
    setSaveError(undefined);
    try {
      await createMeal.mutateAsync({
        items: draft.selectedFoods.map(({ food, grams }) => ({ foodId: food.id, grams })),
        localDate: draft.localDate,
        name: draft.name,
      });
      setSummaryOpen(false);
      onSaved();
    } catch (error) {
      setSaveError(
        error instanceof ApiClientError ? error.message : "Öğün kaydedilemedi. Yeniden deneyin.",
      );
    }
  }

  return (
    <div className="nutrition-selection">
      <Card className="nutrition-selection__header" padding="compact" tone="tinted">
        <div>
          <span>Hazırlanan öğün</span>
          <strong>{draft.name}</strong>
          <small>{formatDate(draft.localDate)}</small>
        </div>
        <div className="nutrition-selection__actions">
          <Button onClick={onCancel} variant="secondary">
            İptal et
          </Button>
          <Button disabled={draft.selectedFoods.length === 0} onClick={() => setSummaryOpen(true)}>
            Devam et
            <ArrowRight aria-hidden="true" size={17} />
          </Button>
        </div>
      </Card>

      {draft.selectedFoods.length > 0 ? (
        <div className="nutrition-selected-strip" aria-label="Seçilen yiyecekler">
          {draft.selectedFoods.map(({ food, grams }) => (
            <button key={food.id} onClick={() => setActiveFood(food)} type="button">
              <span>{food.emoji}</span>
              {food.name} · {grams} g
              <Pencil aria-hidden="true" size={13} />
            </button>
          ))}
        </div>
      ) : null}

      <Section
        description="Yiyeceği ara veya katalogdan seç; gramajına göre kaloriyi Ohhike hesaplasın."
        title="Yiyeceklerini seç"
      >
        <div className="nutrition-search">
          <Search aria-hidden="true" size={18} />
          <Input
            aria-label="Yiyecek ara"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Pirinç, tavuk, elma…"
            type="search"
            value={search}
          />
        </div>

        {foods.isError ? (
          <Alert title="Yiyecek kataloğu yüklenemedi" tone="destructive">
            <button onClick={() => void foods.refetch()}>Yeniden dene</button>
          </Alert>
        ) : null}

        {foods.isPending ? (
          <div className="nutrition-food-grid" aria-busy="true">
            {Array.from({ length: 8 }, (_value, index) => (
              <Skeleton height="11rem" key={index} />
            ))}
          </div>
        ) : foods.data?.items.length ? (
          <div className="nutrition-food-grid">
            {foods.data.items.map((food) => {
              const selected = selectedById.get(food.id);
              return (
                <Card
                  className="nutrition-food-card"
                  data-selected={selected ? "true" : undefined}
                  key={food.id}
                  padding="compact"
                >
                  <span className="nutrition-food-card__emoji" aria-hidden="true">
                    {food.emoji}
                  </span>
                  <div className="nutrition-food-card__copy">
                    <strong>{food.name}</strong>
                    <span>{food.kcalPer100g} kcal / 100 g</span>
                  </div>
                  {selected ? (
                    <div className="nutrition-food-card__selected">
                      <span>
                        {selected.grams} g ·{" "}
                        {formatCalories(calculateFoodCalories(food, selected.grams))}
                      </span>
                      <IconButton
                        label={`${food.name} gramajını düzenle`}
                        onClick={() => setActiveFood(food)}
                        size="sm"
                        variant="soft"
                      >
                        <Pencil aria-hidden="true" size={15} />
                      </IconButton>
                    </div>
                  ) : (
                    <IconButton
                      className="nutrition-food-card__add"
                      label={`${food.name} ekle`}
                      onClick={() => setActiveFood(food)}
                      size="sm"
                      variant="soft"
                    >
                      <Plus aria-hidden="true" size={17} />
                    </IconButton>
                  )}
                </Card>
              );
            })}
          </div>
        ) : foods.data ? (
          <EmptyState
            description="Arama ifadenle eşleşen bir yiyecek bulunamadı. Daha kısa bir ad dene."
            eyebrow="Katalog"
            title="Sonuç bulunamadı"
          />
        ) : null}
        {foods.data?.hasMore ? (
          <p className="nutrition-catalog-hint">Daha fazla sonuç için aramanı biraz daralt.</p>
        ) : null}
      </Section>

      {activeFood ? (
        <FoodQuantityDialog
          food={activeFood}
          {...(selectedById.get(activeFood.id)?.grams
            ? { initialGrams: selectedById.get(activeFood.id)!.grams }
            : {})}
          onClose={() => setActiveFood(undefined)}
          onRemove={() =>
            onChange({
              ...draft,
              selectedFoods: draft.selectedFoods.filter((item) => item.food.id !== activeFood.id),
            })
          }
          onSave={(grams) => setFood(activeFood, grams)}
        />
      ) : null}
      <MealSummaryDialog
        draft={draft}
        isSaving={createMeal.isPending}
        onClose={() => setSummaryOpen(false)}
        onSave={() => void save()}
        open={summaryOpen}
        {...(saveError ? { saveError } : {})}
      />
    </div>
  );
}

function DeleteMealButton({ meal, onDeleted }: { meal: NutritionMeal; onDeleted: () => void }) {
  const [open, setOpen] = useState(false);
  const mutation = useMutation({ mutationFn: () => deleteNutritionMeal(meal.id) });

  return (
    <>
      <IconButton
        label={`${meal.name} öğününü sil`}
        onClick={() => setOpen(true)}
        size="sm"
        variant="ghost"
      >
        <Trash2 aria-hidden="true" size={16} />
      </IconButton>
      <Dialog
        description="Bu öğün ve içindeki tüm yiyecekler kalıcı olarak silinir."
        footer={
          <>
            <Button onClick={() => setOpen(false)} variant="secondary">
              Vazgeç
            </Button>
            <Button
              isLoading={mutation.isPending}
              onClick={async () => {
                try {
                  await mutation.mutateAsync();
                  setOpen(false);
                  onDeleted();
                } catch {
                  // Mutation state renders the actionable error without losing the dialog context.
                }
              }}
              variant="destructive"
            >
              Öğünü sil
            </Button>
          </>
        }
        onOpenChange={setOpen}
        open={open}
        title="Öğün silinsin mi?"
      >
        {mutation.isError ? (
          <Alert title="Öğün silinemedi" tone="destructive">
            Yeniden deneyin.
          </Alert>
        ) : null}
      </Dialog>
    </>
  );
}

function MealHistory({ meals, onDeleted }: { meals: NutritionMeal[]; onDeleted: () => void }) {
  const grouped = meals.reduce<Map<string, NutritionMeal[]>>((groups, meal) => {
    const existing = groups.get(meal.localDate) ?? [];
    existing.push(meal);
    groups.set(meal.localDate, existing);
    return groups;
  }, new Map());

  return (
    <div className="nutrition-history">
      {[...grouped.entries()].map(([date, dateMeals]) => (
        <section className="nutrition-day-group" key={date}>
          <div className="nutrition-day-group__heading">
            <CalendarDays aria-hidden="true" size={17} />
            <h2>{formatDate(date, { weekday: "long" })}</h2>
            <Badge>{dateMeals.length} öğün</Badge>
          </div>
          <div className="nutrition-meal-list">
            {dateMeals.map((meal) => (
              <Card className="nutrition-meal-card" key={meal.id} padding="none">
                <div className="nutrition-meal-card__header">
                  <div>
                    <h3>{meal.name}</h3>
                    <span>
                      {meal.itemCount} yiyecek · {meal.totalGrams} g
                    </span>
                  </div>
                  <div className="nutrition-meal-card__total">
                    <strong>{formatCalories(meal.totalCalories)}</strong>
                    <DeleteMealButton meal={meal} onDeleted={onDeleted} />
                  </div>
                </div>
                <div className="nutrition-meal-card__items">
                  {meal.items.map((item) => (
                    <div className="nutrition-meal-item" key={item.id}>
                      <span aria-hidden="true">{item.emoji}</span>
                      <div>
                        <strong>{item.foodName}</strong>
                        <small>{item.grams} g</small>
                      </div>
                      <b>{formatCalories(item.calories)}</b>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function NutritionPage() {
  const session = useSession();
  const timezone = session.me?.preferences.timezone ?? "UTC";
  const today = getLocalDate(timezone);
  const [draft, setDraft] = useState<MealDraft>();
  const [range, setRange] = useState(() => ({ from: addLocalDays(today, -6), to: today }));
  const queryClient = useQueryClient();
  const meals = useQuery({
    queryFn: () => listNutritionMeals(range.from, range.to),
    queryKey: nutritionQueryKeys.meals(range.from, range.to),
  });
  const totals = useMemo(
    () => ({
      calories: meals.data?.reduce((total, meal) => total + meal.totalCalories, 0) ?? 0,
      foods: meals.data?.reduce((total, meal) => total + meal.itemCount, 0) ?? 0,
      meals: meals.data?.length ?? 0,
    }),
    [meals.data],
  );
  const refreshMeals = () => queryClient.invalidateQueries({ queryKey: nutritionQueryKeys.all });

  if (draft) {
    return (
      <FoodSelection
        draft={draft}
        onCancel={() => setDraft(undefined)}
        onChange={setDraft}
        onSaved={() => {
          setDraft(undefined);
          void refreshMeals();
        }}
      />
    );
  }

  return (
    <div className="nutrition-page">
      <div className="nutrition-page__toolbar">
        <div>
          <p>Gerçek besin kataloğundan yiyecek seç, gramajına göre öğünlerini takip et.</p>
        </div>
        <MealSetupDialog defaultDate={today} onContinue={setDraft} />
      </div>

      <Card className="nutrition-filter" padding="compact">
        <div className="nutrition-filter__presets" aria-label="Tarih aralığı kısayolları">
          <Button onClick={() => setRange({ from: today, to: today })} size="sm" variant="ghost">
            Bugün
          </Button>
          <Button
            onClick={() => setRange({ from: addLocalDays(today, -6), to: today })}
            size="sm"
            variant="ghost"
          >
            Son 7 gün
          </Button>
          <Button
            onClick={() => setRange({ from: `${today.slice(0, 7)}-01`, to: today })}
            size="sm"
            variant="ghost"
          >
            Bu ay
          </Button>
        </div>
        <div className="nutrition-filter__dates">
          <Input
            aria-label="Başlangıç tarihi"
            max={range.to}
            onChange={(event) => setRange((current) => ({ ...current, from: event.target.value }))}
            type="date"
            value={range.from}
          />
          <span aria-hidden="true">—</span>
          <Input
            aria-label="Bitiş tarihi"
            min={range.from}
            onChange={(event) => setRange((current) => ({ ...current, to: event.target.value }))}
            type="date"
            value={range.to}
          />
        </div>
      </Card>

      {meals.isError ? (
        <Alert title="Öğünler yüklenemedi" tone="destructive">
          Gerçek API yanıtı alınamadı.{" "}
          <button onClick={() => void meals.refetch()}>Yeniden dene</button>
        </Alert>
      ) : null}

      {meals.isPending ? (
        <div className="nutrition-stats" aria-busy="true">
          <Skeleton height="7rem" />
          <Skeleton height="7rem" />
          <Skeleton height="7rem" />
        </div>
      ) : meals.data ? (
        <>
          <div className="nutrition-stats">
            <Card padding="compact" tone="tinted">
              <span>Öğün</span>
              <strong>{totals.meals}</strong>
            </Card>
            <Card padding="compact" tone="subtle">
              <span>Toplam kalori</span>
              <strong>{formatCalories(totals.calories)}</strong>
            </Card>
            <Card padding="compact">
              <span>Yiyecek</span>
              <strong>{totals.foods}</strong>
            </Card>
          </div>
          {meals.data.length ? (
            <MealHistory meals={meals.data} onDeleted={() => void refreshMeals()} />
          ) : (
            <Card padding="none">
              <EmptyState
                action={<MealSetupDialog defaultDate={today} onContinue={setDraft} />}
                description="Seçtiğin tarih aralığında kayıtlı öğün yok. Katalogdan ilk öğününü oluştur."
                eyebrow="Beslenme kayıtları"
                illustration={<Utensils aria-hidden="true" size={42} strokeWidth={1.5} />}
                title="Henüz öğün yok"
              />
            </Card>
          )}
        </>
      ) : null}
    </div>
  );
}
