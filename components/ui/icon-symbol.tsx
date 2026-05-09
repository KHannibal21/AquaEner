// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolViewProps, SymbolWeight } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  // Существующие (общие)
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'drop.fill': 'water-drop',
  'bolt.fill': 'bolt',
  'book.fill': 'book',
  'gearshape.fill': 'settings',
  'lightbulb.fill': 'lightbulb',
  'info.circle.fill': 'info',
  'arrow.clockwise': 'refresh',
  'person.crop.circle.fill': 'person',
  'exclamationmark.triangle.fill': 'warning',
  'checkmark.circle.fill': 'check-circle',
  'magnifyingglass': 'search',
  'xmark.circle.fill': 'cancel',

  // Водные объекты
  'water.waves': 'waves',          // волны (водохранилище)
  'water.wave': 'pool',            // бассейн (канал)
  'drop.circle': 'water-drop',     // капля в круге (река)
  'drop.triangle': 'opacity',      // капля треугольник (пусто)

  // Энергетика
  'flame.fill': 'whatshot',        // пламя (ЖЭО)
  'bolt.square.fill': 'bolt',      // молния в квадрате (подстанция)
  'powerplug.fill': 'power',       // вилка (ЛЭП)
  'bolt.slash.fill': 'flash-off',  // молния перечеркнута (нет данных)

  // Энциклопедия / инструктаж
  'doc.text.fill': 'description',  // документ с текстом
  'video.fill': 'video-library',   // видео
  'link': 'link',                   // ссылка
  'newspaper.fill': 'newspaper',    // газета (статья)
  'leaf.fill': 'eco',               // лист (экология)
  'chart.bar.fill': 'bar-chart',    // график
  'clock.fill': 'access-time',      // часы
  'calendar': 'calendar-today',     // календарь
  'location.fill': 'location-on',   // местоположение
  'phone.fill': 'phone',            // телефон
  'envelope.fill': 'email',         // конверт
  'network': 'network-check',       // сеть

  // Навигация
  'chevron.left': 'chevron-left',
  'chevron.down': 'expand-more',

  // Прочее
  'ellipsis': 'more-horiz',
  'trash.fill': 'delete',
  'pencil': 'edit',
  'plus': 'add',
  'minus': 'remove',

  'function': 'calculate',
} as const;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: keyof typeof MAPPING;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}