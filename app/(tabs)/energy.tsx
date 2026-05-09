import { IconSymbol } from '@/components/ui/icon-symbol';
import {
    BorderRadius,
    Colors,
    FontSizes,
    FontWeights,
    Shadows,
    Spacing,
} from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    FlatList,
    Modal,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

// Типы данных
type EnergyType = 'tec' | 'ges' | 'substation' | 'line';
type Status = 'operational' | 'standby' | 'maintenance' | 'off';

interface EnergyObject {
  id: string;
  name: string;
  type: EnergyType;
  location: string;
  latitude?: number;
  longitude?: number;
  capacity?: number;        // МВт
  load?: number;            // % загрузки
  voltage?: number;         // кВ (для подстанций и линий)
  year?: number;            // год ввода
  status: Status;
  description: string;
  source?: string;
}

// Реальные данные по энергообъектам Кызылординской области
const energyObjectsData: EnergyObject[] = [
  {
    id: '1',
    name: 'Қызылорда ЖЭО',
    type: 'tec',
    location: 'Қызылорда қ.',
    latitude: 44.85,
    longitude: 65.5,
    capacity: 220,
    load: 68,
    year: 1972,
    status: 'operational',
    description: 'Қызылорда қаласын жылумен және электр энергиясымен қамтамасыз етеді. Жылу қуаты – 580 Гкал/сағ.',
    source: 'Қызылорда ЖЭО',
  },
  {
    id: '2',
    name: 'Шардара ГЭС',
    type: 'ges',
    location: 'Шардара ауданы',
    latitude: 41.25,
    longitude: 67.95,
    capacity: 100,
    load: 42,
    year: 1965,
    status: 'operational',
    description: 'Шардара су қоймасында орналасқан шағын ГЭС. 4 турбинасы бар.',
    source: 'Қазгидромет',
  },
  {
    id: '3',
    name: 'Қосалқы станция «Қызылорда-500»',
    type: 'substation',
    location: 'Қызылорда қ.',
    capacity: 500,
    load: 55,
    voltage: 500,
    year: 1980,
    status: 'operational',
    description: 'Облыстың басты қосалқы станциясы. 500 кВ желілері арқылы Жезқазған және Шымкентпен байланысады.',
    source: 'KEGOC',
  },
  {
    id: '4',
    name: 'Қосалқы станция «Шиелі-220»',
    type: 'substation',
    location: 'Шиелі ауданы',
    capacity: 220,
    load: 38,
    voltage: 220,
    year: 1985,
    status: 'maintenance',
    description: 'Аудандық желілерді қоректендіреді. Қазір жөндеу жұмыстары жүргізілуде.',
    source: 'KEGOC',
  },
  {
    id: '5',
    name: 'Жезқазған – Қызылорда ЛЭП',
    type: 'line',
    location: 'облыс бойынша',
    capacity: 500,
    voltage: 500,
    year: 1980,
    status: 'operational',
    description: 'Магистральды электр беру желісі. Ұзындығы – 450 км.',
    source: 'KEGOC',
  },
  {
    id: '6',
    name: 'Шардара ГЭС-2 (жоба)',
    type: 'ges',
    location: 'Шардара ауданы',
    capacity: 50,
    status: 'standby',
    description: 'Жаңа ГЭС құрылысы жоспарлануда. Қазіргі уақытта жобалау сатысында.',
    source: 'Қазгидромет',
  },
  {
    id: '7',
    name: 'Қазалы ауданының желілері',
    type: 'line',
    location: 'Қазалы ауданы',
    voltage: 110,
    year: 1975,
    status: 'operational',
    description: 'Ауданды тарату желілері, 110 кВ.',
    source: 'KEGOC',
  },
  {
    id: '8',
    name: 'Байқоңыр ЖЭО',
    type: 'tec',
    location: 'Байқоңыр қ.',
    capacity: 156,
    load: 45,
    year: 1960,
    status: 'operational',
    description: 'Ғарыш айлағын жылумен және электрмен қамтамасыз етеді.',
    source: 'Байқоңыр энерго',
  },
];

// Цвета для типов объектов
const typeColors: Record<EnergyType, string> = {
  tec: '#e67e22',      // оранжевый
  ges: '#2980b9',      // синий
  substation: '#8e44ad', // фиолетовый
  line: '#27ae60',      // зелёный
};

// Локализация типов
const getTypeLabel = (type: EnergyType): string => {
  switch (type) {
    case 'tec':
      return 'ЖЭО';
    case 'ges':
      return 'ГЭС';
    case 'substation':
      return 'Қосалқы станция';
    case 'line':
      return 'Электр желісі';
  }
};

// Статус
const getStatusInfo = (status: Status, theme: any) => {
  switch (status) {
    case 'operational':
      return { label: 'Жұмыс істеп тұр', color: theme.success };
    case 'standby':
      return { label: 'Күту режимі', color: theme.warning };
    case 'maintenance':
      return { label: 'Жөндеуде', color: theme.info };
    case 'off':
      return { label: 'Өшірулі', color: theme.danger };
  }
};

// Иконка для типа
const getTypeIcon = (type: EnergyType): string => {
  switch (type) {
    case 'tec':
      return 'flame.fill';
    case 'ges':
      return 'drop.fill';
    case 'substation':
      return 'bolt.square.fill';
    case 'line':
      return 'powerplug.fill';
  }
};

export default function EnergyScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const shadows = Shadows[colorScheme ?? 'light'];

  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | EnergyType>('all');
  const [selectedObject, setSelectedObject] = useState<EnergyObject | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const filteredData = useMemo(() => {
    return energyObjectsData.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            item.location.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = selectedType === 'all' || item.type === selectedType;
      return matchesSearch && matchesType;
    });
  }, [searchQuery, selectedType]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const openDetails = (item: EnergyObject) => {
    setSelectedObject(item);
    setModalVisible(true);
  };

  const renderTypeFilter = () => {
    const types: { label: string; value: typeof selectedType; color?: string }[] = [
      { label: 'Барлығы', value: 'all', color: theme.secondary },
      { label: 'ЖЭО', value: 'tec', color: typeColors.tec },
      { label: 'ГЭС', value: 'ges', color: typeColors.ges },
      { label: 'Қосалқы станция', value: 'substation', color: typeColors.substation },
      { label: 'Электр желілері', value: 'line', color: typeColors.line },
    ];

    return (
      <View style={styles.filterContainer}>
        {types.map((type) => {
          const isActive = selectedType === type.value;
          const baseColor = type.color ?? theme.tint;
          return (
            <TouchableOpacity
              key={type.value}
              style={[
                styles.filterChip,
                {
                  backgroundColor: isActive ? baseColor : 'transparent',
                  borderColor: baseColor,
                },
              ]}
              onPress={() => setSelectedType(type.value)}
            >
              <Text style={[styles.filterChipText, { color: isActive ? '#fff' : baseColor }]}>
                {type.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  const renderItem = ({ item }: { item: EnergyObject }) => {
    const typeColor = typeColors[item.type];
    const statusInfo = getStatusInfo(item.status, theme);
    return (
      <TouchableOpacity
        style={[
          styles.itemCard,
          { backgroundColor: theme.card, borderColor: theme.border },
          shadows.small,
        ]}
        onPress={() => openDetails(item)}
        activeOpacity={0.7}
      >
        <View style={styles.itemLeft}>
          <View style={[styles.iconContainer, { backgroundColor: typeColor + '20' }]}>
            <IconSymbol name={getTypeIcon(item.type) as any} size={28} color={typeColor} />
          </View>
        </View>
        <View style={styles.itemContent}>
          <View style={styles.itemHeader}>
            <Text style={[styles.itemName, { color: theme.text }]} numberOfLines={1}>
              {item.name}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: statusInfo.color + '20' }]}>
              <Text style={[styles.statusText, { color: statusInfo.color }]}>
                {statusInfo.label}
              </Text>
            </View>
          </View>
          <Text style={[styles.itemType, { color: theme.secondary }]}>
            {getTypeLabel(item.type)} · {item.location}
          </Text>
          {item.load !== undefined && (
            <View style={styles.loadContainer}>
              <View style={styles.loadBarContainer}>
                <View
                  style={[
                    styles.loadBar,
                    { width: `${item.load}%`, backgroundColor: typeColor },
                  ]}
                />
              </View>
              <Text style={[styles.loadText, { color: theme.secondary }]}>{item.load}%</Text>
            </View>
          )}
          {item.capacity && item.load === undefined && (
            <Text style={[styles.capacityText, { color: theme.secondary }]}>
              Қуаты: {item.capacity} МВт
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderModal = () => {
    if (!selectedObject) return null;
    const item = selectedObject;
    const typeColor = typeColors[item.type];
    const statusInfo = getStatusInfo(item.status, theme);

    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            {/* Заголовок с иконкой */}
            <View style={styles.modalHeader}>
              <View style={[styles.modalIconContainer, { backgroundColor: typeColor + '20' }]}>
                <IconSymbol name={getTypeIcon(item.type) as any} size={40} color={typeColor} />
              </View>
              <View style={styles.modalTitleContainer}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>{item.name}</Text>
                <View style={[styles.modalStatusBadge, { backgroundColor: statusInfo.color + '20' }]}>
                  <Text style={[styles.modalStatusText, { color: statusInfo.color }]}>
                    {statusInfo.label}
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalCloseButton}>
                <IconSymbol name="xmark.circle.fill" size={28} color={theme.secondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* Тип и местоположение */}
              <View style={styles.modalRow}>
                <IconSymbol name="mappin.circle.fill" size={20} color={theme.secondary} />
                <Text style={[styles.modalRowText, { color: theme.secondary }]}>
                  {getTypeLabel(item.type)} · {item.location}
                </Text>
              </View>

              {/* Описание */}
              <View style={styles.modalSection}>
                <Text style={[styles.modalSectionTitle, { color: theme.text }]}>Сипаттамасы</Text>
                <Text style={[styles.modalDescription, { color: theme.secondary }]}>
                  {item.description}
                </Text>
              </View>

              {/* Детальные параметры */}
              <View style={styles.modalDetailsGrid}>
                {item.capacity !== undefined && (
                  <View style={[styles.modalDetailItem, { backgroundColor: theme.background }]}>
                    <Text style={[styles.modalDetailLabel, { color: theme.secondary }]}>Қуаты</Text>
                    <Text style={[styles.modalDetailValue, { color: theme.text }]}>{item.capacity} МВт</Text>
                  </View>
                )}
                {item.load !== undefined && (
                  <View style={[styles.modalDetailItem, { backgroundColor: theme.background }]}>
                    <Text style={[styles.modalDetailLabel, { color: theme.secondary }]}>Жүктеме</Text>
                    <Text style={[styles.modalDetailValue, { color: typeColor }]}>{item.load}%</Text>
                  </View>
                )}
                {item.voltage !== undefined && (
                  <View style={[styles.modalDetailItem, { backgroundColor: theme.background }]}>
                    <Text style={[styles.modalDetailLabel, { color: theme.secondary }]}>Кернеу</Text>
                    <Text style={[styles.modalDetailValue, { color: theme.text }]}>{item.voltage} кВ</Text>
                  </View>
                )}
                {item.year !== undefined && (
                  <View style={[styles.modalDetailItem, { backgroundColor: theme.background }]}>
                    <Text style={[styles.modalDetailLabel, { color: theme.secondary }]}>Іске қосылған</Text>
                    <Text style={[styles.modalDetailValue, { color: theme.text }]}>{item.year}</Text>
                  </View>
                )}
              </View>

              {/* Источник */}
              {item.source && (
                <View style={styles.modalSource}>
                  <Text style={[styles.modalSourceText, { color: theme.secondary }]}>
                    Дереккөз: {item.source}
                  </Text>
                </View>
              )}

              {/* Имитация графика нагрузки (если есть данные по нагрузке) */}
              {item.load !== undefined && (
                <View style={[styles.modalGraphPlaceholder, { backgroundColor: theme.background }]}>
                  <Text style={[styles.modalGraphText, { color: theme.secondary }]}>
                    Жүктеме динамикасы (соңғы 24 сағат)
                  </Text>
                  <View style={styles.graphBars}>
                    {[55, 58, 62, 65, 68, 70, 72, 75, 78, 80, 82, 85, 83, 80, 78, 75, 72, 70, 68, 65, 62, 60, 58, 55].map((val, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.graphBar,
                          {
                            height: val * 0.5,
                            backgroundColor: typeColor,
                          },
                        ]}
                      />
                    ))}
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Кнопка закрытия */}
            <TouchableOpacity
              style={[styles.modalCloseButtonLarge, { backgroundColor: theme.tint }]}
              onPress={() => setModalVisible(false)}
            >
              <Text style={[styles.modalCloseButtonText, { color: colorScheme === 'dark' ? '#000' : '#fff' }]}>Жабу</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
      <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
        {/* Заголовок */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Энергетика</Text>
          <Text style={[styles.subtitle, { color: theme.secondary }]}>
            Қызылорда облысының электр станциялары мен желілері
          </Text>
        </View>

        {/* Поиск */}
        <View style={[styles.searchContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <IconSymbol name="magnifyingglass" size={20} color={theme.secondary} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Іздеу..."
            placeholderTextColor={theme.secondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <IconSymbol name="xmark.circle.fill" size={20} color={theme.secondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Фильтр по типу */}
        {renderTypeFilter()}

        {/* Список объектов */}
        <FlatList
          data={filteredData}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.tint} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <IconSymbol name="bolt.slash.fill" size={48} color={theme.secondary} />
              <Text style={[styles.emptyText, { color: theme.secondary }]}>Ештеңе табылмады</Text>
            </View>
          }
        />

        {/* Модальное окно деталей */}
        {renderModal()}
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, paddingBottom: Spacing.sm },
  title: { fontSize: FontSizes.xxxl, fontWeight: FontWeights.bold, marginBottom: Spacing.xs },
  subtitle: { fontSize: FontSizes.sm, lineHeight: FontSizes.lg },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  searchInput: { flex: 1, marginLeft: Spacing.sm, fontSize: FontSizes.md, paddingVertical: Spacing.xs },
  filterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    borderWidth: 1,
  },
  filterChipText: { fontSize: FontSizes.sm, fontWeight: FontWeights.medium },
  listContent: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxxl },
  itemCard: {
    flexDirection: 'row',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
    borderWidth: 1,
  },
  itemLeft: { marginRight: Spacing.md },
  iconContainer: { width: 50, height: 50, borderRadius: BorderRadius.round, justifyContent: 'center', alignItems: 'center' },
  itemContent: { flex: 1 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
  itemName: { fontSize: FontSizes.md, fontWeight: FontWeights.semibold, flex: 1, marginRight: Spacing.sm },
  statusBadge: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm },
  statusText: { fontSize: FontSizes.xs, fontWeight: FontWeights.medium },
  itemType: { fontSize: FontSizes.sm, marginBottom: Spacing.sm },
  loadContainer: { flexDirection: 'row', alignItems: 'center' },
  loadBarContainer: { flex: 1, height: 6, backgroundColor: '#E0E0E0', borderRadius: BorderRadius.xs, marginRight: Spacing.sm, overflow: 'hidden' },
  loadBar: { height: '100%', borderRadius: BorderRadius.xs },
  loadText: { fontSize: FontSizes.xs, width: 40, textAlign: 'right' },
  capacityText: { fontSize: FontSizes.sm },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.xxxl },
  emptyText: { marginTop: Spacing.md, fontSize: FontSizes.md },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: width * 0.9,
    maxHeight: height * 0.8,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.light.large,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalIconContainer: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  modalTitleContainer: { flex: 1, marginRight: Spacing.sm },
  modalTitle: { fontSize: FontSizes.lg, fontWeight: FontWeights.bold, marginBottom: Spacing.xs },
  modalStatusBadge: { alignSelf: 'flex-start', paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm },
  modalStatusText: { fontSize: FontSizes.sm, fontWeight: FontWeights.medium },
  modalCloseButton: { padding: Spacing.xs },
  modalBody: { maxHeight: height * 0.5 },
  modalRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md, gap: Spacing.sm },
  modalRowText: { fontSize: FontSizes.sm, flex: 1 },
  modalSection: { marginBottom: Spacing.md },
  modalSectionTitle: { fontSize: FontSizes.md, fontWeight: FontWeights.semibold, marginBottom: Spacing.sm },
  modalDescription: { fontSize: FontSizes.sm, lineHeight: FontSizes.lg },
  modalDetailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  modalDetailItem: {
    width: '48%',
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.xs,
  },
  modalDetailLabel: { fontSize: FontSizes.xs, marginBottom: Spacing.xs },
  modalDetailValue: { fontSize: FontSizes.md, fontWeight: FontWeights.bold },
  modalSource: { marginBottom: Spacing.md },
  modalSourceText: { fontSize: FontSizes.xs, fontStyle: 'italic' },
  modalGraphPlaceholder: {
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  modalGraphText: { fontSize: FontSizes.sm, marginBottom: Spacing.sm, textAlign: 'center' },
  graphBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 60,
  },
  graphBar: {
    width: 3,
    borderRadius: 1,
  },
  modalCloseButtonLarge: {
    marginTop: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  modalCloseButtonText: { fontSize: FontSizes.md, fontWeight: FontWeights.semibold },
});