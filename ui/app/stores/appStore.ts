import { create } from "zustand";
import type { EventLens, PlaceCategory } from "@public-resource-map/shared";
import { CITIES, DEFAULT_CITY, cityById, type City } from "~/lib/cities";
import { LocalStorage } from "~/lib/LocalStorage";
import type { AreaRing } from "~/lib/area";
import type { MapView } from "~/lib/mapUrl";

const CITY_KEY = "civicmap-city";

export type DrawMode = "freehand" | "polygon";

export type Notice = "areaCleared";

interface AppState {
  city: City;
  categories: PlaceCategory[];
  lens: EventLens;
  search: string;
  selectedId: string | null;
  sheetSnap: "peek" | "full" | null;
  area: AreaRing | null;
  drawMode: DrawMode | null;
  notice: Notice | null;

  setCity: (city: City) => void;
  adoptCity: (city: City) => void;
  hydrateCity: () => void;
  readUrl: (view: MapView) => void;
  toggleCategory: (category: PlaceCategory) => void;
  clearCategories: () => void;
  setLens: (lens: EventLens) => void;
  setSearch: (search: string) => void;
  select: (id: string | null) => void;
  setSheetSnap: (snap: "peek" | "full" | null) => void;
  setArea: (area: AreaRing) => void;
  clearArea: () => void;
  setDrawMode: (mode: DrawMode | null) => void;
  dismissNotice: () => void;
  hasFilters: () => boolean;
  clearFilters: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  city: DEFAULT_CITY,
  categories: [],
  lens: "all",
  search: "",
  selectedId: null,
  sheetSnap: null,
  area: null,
  drawMode: null,
  notice: null,

  setCity: (city) => {
    LocalStorage.set(CITY_KEY, city.id);
    set({ city, selectedId: null, search: "", ...leaveArea(get(), city) });
  },

  adoptCity: (city) => {
    LocalStorage.set(CITY_KEY, city.id);
    set({ city, ...leaveArea(get(), city) });
  },

  hydrateCity: () => {
    const stored = LocalStorage.get<string>(CITY_KEY);
    if (stored && CITIES.some((c) => c.id === stored)) {
      set({ city: cityById(stored) });
    }
  },

  readUrl: (view) => {
    const next: Partial<AppState> = {};
    if (view.city && CITIES.some((c) => c.id === view.city)) {
      const city = cityById(view.city);
      LocalStorage.set(CITY_KEY, city.id);
      Object.assign(next, { city, ...leaveArea(get(), city) });
    }
    if (view.q !== undefined) next.search = view.q;
    if (view.f !== undefined) next.categories = view.f;
    if (view.when !== undefined) next.lens = view.when;
    set(next);
  },

  toggleCategory: (category) =>
    set((state) => ({
      categories: state.categories.includes(category)
        ? state.categories.filter((c) => c !== category)
        : [...state.categories, category],
    })),

  clearCategories: () => set({ categories: [] }),
  setLens: (lens) => set({ lens }),
  setSearch: (search) => set({ search }),
  select: (selectedId) => set({ selectedId }),
  setSheetSnap: (sheetSnap) => set({ sheetSnap }),
  setArea: (area) => set({ area, drawMode: null }),
  clearArea: () => set({ area: null, drawMode: null }),
  setDrawMode: (drawMode) => set({ drawMode }),
  dismissNotice: () => set({ notice: null }),

  hasFilters: () => {
    const s = get();
    return s.categories.length > 0 || s.lens !== "all" || s.search.trim() !== "" || s.area !== null;
  },

  clearFilters: () => set({ categories: [], lens: "all", search: "", area: null }),
}));

function leaveArea(state: AppState, city: City): Partial<AppState> {
  if (state.city.id === city.id) return {};
  return {
    area: null,
    drawMode: null,
    notice: state.area ? "areaCleared" : state.notice,
  };
}
