import type { Preset, Zone } from './types';

// Starter templates (presets) for commboard. Each preset is a full board
// object that the editor can load as a starting point. Anyone can add a
// preset here — PRs welcome. Please keep translations honest: if you're
// not a native/fluent speaker of a language you add, say so in the PR so
// reviewers know to double-check it.

export const PRESETS: Preset[] = [
  {
    id: 'blank',
    name: 'Blank board',
    description: '4 empty zones, 2 languages. Start from scratch.',
    board: {
      title: { en: 'My Board' },
      paperSize: 'tabloid',
      orientation: 'landscape',
      languages: ['en', 'es'],
      zones: [
        { id: 'z1', label: { en: 'Zone 1', es: 'Zona 1' }, color: '#111111', cards: [] },
        { id: 'z2', label: { en: 'Zone 2', es: 'Zona 2' }, color: '#F59E0B', cards: [] },
        { id: 'z3', label: { en: 'Zone 3', es: 'Zona 3' }, color: '#10B981', cards: [] },
        { id: 'z4', label: { en: 'Zone 4', es: 'Zona 4' }, color: '#2563EB', cards: [] },
      ],
    },
  },

  {
    id: 'caregiving-zh-id',
    name: 'Caregiving (Mandarin / Indonesian)',
    description:
      'Quick anchors, temperature & clothing, food & drink, bathroom & medication — built for a Mandarin-speaking care recipient and an Indonesian-speaking caregiver.',
    board: {
      title: { 'zh-Hant': '溝通板', id: 'Papan Komunikasi' },
      paperSize: 'tabloid',
      orientation: 'landscape',
      languages: ['zh-Hant', 'id'],
      zones: [
        {
          id: 'quick',
          label: { 'zh-Hant': '快速回應', id: 'Respon Cepat' },
          color: '#111111',
          cards: [
            { id: 'q1', icon: 'check', bg: '#DCFCE7', fg: '#14532d', text: { 'zh-Hant': '是', id: 'Ya' } },
            { id: 'q2', icon: 'x', bg: '#FEE2E2', fg: '#7f1d1d', text: { 'zh-Hant': '不', id: 'Tidak' } },
            { id: 'q3', icon: 'question-mark', bg: '#FEF3C7', fg: '#78350f', text: { 'zh-Hant': '不懂', id: 'Tidak Mengerti' } },
            { id: 'q4', icon: 'message', bg: '#DBEAFE', fg: '#1e3a8a', text: { 'zh-Hant': '請翻譯', id: 'Tolong Terjemahkan' } },
            { id: 'q5', icon: 'phone', bg: '#E0E7FF', fg: '#312e81', text: { 'zh-Hant': '打電話給家人', id: 'Telepon Keluarga' } },
            { id: 'q6', icon: 'mood-sad', bg: '#FFE4E6', fg: '#881337', text: { 'zh-Hant': '我很痛', id: 'Saya Sakit' } },
            { id: 'q7', icon: 'alert-triangle', bg: '#FFEDD5', fg: '#7c2d12', text: { 'zh-Hant': '緊急', id: 'Darurat' } },
            { id: 'q8', icon: 'hand-finger', bg: '#FFE4E6', fg: '#881337', text: { 'zh-Hant': '指出痛的地方', id: 'Tunjuk di mana sakit' } },
          ],
        },
        {
          id: 'temp',
          label: { 'zh-Hant': '體溫與衣物', id: 'Suhu & Pakaian' },
          color: '#F59E0B',
          cards: [
            { id: 't1', icon: 'snowflake', bg: '#fff', fg: '#0369a1', text: { 'zh-Hant': '太冷', id: 'Terlalu Dingin' } },
            { id: 't2', icon: 'sun', bg: '#fff', fg: '#ea580c', text: { 'zh-Hant': '太熱', id: 'Terlalu Panas' } },
            { id: 't3', icon: 'bed', bg: '#fff', fg: '#334155', text: { 'zh-Hant': '毯子', id: 'Selimut' } },
            { id: 't4', icon: 'shirt', bg: '#fff', fg: '#334155', text: { 'zh-Hant': '換衣服', id: 'Ganti Baju' } },
            { id: 't5', icon: 'armchair', bg: '#fff', fg: '#334155', text: { 'zh-Hant': '調整姿勢', id: 'Atur Posisi' } },
            { id: 't6', icon: 'shirt', bg: '#fff', fg: '#334155', text: { 'zh-Hant': '加件衣服', id: 'Tambah Baju' } },
            { id: 't7', blank: true },
            { id: 't8', blank: true },
          ],
        },
        {
          id: 'food',
          label: { 'zh-Hant': '飲食', id: 'Makan & Minum' },
          color: '#10B981',
          cards: [
            { id: 'f1', icon: 'tools-kitchen-2', bg: '#fff', fg: '#047857', text: { 'zh-Hant': '吃飯', id: 'Makan' } },
            { id: 'f2', icon: 'soup', bg: '#fff', fg: '#047857', text: { 'zh-Hant': '湯', id: 'Sup' } },
            { id: 'f3', icon: 'glass', bg: '#fff', fg: '#0284c7', text: { 'zh-Hant': '水', id: 'Air' } },
            { id: 'f4', icon: 'coffee', bg: '#fff', fg: '#0d9488', text: { 'zh-Hant': '溫水', id: 'Air Hangat' } },
            { id: 'f5', icon: 'coffee', bg: '#fff', fg: '#dc2626', text: { 'zh-Hant': '熱水', id: 'Air Panas' } },
            { id: 'f6', icon: 'thermometer', bg: '#fff', fg: '#7c2d12', text: { 'zh-Hant': '太燙 / 太冷', id: 'Terlalu Panas / Dingin' } },
            { id: 'f7', icon: 'glass-full', bg: '#fff', fg: '#7c2d6b', text: { 'zh-Hant': '烏梅汁', id: 'Jus Plum' } },
            { id: 'f8', blank: true },
          ],
        },
        {
          id: 'bath',
          label: { 'zh-Hant': '如廁與沐浴', id: 'Toilet & Mandi' },
          color: '#1e3a8a',
          cards: [
            { id: 'b1', icon: 'toilet', bg: '#fff', fg: '#1d4ed8', text: { 'zh-Hant': '小便', id: 'Pipis' } },
            { id: 'b2', icon: 'toilet', bg: '#fff', fg: '#1d4ed8', text: { 'zh-Hant': '大便', id: 'BAB' } },
            { id: 'b3', icon: 'shower', bg: '#fff', fg: '#1d4ed8', text: { 'zh-Hant': '洗澡', id: 'Mandi' } },
            { id: 'b4', blank: true },
            { id: 'b5', icon: 'pill', bg: '#fff', fg: '#6d28d9', text: { 'zh-Hant': '吃藥', id: 'Minum Obat' } },
            { id: 'b6', blank: true },
            { id: 'b7', blank: true },
            { id: 'b8', blank: true },
          ],
        },
      ],
    },
  },

  {
    id: 'nonverbal-basics',
    name: 'Nonverbal / AAC basics',
    description:
      'A general-purpose starter for nonverbal communication: needs, feelings, and common requests. Good base for any language pair.',
    board: {
      title: { en: 'My Communication Board' },
      paperSize: 'letter',
      orientation: 'landscape',
      languages: ['en'],
      zones: [
        {
          id: 'yesno',
          label: { en: 'Quick Answers' },
          color: '#111111',
          cards: [
            { id: 'y1', icon: 'check', bg: '#DCFCE7', fg: '#14532d', text: { en: 'Yes' } },
            { id: 'y2', icon: 'x', bg: '#FEE2E2', fg: '#7f1d1d', text: { en: 'No' } },
            { id: 'y3', icon: 'question-mark', bg: '#FEF3C7', fg: '#78350f', text: { en: "I don't understand" } },
            { id: 'y4', icon: 'refresh', bg: '#DBEAFE', fg: '#1e3a8a', text: { en: 'Say it again' } },
            { id: 'y5', icon: 'hand-stop', bg: '#F3E8FF', fg: '#6b21a8', text: { en: 'Wait' } },
            { id: 'y6', icon: 'thumb-up', bg: '#DCFCE7', fg: '#14532d', text: { en: 'I like this' } },
            { id: 'y7', icon: 'thumb-down', bg: '#FEE2E2', fg: '#7f1d1d', text: { en: "I don't like this" } },
            { id: 'y8', icon: 'alert-triangle', bg: '#FFEDD5', fg: '#7c2d12', text: { en: 'Help' } },
          ],
        },
        {
          id: 'feel',
          label: { en: 'Feelings' },
          color: '#F59E0B',
          cards: [
            { id: 'e1', icon: 'mood-smile', bg: '#fff', fg: '#166534', text: { en: 'Happy' } },
            { id: 'e2', icon: 'mood-sad', bg: '#fff', fg: '#1d4ed8', text: { en: 'Sad' } },
            { id: 'e3', icon: 'mood-angry', bg: '#fff', fg: '#b91c1c', text: { en: 'Angry' } },
            { id: 'e4', icon: 'mood-confused', bg: '#fff', fg: '#7c2d12', text: { en: 'Confused' } },
            { id: 'e5', icon: 'zzz', bg: '#fff', fg: '#475569', text: { en: 'Tired' } },
            { id: 'e6', icon: 'heart-broken', bg: '#fff', fg: '#881337', text: { en: 'Hurt / in pain' } },
            { id: 'e7', blank: true },
            { id: 'e8', blank: true },
          ],
        },
        {
          id: 'needs',
          label: { en: 'Needs' },
          color: '#10B981',
          cards: [
            { id: 'n1', icon: 'glass', bg: '#fff', fg: '#0284c7', text: { en: 'Drink' } },
            { id: 'n2', icon: 'tools-kitchen-2', bg: '#fff', fg: '#047857', text: { en: 'Eat' } },
            { id: 'n3', icon: 'toilet', bg: '#fff', fg: '#1d4ed8', text: { en: 'Bathroom' } },
            { id: 'n4', icon: 'bed', bg: '#fff', fg: '#334155', text: { en: 'Rest' } },
            { id: 'n5', icon: 'headphones', bg: '#fff', fg: '#6d28d9', text: { en: 'Too loud' } },
            { id: 'n6', icon: 'sun', bg: '#fff', fg: '#ea580c', text: { en: 'Too bright' } },
            { id: 'n7', blank: true },
            { id: 'n8', blank: true },
          ],
        },
        {
          id: 'more',
          label: { en: 'More' },
          color: '#2563EB',
          cards: [
            { id: 'm1', icon: 'user-heart', bg: '#fff', fg: '#9d174d', text: { en: 'I want company' } },
            { id: 'm2', icon: 'device-mobile', bg: '#fff', fg: '#334155', text: { en: 'My phone' } },
            { id: 'm3', icon: 'book', bg: '#fff', fg: '#334155', text: { en: 'Read to me' } },
            { id: 'm4', icon: 'music', bg: '#fff', fg: '#334155', text: { en: 'Play music' } },
            { id: 'm5', blank: true },
            { id: 'm6', blank: true },
            { id: 'm7', blank: true },
            { id: 'm8', blank: true },
          ],
        },
      ],
    },
  },
];

// Reusable zones you can drop into *any* board, not just the full presets
// above — "+ Insert zone from library" in the editor. Text is English-only
// here on purpose: the per-field ✨ translate-suggest button (see
// src/lib/translate.ts) fills in the board's other languages once inserted,
// so these only need writing once, in the library, using icons already in
// the built-in set (src/lib/icons.ts) — nothing new to draw.
export const ZONE_TEMPLATES: { id: string; name: string; description: string; zone: Zone }[] = [
  {
    id: 'pain-scale',
    name: 'Pain scale',
    description: 'A 5-point face scale, from no pain to worst pain — the "point at how much it hurts" card most caregiving boards need.',
    zone: {
      id: 'pain-scale',
      label: { en: 'Pain Scale' },
      color: '#FFE4E6',
      cards: [
        { id: 'pain-1', icon: 'mood-smile', bg: '#fff', fg: '#166534', text: { en: 'No pain' } },
        { id: 'pain-2', icon: 'mood-neutral', bg: '#fff', fg: '#a16207', text: { en: 'A little' } },
        { id: 'pain-3', icon: 'mood-confused', bg: '#fff', fg: '#c2410c', text: { en: 'Hurts more' } },
        { id: 'pain-4', icon: 'mood-sad', bg: '#fff', fg: '#b91c1c', text: { en: 'Hurts a lot' } },
        { id: 'pain-5', icon: 'mood-cry', bg: '#fff', fg: '#881337', text: { en: 'Worst pain' } },
      ],
    },
  },
  {
    id: 'medication',
    name: 'Medication schedule',
    description: 'Dosing-time cards (morning/afternoon/evening/bedtime) plus a blank card for writing in the specific medicine and dose.',
    zone: {
      id: 'medication',
      label: { en: 'Medication' },
      color: '#EDE9FE',
      cards: [
        { id: 'med-pill', icon: 'pill', bg: '#fff', fg: '#6d28d9', text: { en: 'Medicine' } },
        { id: 'med-morning', icon: 'sun', bg: '#fff', fg: '#ea580c', text: { en: 'Morning' } },
        { id: 'med-afternoon', icon: 'sun-2', bg: '#fff', fg: '#ca8a04', text: { en: 'Afternoon' } },
        { id: 'med-evening', icon: 'sunset', bg: '#fff', fg: '#c2410c', text: { en: 'Evening' } },
        { id: 'med-bedtime', icon: 'moon', bg: '#fff', fg: '#334155', text: { en: 'Bedtime' } },
        { id: 'med-blank', blank: true },
      ],
    },
  },
  {
    id: 'vitals-symptoms',
    name: 'Vitals & symptoms',
    description: 'A symptom checklist — fever, pain, breathing, hydration, fatigue, mobility, hearing — for describing what\u2019s wrong, fast.',
    zone: {
      id: 'vitals-symptoms',
      label: { en: 'Vitals & Symptoms' },
      color: '#DCFCE7',
      cards: [
        { id: 'vit-fever', icon: 'thermometer', bg: '#fff', fg: '#b91c1c', text: { en: 'Fever' } },
        { id: 'vit-heart', icon: 'heart', bg: '#fff', fg: '#9f1239', text: { en: 'Heart / pulse' } },
        { id: 'vit-breathing', icon: 'lungs', bg: '#fff', fg: '#0369a1', text: { en: "Trouble breathing" } },
        { id: 'vit-fluids', icon: 'droplet', bg: '#fff', fg: '#0284c7', text: { en: 'Fluids / drink' } },
        { id: 'vit-tired', icon: 'zzz', bg: '#fff', fg: '#475569', text: { en: "Tired / can't sleep" } },
        { id: 'vit-wound', icon: 'bandage', bg: '#fff', fg: '#7c2d12', text: { en: 'Wound / injury' } },
        { id: 'vit-mobility', icon: 'wheelchair', bg: '#fff', fg: '#334155', text: { en: "Can't walk" } },
        { id: 'vit-hearing', icon: 'ear', bg: '#fff', fg: '#334155', text: { en: "Can't hear" } },
      ],
    },
  },
];
