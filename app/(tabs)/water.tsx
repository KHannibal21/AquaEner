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
type WaterType = 'reservoir' | 'canal' | 'river';
type Status = 'normal' | 'low' | 'critical';

interface WaterObject {
  id: string;
  name: string;
  type: WaterType;
  location: string;
  latitude?: number;
  longitude?: number;
  volume?: number; // млн м³
  level?: number;  // % заполнения
  area?: number;   // км²
  year?: number;   // год постройки
  status: Status;
  description: string;
  source?: string; // источник данных
}

// Реальные данные по водным объектам Кызылординской области
const waterObjectsData: WaterObject[] = [
  {
    id: '1',
    name: 'Шардара су қоймасы',
    type: 'reservoir',
    location: 'Шардара ауданы',
    latitude: 41.25,
    longitude: 67.95,
    volume: 5700,
    level: 68,
    area: 900,
    year: 1965,
    status: 'normal',
    description: 'Сырдария өзеніндегі ірі су қоймасы. Су тасқынын реттеу және ауыл шаруашылығын суландыру үшін қолданылады.',
    source: 'Қазгидромет',
  },
  {
    id: '2',
    name: 'Көксарай су қоймасы',
    type: 'reservoir',
    location: 'Жалағаш ауданы',
    latitude: 44.5,
    longitude: 65.5,
    volume: 3000,
    level: 42,
    area: 200,
    year: 2010,
    status: 'low',
    description: 'Су тасқынын реттеуге арналған су қоймасы. Соңғы жылдары су деңгейі төмендеген.',
    source: 'Қазсушар',
  },
  {
    id: '3',
    name: 'Сырдария өзені',
    type: 'river',
    location: 'облыс бойынша',
    level: 55,
    status: 'normal',
    description: 'Орталық Азиядағы негізгі өзен, Қызылорда облысы арқылы ағады. Ұзындығы – 2212 км.',
    source: 'Қазгидромет',
  },
  {
    id: '4',
    name: 'Қызылорда каналы',
    type: 'canal',
    location: 'Қызылорда қ.',
    level: 70,
    year: 1970,
    status: 'normal',
    description: 'Қаланы сумен қамтамасыз ететін басты канал. Ұзындығы – 25 км.',
    source: 'Қызылорда су арнасы',
  },
  {
    id: '5',
    name: 'Шиелі каналы',
    type: 'canal',
    location: 'Шиелі ауданы',
    level: 38,
    year: 1985,
    status: 'critical',
    description: 'Ауыл шаруашылығы алқаптарын суарады. Соңғы жылдары су тапшылығы байқалады.',
    source: 'Қазсушар',
  },
  {
    id: '6',
    name: 'Бөген су қоймасы',
    type: 'reservoir',
    location: 'Бөген ауылы',
    volume: 220,
    level: 82,
    area: 15,
    year: 1960,
    status: 'normal',
    description: 'Шағын су қоймасы, жергілікті маңызы бар. Балық шаруашылығы дамыған.',
    source: 'Қазгидромет',
  },
];

// Цвета для типов объектов
const typeColors: Record<WaterType, string> = {
  reservoir: '#4A90E2', // theme.water
  canal: '#2ecc71',
  river: '#3498db',
};

// Локализация типов
const getTypeLabel = (type: WaterType): string => {
  switch (type) {
    case 'reservoir':
      return 'Су қоймасы';
    case 'canal':
      return 'Канал';
    case 'river':
      return 'Өзен';
  }
};

// Статус
const getStatusInfo = (status: Status, theme: any) => {
  switch (status) {
    case 'normal':
      return { label: 'Қалыпты', color: theme.success };
    case 'low':
      return { label: 'Төмен', color: theme.warning };
    case 'critical':
      return { label: 'Сыни', color: theme.danger };
  }
};

// Иконка для типа
const getTypeIcon = (type: WaterType): string => {
  switch (type) {
    case 'reservoir':
      return 'water.waves';
    case 'canal':
      return 'water.wave';
    case 'river':
      return 'drop.circle';
  }
};

export default function WaterScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const shadows = Shadows[colorScheme ?? 'light'];

  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | WaterType>('all');
  const [selectedObject, setSelectedObject] = useState<WaterObject | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Анимация появления
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  // Фильтрация данных
  const filteredData = useMemo(() => {
    return waterObjectsData.filter((item) => {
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

  const openDetails = (item: WaterObject) => {
    setSelectedObject(item);
    setModalVisible(true);
  };

  const renderTypeFilter = () => {
    const types: { label: string; value: typeof selectedType; color?: string }[] = [
      { label: 'Барлығы', value: 'all', color: theme.secondary },
      { label: 'Су қоймалары', value: 'reservoir', color: typeColors.reservoir },
      { label: 'Каналдар', value: 'canal', color: typeColors.canal },
      { label: 'Өзендер', value: 'river', color: typeColors.river },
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

  const renderItem = ({ item }: { item: WaterObject }) => {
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
          {item.level !== undefined && (
            <View style={styles.levelContainer}>
              <View style={styles.levelBarContainer}>
                <View
                  style={[
                    styles.levelBar,
                    { width: `${item.level}%`, backgroundColor: typeColor },
                  ]}
                />
              </View>
              <Text style={[styles.levelText, { color: theme.secondary }]}>{item.level}%</Text>
            </View>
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

              {/* Характеристики */}
              <View style={styles.modalSection}>
                <Text style={[styles.modalSectionTitle, { color: theme.text }]}>Сипаттамасы</Text>
                <Text style={[styles.modalDescription, { color: theme.secondary }]}>
                  {item.description}
                </Text>
              </View>

              {/* Детальные параметры */}
              <View style={styles.modalDetailsGrid}>
                {item.volume !== undefined && (
                  <View style={[styles.modalDetailItem, { backgroundColor: theme.background }]}>
                    <Text style={[styles.modalDetailLabel, { color: theme.secondary }]}>Көлемі</Text>
                    <Text style={[styles.modalDetailValue, { color: theme.text }]}>{item.volume} млн м³</Text>
                  </View>
                )}
                {item.level !== undefined && (
                  <View style={[styles.modalDetailItem, { backgroundColor: theme.background }]}>
                    <Text style={[styles.modalDetailLabel, { color: theme.secondary }]}>Деңгей</Text>
                    <Text style={[styles.modalDetailValue, { color: typeColor }]}>{item.level}%</Text>
                  </View>
                )}
                {item.area !== undefined && (
                  <View style={[styles.modalDetailItem, { backgroundColor: theme.background }]}>
                    <Text style={[styles.modalDetailLabel, { color: theme.secondary }]}>Ауданы</Text>
                    <Text style={[styles.modalDetailValue, { color: theme.text }]}>{item.area} км²</Text>
                  </View>
                )}
                {item.year !== undefined && (
                  <View style={[styles.modalDetailItem, { backgroundColor: theme.background }]}>
                    <Text style={[styles.modalDetailLabel, { color: theme.secondary }]}>Салынған жылы</Text>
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

              {/* Имитация графика (статическая картинка-заглушка) */}
              <View style={[styles.modalGraphPlaceholder, { backgroundColor: theme.background }]}>
                <Text style={[styles.modalGraphText, { color: theme.secondary }]}>
                  Деңгей динамикасы (соңғы 30 күн)
                </Text>
                <View style={styles.graphBars}>
                  {[65, 68, 67, 70, 72, 68, 65, 63, 60, 58, 55, 53, 50, 48, 45, 47, 50, 55, 58, 62, 65, 68, 70, 72, 70, 68, 65, 63, 60, 58].map((val, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.graphBar,
                        {
                          height: val * 0.8,
                          backgroundColor: typeColor,
                        },
                      ]}
                    />
                  ))}
                </View>
              </View>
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
          <Text style={[styles.title, { color: theme.text }]}>Су нысандары</Text>
          <Text style={[styles.subtitle, { color: theme.secondary }]}>
            Қызылорда облысының су қоймалары, каналдары және өзендері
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
              <IconSymbol name="drop.triangle" size={48} color={theme.secondary} />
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
  levelContainer: { flexDirection: 'row', alignItems: 'center' },
  levelBarContainer: { flex: 1, height: 6, backgroundColor: '#E0E0E0', borderRadius: BorderRadius.xs, marginRight: Spacing.sm, overflow: 'hidden' },
  levelBar: { height: '100%', borderRadius: BorderRadius.xs },
  levelText: { fontSize: FontSizes.xs, width: 40, textAlign: 'right' },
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