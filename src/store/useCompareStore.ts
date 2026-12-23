// src/store/useCompareStore.ts
'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CompareType = 'properties' | 'projects';

export interface CompareItemPreview {
  slug: string;
  title: string;
  thumbnail: string;
  subtitle?: string;
}

export const MAX_COMPARE_ITEMS = 4;
export const COMPARE_STORAGE_KEY = 'mar-compare-v1';
export const COMPARE_ACTIVE_EVENT = 'mar-compare-active';

interface CompareState {
  propertySlugs: string[];
  projectSlugs: string[];
  previews: Record<string, CompareItemPreview>;
  activeType: CompareType;
  notice: string | null;

  toggleItem: (type: CompareType, item: CompareItemPreview) => void;
  addItem: (type: CompareType, item: CompareItemPreview) => void;
  removeItem: (type: CompareType, slug: string) => void;
  setSlugs: (type: CompareType, slugs: string[], previews?: CompareItemPreview[]) => void;
  clearType: (type: CompareType) => void;
  setActiveType: (type: CompareType) => void;
  clearNotice: () => void;
}

let noticeTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleClearNotice(clearFn: () => void) {
  if (noticeTimer) clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    clearFn();
  }, 2600);
}

function emitCompareActivity() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(COMPARE_ACTIVE_EVENT));
  }
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      propertySlugs: [],
      projectSlugs: [],
      previews: {},
      activeType: 'properties',
      notice: null,

      toggleItem: (type, item) => {
        const key = type === 'properties' ? 'propertySlugs' : 'projectSlugs';
        const current = get()[key];
        const exists = current.includes(item.slug);

        if (exists) {
          set({
            [key]: current.filter((s) => s !== item.slug),
            notice: 'تمت الإزالة من المقارنة',
          } as Partial<CompareState>);
          scheduleClearNotice(() => get().clearNotice());
          return;
        }

        if (current.length >= MAX_COMPARE_ITEMS) {
          set({
            activeType: type,
            notice: `الحد الأقصى للمقارنة هو ${MAX_COMPARE_ITEMS} عناصر`,
          });
          scheduleClearNotice(() => get().clearNotice());
          return;
        }

        set((state) => ({
          [key]: [...state[key], item.slug],
          previews: {
            ...state.previews,
            [`${type}:${item.slug}`]: item,
          },
          activeType: type,
          notice: `تمت الإضافة للمقارنة (${current.length + 1}/${MAX_COMPARE_ITEMS})`,
        }));
        emitCompareActivity();
        scheduleClearNotice(() => get().clearNotice());
      },

      addItem: (type, item) => {
        const key = type === 'properties' ? 'propertySlugs' : 'projectSlugs';
        const current = get()[key];
        if (current.includes(item.slug)) return;
        if (current.length >= MAX_COMPARE_ITEMS) {
          set({ notice: `الحد الأقصى للمقارنة هو ${MAX_COMPARE_ITEMS} عناصر` });
          scheduleClearNotice(() => get().clearNotice());
          return;
        }
        set((state) => ({
          [key]: [...state[key], item.slug],
          previews: {
            ...state.previews,
            [`${type}:${item.slug}`]: item,
          },
          activeType: type,
        }));
        emitCompareActivity();
      },

      removeItem: (type, slug) => {
        const key = type === 'properties' ? 'propertySlugs' : 'projectSlugs';
        set((state) => ({
          [key]: state[key].filter((s) => s !== slug),
        }));
      },

      setSlugs: (type, slugs, previewsList) => {
        const key = type === 'properties' ? 'propertySlugs' : 'projectSlugs';
        const uniqueSlugs = Array.from(new Set(slugs)).slice(0, MAX_COMPARE_ITEMS);
        set((state) => {
          const nextPreviews = { ...state.previews };
          if (previewsList) {
            for (const p of previewsList) {
              nextPreviews[`${type}:${p.slug}`] = p;
            }
          }
          return {
            [key]: uniqueSlugs,
            previews: nextPreviews,
            activeType: type,
          };
        });
      },

      clearType: (type) => {
        const key = type === 'properties' ? 'propertySlugs' : 'projectSlugs';
        set({ [key]: [] } as Partial<CompareState>);
      },

      setActiveType: (type) => set({ activeType: type }),

      clearNotice: () => set({ notice: null }),
    }),
    {
      name: COMPARE_STORAGE_KEY,
      partialize: (state) => ({
        propertySlugs: state.propertySlugs,
        projectSlugs: state.projectSlugs,
        previews: state.previews,
        activeType: state.activeType,
      }),
    },
  ),
);
