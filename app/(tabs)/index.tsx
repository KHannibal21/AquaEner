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
import { Link } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Easing,
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

// Типы данных
interface Metric {
  label: string;
  value: number;
  unit: string;
  color: string;
  icon: string;
}

interface Section {
  id: string;
  title: string;
  description: string;
  route: string;
  icon: string;
  color: string;
}

interface Tip {
  id: string;
  title: string;
  content: string;
  icon?: string;
}

// Правдивые советы
const usefulTips: Tip[] = [
  {
    id: '1',
    title: 'Суару тиімділігі',
    content: 'Тамызғы суару жүйесі суды 40% үнемдейді және топырақ эрозиясын азайтады.',
    icon: '💧',
  },
  {
    id: '2',
    title: 'Суды қайта пайдалану',
    content: 'Техникалық суды жинап, бақша суаруға болады. Бұл әсіресе шілде-тамыз айларында маңызды.',
    icon: '♻️',
  },
  {
    id: '3',
    title: 'Энергия үнемдеу',
    content: 'Жарықдиодты шамдар электр энергиясын 80% үнемдейді және жүктемені азайтады.',
    icon: '💡',
  },
  {
    id: '4',
    title: 'Пик сағаттары',
    content: 'Энергияны 19:00-21:00 аралығында үнемдеңіз – бұл жүйедегі ең жоғары жүктеме кезеңі.',
    icon: '⚡',
  },
];

// Разделы приложения
const sections: Section[] = [
  {
    id: 'water',
    title: 'Су нысандары',
    description: 'Су қоймалары, каналдар, гидротораптар',
    route: '/water',
    icon: 'drop.fill',
    color: '#4A90E2',
  },
  {
    id: 'energy',
    title: 'Энергетика',
    description: 'Электр станциялары, желілер, жүктеме',
    route: '/energy',
    icon: 'bolt.fill',
    color: '#F5A623',
  },
  {
    id: 'encyclopedia',
    title: 'Нұсқаулық',
    description: 'Пайдалы кеңестер мен энциклопедия',
    route: '/encyclopedia',
    icon: 'book.fill',
    color: '#7ED321',
  },
  {
    id: 'calculator',
    title: 'Калькулятор',
    description: 'Су және энергия есептеулері',
    route: '/calculator',
    icon: 'function',
    color: '#9013FE',
  },
];

// Анимированный счётчик
const AnimatedNumber = ({ value, style, duration = 800 }: { value: number; style?: any; duration?: number }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    animatedValue.setValue(0);
    Animated.timing(animatedValue, {
      toValue: 1,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();

    const listener = animatedValue.addListener(({ value: progress }) => {
      setDisplayValue(Math.floor(progress * value));
    });

    return () => {
      animatedValue.removeListener(listener);
    };
  }, [value]);

  return <Animated.Text style={style}>{displayValue}</Animated.Text>;
};

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const shadows = Shadows[colorScheme ?? 'light'];
  const [refreshing, setRefreshing] = useState(false);
  const [waterLevel, setWaterLevel] = useState(68);
  const [energyLoad, setEnergyLoad] = useState(42);
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleString('kk-KZ'));

  // Усиленная обводка для тёмной темы
  const borderColor = colorScheme === 'dark' ? '#aaa' : theme.border;
  // Для карточек разделов в тёмной теме используем более светлый фон, чем обычный card
  const sectionCardBg = colorScheme === 'dark' ? '#2c2c2c' : theme.card;

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setWaterLevel(Math.floor(Math.random() * 25) + 55);
      setEnergyLoad(Math.floor(Math.random() * 35) + 35);
      setLastUpdated(new Date().toLocaleString('kk-KZ'));
      setRefreshing(false);
    }, 1500);
  }, []);

  const handleMetricPress = (metric: string) => {
    Alert.alert('Ақпарат', `${metric} бойынша толық мәлімет тиісті бөлімде беріледі.`);
  };

  const openSourceUrl = () => {
    Linking.openURL('https://www.gov.kz/memleket/entities/kyzylorda').catch(() =>
      Alert.alert('Қате', 'Сілтемені ашу мүмкін болмады.')
    );
  };

  const renderMetricCard = (metric: Metric, value: number) => (
    <TouchableOpacity
      key={metric.label}
      style={[
        styles.metricCard,
        { backgroundColor: theme.card, borderColor },
        shadows.small,
      ]}
      onPress={() => handleMetricPress(metric.label)}
      activeOpacity={0.7}
    >
      <View style={styles.metricHeader}>
        <IconSymbol name={metric.icon as any} size={24} color={metric.color} />
        <Text style={[styles.metricLabel, { color: theme.text }]}>{metric.label}</Text>
      </View>
      <View style={styles.metricValueRow}>
        <AnimatedNumber value={value} style={[styles.metricValue, { color: theme.text }]} />
        <Text style={[styles.metricUnit, { color: theme.secondary }]}>{metric.unit}</Text>
      </View>
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { width: `${value}%`, backgroundColor: metric.color }]} />
      </View>
      <Text style={[styles.metricDescription, { color: theme.secondary }]}>
        {value > 70 ? 'Қалыпты' : value > 45 ? 'Орташа' : 'Төмен'}
      </Text>
    </TouchableOpacity>
  );

  const renderSectionCard = (section: Section) => (
    <Link href={section.route} key={section.id} asChild>
      <TouchableOpacity
        style={[
          styles.sectionCard,
          { backgroundColor: sectionCardBg, borderColor },
          shadows.medium,
        ]}
        activeOpacity={0.7}
      >
        <View style={[styles.sectionIconContainer, { backgroundColor: section.color + '20' }]}>
          <IconSymbol name={section.icon as any} size={32} color={section.color} />
        </View>
        <View style={styles.sectionTextContainer}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>{section.title}</Text>
          <Text style={[styles.sectionDescription, { color: theme.secondary }]}>
            {section.description}
          </Text>
        </View>
        <IconSymbol name="chevron.right" size={20} color={theme.secondary} />
      </TouchableOpacity>
    </Link>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.tint} />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          {/* Шапка */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <IconSymbol name="drop.fill" size={36} color={theme.water} />
              <Text style={[styles.appName, { color: theme.text }]}>AQUAENER</Text>
            </View>
            <Text style={[styles.description, { color: theme.secondary }]}>
              Қызылорда облысының су ресурстары мен энергетика жүйесінің жағдайын бақылау, талдау және тиімді пайдалану жолдары
            </Text>
          </View>

          {/* Метрики */}
          <View style={styles.metricsContainer}>
            <Text style={[styles.sectionHeader, { color: theme.text }]}>Бүгінгі көрсеткіштер</Text>
            <View style={styles.metricsRow}>
              {renderMetricCard(
                { label: 'Су деңгейі', unit: '%', color: theme.water, icon: 'drop.fill' },
                waterLevel
              )}
              {renderMetricCard(
                { label: 'Энергия жүктемесі', unit: '%', color: theme.energy, icon: 'bolt.fill' },
                energyLoad
              )}
            </View>
            <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
              <IconSymbol name="arrow.clockwise" size={16} color={theme.tint} />
              <Text style={[styles.refreshText, { color: theme.tint }]}>Жаңарту</Text>
            </TouchableOpacity>
          </View>

          {/* Разделы */}
          <View style={styles.sectionsContainer}>
            <Text style={[styles.sectionHeader, { color: theme.text }]}>Негізгі бөлімдер</Text>
            {sections.map(renderSectionCard)}
          </View>

          {/* Советы */}
          <View style={styles.tipsContainer}>
            <Text style={[styles.sectionHeader, { color: theme.text }]}>Пайдалы кеңестер</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tipsScroll}
            >
              {usefulTips.map((tip) => (
                <View
                  key={tip.id}
                  style={[
                    styles.horizontalTipCard,
                    { backgroundColor: theme.card, borderColor },
                    shadows.small,
                  ]}
                >
                  <Text style={styles.tipEmoji}>{tip.icon}</Text>
                  <Text style={[styles.horizontalTipTitle, { color: theme.text }]}>{tip.title}</Text>
                  <Text style={[styles.horizontalTipContent, { color: theme.secondary }]}>{tip.content}</Text>
                </View>
              ))}
            </ScrollView>
          </View>

          {/* Инфоблок */}
          <View style={[styles.infoBox, { backgroundColor: theme.card, borderColor }]}>
            <IconSymbol name="info.circle.fill" size={20} color={theme.info} />
            <View style={styles.infoContent}>
              <Text style={[styles.infoText, { color: theme.secondary }]}>
                Көрсетілген деректер үлгілік сипатта және нақты жағдайды көрсетпеуі мүмкін. Толық ақпарат алу үшін ресми көздерге жүгініңіз.
              </Text>
              <Text style={[styles.lastUpdated, { color: theme.secondary }]}>
                Соңғы жаңарту: {lastUpdated}
              </Text>
              <TouchableOpacity onPress={openSourceUrl} style={styles.sourceLink}>
                <Text style={[styles.sourceLinkText, { color: theme.info }]}>
                  Қызылорда облысы әкімдігінің сайты →
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxxl },
  header: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, paddingBottom: Spacing.md },
  headerTop: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs },
  appName: { fontSize: FontSizes.xxxl, fontWeight: FontWeights.bold, marginLeft: Spacing.sm, letterSpacing: 1 },
  description: { fontSize: FontSizes.sm, lineHeight: FontSizes.lg },
  metricsContainer: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.xl },
  sectionHeader: { fontSize: FontSizes.lg, fontWeight: FontWeights.semibold, marginBottom: Spacing.md },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.sm },
  metricCard: { flex: 1, padding: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1 },
  metricHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  metricLabel: { fontSize: FontSizes.sm, fontWeight: FontWeights.medium, marginLeft: Spacing.xs },
  metricValueRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: Spacing.sm },
  metricValue: { fontSize: FontSizes.xxxl, fontWeight: FontWeights.bold },
  metricUnit: { fontSize: FontSizes.sm, marginLeft: Spacing.xs },
  progressBarContainer: { height: 6, backgroundColor: '#E0E0E0', borderRadius: BorderRadius.xs, marginBottom: Spacing.xs, overflow: 'hidden' },
  progressBar: { height: '100%', borderRadius: BorderRadius.xs },
  metricDescription: { fontSize: FontSizes.xs, textAlign: 'right' },
  refreshButton: { alignSelf: 'flex-end', marginTop: Spacing.sm, paddingVertical: Spacing.xs, paddingHorizontal: Spacing.sm, flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  refreshText: { fontSize: FontSizes.sm, fontWeight: FontWeights.medium },
  sectionsContainer: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.xl },
  sectionCard: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, borderRadius: BorderRadius.lg, marginBottom: Spacing.sm, borderWidth: 1 },
  sectionIconContainer: { width: 56, height: 56, borderRadius: BorderRadius.round, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.md },
  sectionTextContainer: { flex: 1, marginRight: Spacing.sm },
  sectionTitle: { fontSize: FontSizes.md, fontWeight: FontWeights.semibold, marginBottom: Spacing.xs },
  sectionDescription: { fontSize: FontSizes.sm },
  tipsContainer: { marginBottom: Spacing.xl },
  tipsScroll: { paddingHorizontal: Spacing.lg, gap: Spacing.sm },
  horizontalTipCard: { width: width * 0.7, padding: Spacing.md, borderRadius: BorderRadius.lg, marginRight: Spacing.sm, borderWidth: 1 },
  tipEmoji: { fontSize: FontSizes.xxxl, marginBottom: Spacing.sm },
  horizontalTipTitle: { fontSize: FontSizes.md, fontWeight: FontWeights.semibold, marginBottom: Spacing.xs },
  horizontalTipContent: { fontSize: FontSizes.sm, lineHeight: FontSizes.lg },
  infoBox: { flexDirection: 'row', marginHorizontal: Spacing.lg, marginBottom: Spacing.md, padding: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1 },
  infoContent: { flex: 1, marginLeft: Spacing.sm },
  infoText: { fontSize: FontSizes.xs, lineHeight: FontSizes.md, marginBottom: Spacing.sm },
  lastUpdated: { fontSize: FontSizes.xs, lineHeight: FontSizes.md, marginBottom: Spacing.sm, fontStyle: 'italic' },
  sourceLink: { self: 'flex-start' },
  sourceLinkText: { fontSize: FontSizes.sm, fontWeight: FontWeights.medium, textDecorationLine: 'underline' },
});