/**
 * Тема приложения AquaEner
 * Содержит цвета, шрифты и типографические константы для светлой и тёмной темы.
 */

import { Platform } from 'react-native';

// ==============================
// Основная цветовая палитра
// ==============================

// Брендовые цвета (не зависят от темы)
export const BrandColors = {
  water: '#4A90E2',      // Голубой (вода)
  energy: '#F5A623',      // Оранжевый (энергия)
  encyclopedia: '#7ED321', // Зелёный (энциклопедия)
  settings: '#9013FE',    // Фиолетовый (настройки)
  tintLight: '#0a7ea4',
  tintDark: '#ffffff',
} as const;

// Нейтральные цвета для светлой темы
const NeutralLight = {
  background: '#ffffff',
  card: '#f8f9fa',
  text: '#11181C',
  textSecondary: '#687076',
  border: '#e1e4e8',
  shadow: '#000000',
} as const;

// Нейтральные цвета для тёмной темы
const NeutralDark = {
  background: '#121212',
  card: '#1e1e1e',
  text: '#ECEDEE',
  textSecondary: '#9BA1A6',
  border: '#2c2c2c',
  shadow: '#000000',
} as const;

// Семантические цвета (могут переопределяться в зависимости от темы)
export const Colors = {
  light: {
    // Основные
    background: NeutralLight.background,
    card: NeutralLight.card,
    text: NeutralLight.text,
    secondary: NeutralLight.textSecondary,
    border: NeutralLight.border,
    tint: BrandColors.tintLight,
    icon: NeutralLight.textSecondary,
    tabIconDefault: NeutralLight.textSecondary,
    tabIconSelected: BrandColors.tintLight,

    // Специфические для разделов
    water: BrandColors.water,
    energy: BrandColors.energy,
    encyclopedia: BrandColors.encyclopedia,
    settings: BrandColors.settings,

    // Карточки (для обратной совместимости)
    cardBackground: NeutralLight.card,

    // Статусные
    success: '#28a745',
    warning: '#ffc107',
    danger: '#dc3545',
    info: BrandColors.tintLight,
  },
  dark: {
    background: NeutralDark.background,
    card: NeutralDark.card,
    text: NeutralDark.text,
    secondary: NeutralDark.textSecondary,
    border: NeutralDark.border,
    tint: BrandColors.tintDark,
    icon: NeutralDark.textSecondary,
    tabIconDefault: NeutralDark.textSecondary,
    tabIconSelected: BrandColors.tintDark,

    water: BrandColors.water,
    energy: BrandColors.energy,
    encyclopedia: BrandColors.encyclopedia,
    settings: BrandColors.settings,

    cardBackground: NeutralDark.card,

    success: '#34a853',
    warning: '#fbbc04',
    danger: '#ea4335',
    info: BrandColors.tintDark,
  },
} as const;

// Тип для цветовой схемы
export type ColorScheme = keyof typeof Colors;
export type ColorKey = keyof typeof Colors.light;

// Вспомогательная функция для получения цвета с учётом темы
export const getColor = (scheme: ColorScheme, key: ColorKey): string => {
  return Colors[scheme][key];
};

// ==============================
// Типографика
// ==============================

// Размеры шрифтов (в пикселях)
export const FontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  display: 40,
} as const;

// Насыщенность шрифта
export const FontWeights = {
  thin: '100',
  light: '300',
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  heavy: '800',
  black: '900',
} as const;

// Семейства шрифтов в зависимости от платформы
export const Fonts = {
  // Основной системный шрифт
  sans: Platform.select({
    ios: 'system-ui',
    android: 'normal',
    web: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    default: 'normal',
  }),
  // Шрифт с засечками
  serif: Platform.select({
    ios: 'ui-serif',
    android: 'serif',
    web: "Georgia, 'Times New Roman', serif",
    default: 'serif',
  }),
  // Моноширинный шрифт
  mono: Platform.select({
    ios: 'ui-monospace',
    android: 'monospace',
    web: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
    default: 'monospace',
  }),
  // Скруглённый шрифт (только для iOS)
  rounded: Platform.select({
    ios: 'ui-rounded',
    android: 'normal',
    web: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    default: 'normal',
  }),
} as const;

// Тип для шрифтовых семейств
export type FontFamily = keyof typeof Fonts;

// ==============================
// Тени (для карточек и модальных окон)
// ==============================

export const Shadows = {
  light: {
    small: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 4,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.15,
      shadowRadius: 16,
      elevation: 6,
    },
  },
  dark: {
    small: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 4,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.5,
      shadowRadius: 16,
      elevation: 6,
    },
  },
} as const;

// ==============================
// Отступы и радиусы
// ==============================

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  round: 9999,
} as const;

// ==============================
// Экспорт всего одним объектом для удобства
// ==============================

export const Theme = {
  Colors,
  Fonts,
  FontSizes,
  FontWeights,
  Shadows,
  Spacing,
  BorderRadius,
  BrandColors,
  getColor,
} as const;

export default Theme;