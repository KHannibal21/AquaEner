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
  Linking,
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
type Category = 'water' | 'energy' | 'safety' | 'eco' | 'tech';

interface Article {
  id: string;
  title: string;
  category: Category;
  summary: string;
  content: string;          // полный текст
  icon: string;
  date: string;             // дата публикации (или обновления)
  readTime: number;         // минуты
  source?: string;          // источник информации
}

// Реалистичные статьи (основаны на реальных рекомендациях)
const articlesData: Article[] = [
  {
    id: '1',
    title: 'Суды қалай үнемдеуге болады?',
    category: 'water',
    summary: 'Тұрмыста суды үнемдеудің 10 қарапайым әдісі',
    content: 'Суды үнемдеу – әркімнің қолынан келетін іс. Міне, тиімді әдістер:\n\n1. Ағып тұрған шүмектерді жөндеңіз. Тіпті шамалы тамшылау тәулігіне 20 литр суды ысырап етеді.\n2. Тіс тазалау кезінде шүмекті жабыңыз. Бұл минутына 5-10 литр суды үнемдейді.\n3. Ыдысты қолмен емес, ыдыс жуғыш машинамен жуыңыз. Ол суды 3 есе аз жұмсайды.\n4. Кір жуғыш машинаны толық жүктегенде іске қосыңыз.\n5. Душ қабылдауды 5-7 минутпен шектеңіз. Ваннаға қарағанда душ 3-4 есе үнемді.\n6. Бақшаны таңертең ерте немесе кешке суарыңыз – булану аз болады.\n7. Жаңбыр суын жинау үшін ыдыстар қойыңыз.\n8. Көлікті шлангпен емес, шелекпен жуыңыз.\n9. Су үнемдейтін араластырғыштар мен душ крандарын орнатыңыз.\n10. Балаларға суды үнемдеуді үйретіңіз.\n\nОсы қарапайым ережелерді сақтау арқылы сіз айына 2-3 мың литр суды үнемдей аласыз.',
    icon: 'drop.fill',
    date: '2025-01-15',
    readTime: 5,
    source: 'ҚР Экология министрлігі',
  },
  {
    id: '2',
    title: 'Энергия тиімділігін арттыру жолдары',
    category: 'energy',
    summary: 'Үйде электр энергиясын тұтынуды азайту бойынша кеңестер',
    content: 'Электр энергиясын үнемдеу – бюджетті үнемдеу және қоршаған ортаны қорғау. Негізгі әдістер:\n\n• Жарықдиодты (LED) шамдарға ауысыңыз. Олар қыздыру шамдарына қарағанда 80% аз энергия тұтынады.\n• Күту режиміндегі құрылғыларды желіден ажыратыңыз. Теледидар, компьютер, зарядтағыштар тоқты тұтына береді.\n• Энергия тиімділігі жоғары (A++, A+++) тұрмыстық техниканы таңдаңыз.\n• Тоңазытқышты жылу көздерінен алыс қойып, есігін тығыз жабыңыз.\n• Кірді төмен температурада (30-40°C) жуыңыз.\n• Үйді жылытқанда терезелер мен есіктердің жылу оқшаулауын тексеріңіз.\n• Күн батареяларын орнату мүмкіндігін қарастырыңыз.\n\nОсы шаралар электр төлеміңізді 30-50% азайтады.',
    icon: 'bolt.fill',
    date: '2025-02-10',
    readTime: 6,
    source: 'ҚР Энергетика министрлігі',
  },
  {
    id: '3',
    title: 'Су тапшылығы кезінде әрекет ету',
    category: 'safety',
    summary: 'Қызылорда облысында су тапшылығы болған жағдайда не істеу керек',
    content: 'Су тапшылығы – ыстық климатты аймақтарда жиі кездесетін құбылыс. Егер су беру шектелсе немесе толық тоқтаса:\n\n1. Алдын ала су қорын жасаңыз – бір адамға кемінде 3 литр ауыз су және 20 литр техникалық су (ыдыс, гигиена).\n2. Суды дұрыс сақтаңыз: таза, жабық ыдыстарда, қараңғы және салқын жерде.\n3. Гигиенаны сақтау үшін дымқыл майлықтар мен антисептиктер қолданыңыз.\n4. Ауыз суды қайнатып ішіңіз (егер қауіптілігі белгілі болмаса).\n5. Су үнемдейтін режимге көшіңіз: ыдысты аз сумен жуу, душ қабылдамау, бетті дымқыл сүлгімен сүрту.\n6. Жергілікті әкімдік пен су қызметінің хабарламаларын қадағалаңыз.\n7. Авариялық жағдайда 101 немесе 112 нөміріне хабарласыңыз.\n\nСу тапшылығы кезінде сабыр сақтап, ұжымшылдық таныту маңызды.',
    icon: 'exclamationmark.triangle.fill',
    date: '2025-01-20',
    readTime: 4,
    source: 'ҚР Төтенше жағдайлар министрлігі',
  },
  {
    id: '4',
    title: 'Жаңартылатын энергия көздері',
    category: 'eco',
    summary: 'Күн және жел энергиясын пайдалану мүмкіндіктері',
    content: 'Қазақстанда жаңартылатын энергия көздері (ЖЭК) әлеуеті зор. Әсіресе Қызылорда облысы күн энергиясына бай.\n\n• Күн панельдері: жеке үйлерде шатырға орнату арқылы электр энергиясын өндіруге болады. Қуаты 5 кВт жүйе орташа отбасының қажетін өтей алады.\n• Күн коллекторлары: су жылыту үшін қолданылады, жазда 100% ыстық сумен қамтамасыз ете алады.\n• Шағын жел генераторлары: далалы аудандарда орнату тиімді.\n• Биогаз: мал шаруашылығы қалдықтарынан газ алу.\n\nМемлекет ЖЭК орнатуға субсидиялар мен жеңілдіктер ұсынады. Толық ақпаратты "Энергия үнемдеу" орталығынан алуға болады.',
    icon: 'leaf.fill',
    date: '2025-02-01',
    readTime: 5,
    source: 'ҚР Энергетика министрлігі',
  },
  {
    id: '5',
    title: 'Электр қауіпсіздігі ережелері',
    category: 'safety',
    summary: 'Тұрмыстағы электр құрылғыларын қауіпсіз пайдалану',
    content: 'Электр тогы – көмекші ғана емес, қауіп те көзі. Қарапайым ережелерді сақтаңыз:\n\n• Розеткаларды шамадан тыс жүктемеңіз (тройниктер мен ұзартқыштарды шектеулі қолданыңыз).\n• Сымдары тозған құрылғыларды пайдаланбаңыз.\n• Сумен байланыста болған құрылғыларды (шайнек, кір жуғыш машина) дұрыс жерге тұйықтаңыз.\n• Балалардың розеткаларға қол жеткізуін шектеңіз (тығындар салыңыз).\n• Электр құрылғыларын суық қолмен ұстамаңыз.\n• Ванна бөлмесінде шаш кептіргішті қолданбаңыз.\n• Жөндеу жұмыстарын мамандарға тапсырыңыз.\n\nЭлектр тогы соғуы кезінде жедел жәрдем шақырып, зардап шегушіні ток көзінен ажырату керек.',
    icon: 'powerplug.fill',
    date: '2025-01-05',
    readTime: 3,
    source: 'ҚР Төтенше жағдайлар министрлігі',
  },
  {
    id: '6',
    title: 'Суды қайта пайдалану жүйелері',
    category: 'water',
    summary: 'Жаңбыр суын жинау және ағынды суларды тазарту',
    content: 'Қайта пайдалану су тапшылығы жағдайында маңызды. Қарапайым жүйелер:\n\n• Жаңбыр суын жинау: шатырдан түскен суды цистерналарға жинап, бақша суаруға, көлік жууға қолдануға болады.\n• Сұр суды қайта пайдалану: қолжуғыш, душ, кір жуғыш машинадан шыққан суды (сұр су) фильтрлеп, дәретханада немесе бақшада пайдалану.\n• Ағынды суларды тазарту: жеке үйлерде шағын тазарту құрылғылары орнатып, техникалық су алуға болады.\n\nМұндай жүйелерді орнату бастапқыда шығынды, бірақ ұзақ мерзімде үнемді әрі экологиялық таза.',
    icon: 'arrow.clockwise',
    date: '2025-02-15',
    readTime: 7,
    source: 'Эко-Қызылорда',
  },
  {
    id: '7',
    title: 'Энергия үнемдейтін шамдар',
    category: 'energy',
    summary: 'Жарықдиодты және люминесцентті шамдардың артықшылықтары',
    content: 'Дәстүрлі қыздыру шамдары энергияның 95% жылуға айналдырады. Қазіргі заманғы шамдар:\n\n• Люминесцентті (үнемдегіш) шамдар: қыздыру шамдарына қарағанда 5 есе үнемді, қызмет мерзімі 10 есе ұзын. Құрамында сынап бар, сондықтан арнайы жою керек.\n• Жарықдиодты (LED) шамдар: ең үнемді (90% үнемдеу), қызмет мерзімі 25 есе ұзын. Жарық сапасы жоғары, құрамында зиянды заттар жоқ.\n• Талдау: LED шамдар қымбатырақ, бірақ тез ақталады. Мысалы, 10 Вт LED шам 60 Вт қыздыру шамын алмастырады, жылына 500 теңгеге дейін үнемдейді.\n\nШам таңдағанда жарық температурасына (жылы/суық) және цоколь түріне назар аударыңыз.',
    icon: 'lightbulb.fill',
    date: '2025-02-20',
    readTime: 4,
    source: 'Энергияүнемдеу.kz',
  },
  {
    id: '8',
    title: 'Су есептегіштерін орнату',
    category: 'water',
    summary: 'Су есептегіштері қалай көмектеседі және оларды дұрыс пайдалану',
    content: 'Су есептегіштері (счетчиктер) суды үнемдеуге ынталандырады және ағып кетуді анықтауға көмектеседі.\n\n• Артықшылықтары: нақты тұтынуға ғана төлейсіз, үнемдеуге ынта пайда болады, ағып кетуді байқайсыз (есептегіш тоқтамаса).\n• Орнату: мамандандырылған ұйымдар орнатады, міндетті түрде пломбаланады.\n• Тексеру: әр 4-6 жыл сайын тексеруден өткізу қажет (егер өзіңіз тексертпесеңіз, су құятын ұйым мәжбүрлей алады).\n• Есептегіш көрсеткіштерін ай сайын беріп тұрыңыз.\n• Егер есептегіш бұзылса, дереу су құятын ұйымға хабарлаңыз.\n\nСтатистика бойынша есептегіш орнатқаннан кейін су тұтыну 30-50% азаяды.',
    icon: 'chart.bar.fill',
    date: '2025-01-25',
    readTime: 4,
    source: 'Қызылорда су арнасы',
  },
];

// Цвета категорий
const categoryColors: Record<Category, string> = {
  water: '#4A90E2',
  energy: '#F5A623',
  safety: '#E74C3C',
  eco: '#27AE60',
  tech: '#8E44AD',
};

// Локализация категорий
const getCategoryLabel = (category: Category): string => {
  switch (category) {
    case 'water': return 'Су үнемдеу';
    case 'energy': return 'Энергия тиімділігі';
    case 'safety': return 'Қауіпсіздік';
    case 'eco': return 'Экология';
    case 'tech': return 'Технология';
  }
};

export default function EncyclopediaScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const shadows = Shadows[colorScheme ?? 'light'];

  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | Category>('all');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const filteredArticles = useMemo(() => {
    return articlesData.filter((article) => {
      const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            article.summary.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const openArticle = (article: Article) => {
    setSelectedArticle(article);
    setModalVisible(true);
  };

  const renderCategoryFilter = () => {
    const categories: { label: string; value: typeof selectedCategory; color?: string }[] = [
      { label: 'Барлығы', value: 'all', color: theme.secondary },
      { label: 'Су үнемдеу', value: 'water', color: categoryColors.water },
      { label: 'Энергия', value: 'energy', color: categoryColors.energy },
      { label: 'Қауіпсіздік', value: 'safety', color: categoryColors.safety },
      { label: 'Экология', value: 'eco', color: categoryColors.eco },
      { label: 'Технология', value: 'tech', color: categoryColors.tech },
    ];

    return (
      <View style={styles.filterContainer}>
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.value;
          const baseColor = cat.color ?? theme.tint;
          return (
            <TouchableOpacity
              key={cat.value}
              style={[
                styles.filterChip,
                {
                  backgroundColor: isActive ? baseColor : 'transparent',
                  borderColor: baseColor,
                },
              ]}
              onPress={() => setSelectedCategory(cat.value)}
            >
              <Text style={[styles.filterChipText, { color: isActive ? '#fff' : baseColor }]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  const renderArticleItem = ({ item }: { item: Article }) => {
    const categoryColor = categoryColors[item.category];
    return (
      <TouchableOpacity
        style={[
          styles.articleCard,
          { backgroundColor: theme.card, borderColor: theme.border },
          shadows.small,
        ]}
        onPress={() => openArticle(item)}
        activeOpacity={0.7}
      >
        <View style={styles.articleLeft}>
          <View style={[styles.iconContainer, { backgroundColor: categoryColor + '20' }]}>
            <IconSymbol name={item.icon as any} size={28} color={categoryColor} />
          </View>
        </View>
        <View style={styles.articleContent}>
          <View style={styles.articleHeader}>
            <Text style={[styles.articleTitle, { color: theme.text }]} numberOfLines={1}>
              {item.title}
            </Text>
            <View style={[styles.categoryBadge, { backgroundColor: categoryColor + '20' }]}>
              <Text style={[styles.categoryText, { color: categoryColor }]}>
                {getCategoryLabel(item.category)}
              </Text>
            </View>
          </View>
          <Text style={[styles.articleSummary, { color: theme.secondary }]} numberOfLines={2}>
            {item.summary}
          </Text>
          <View style={styles.articleFooter}>
            <Text style={[styles.readTime, { color: theme.secondary }]}>
              <IconSymbol name="clock.fill" size={14} color={theme.secondary} /> {item.readTime} мин
            </Text>
            <Text style={[styles.articleDate, { color: theme.secondary }]}>
              {item.date}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderModal = () => {
    if (!selectedArticle) return null;
    const article = selectedArticle;
    const categoryColor = categoryColors[article.category];

    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            {/* Заголовок */}
            <View style={styles.modalHeader}>
              <View style={[styles.modalIconContainer, { backgroundColor: categoryColor + '20' }]}>
                <IconSymbol name={article.icon as any} size={40} color={categoryColor} />
              </View>
              <View style={styles.modalTitleContainer}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>{article.title}</Text>
                <View style={[styles.modalCategoryBadge, { backgroundColor: categoryColor + '20' }]}>
                  <Text style={[styles.modalCategoryText, { color: categoryColor }]}>
                    {getCategoryLabel(article.category)}
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalCloseButton}>
                <IconSymbol name="xmark.circle.fill" size={28} color={theme.secondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* Метаданные */}
              <View style={styles.modalMetaRow}>
                <View style={styles.modalMetaItem}>
                  <IconSymbol name="calendar" size={16} color={theme.secondary} />
                  <Text style={[styles.modalMetaText, { color: theme.secondary }]}>
                    {article.date}
                  </Text>
                </View>
                <View style={styles.modalMetaItem}>
                  <IconSymbol name="clock.fill" size={16} color={theme.secondary} />
                  <Text style={[styles.modalMetaText, { color: theme.secondary }]}>
                    {article.readTime} мин
                  </Text>
                </View>
                {article.source && (
                  <View style={styles.modalMetaItem}>
                    <IconSymbol name="link" size={16} color={theme.secondary} />
                    <Text style={[styles.modalMetaText, { color: theme.secondary }]}>
                      {article.source}
                    </Text>
                  </View>
                )}
              </View>

              {/* Краткое описание (жирным) */}
              <Text style={[styles.modalSummary, { color: theme.text }]}>
                {article.summary}
              </Text>

              {/* Полный текст */}
              <View style={styles.modalSection}>
                <Text style={[styles.modalContentText, { color: theme.secondary }]}>
                  {article.content}
                </Text>
              </View>

              {/* Ссылка на источник (если есть URL) */}
              {article.source && (
                <TouchableOpacity
                  style={styles.modalSourceLink}
                  onPress={() => Linking.openURL('https://www.gov.kz')}
                >
                  <Text style={[styles.modalSourceLinkText, { color: theme.info }]}>
                    Дереккөзге өту →
                  </Text>
                </TouchableOpacity>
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
          <Text style={[styles.title, { color: theme.text }]}>Нұсқаулық</Text>
          <Text style={[styles.subtitle, { color: theme.secondary }]}>
            Пайдалы кеңестер, мақалалар және нұсқаулықтар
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

        {/* Фильтр по категориям */}
        {renderCategoryFilter()}

        {/* Список статей */}
        <FlatList
          data={filteredArticles}
          renderItem={renderArticleItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.tint} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <IconSymbol name="book.closed" size={48} color={theme.secondary} />
              <Text style={[styles.emptyText, { color: theme.secondary }]}>
                Мақалалар табылмады
              </Text>
            </View>
          }
        />

        {/* Модальное окно */}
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
  articleCard: {
    flexDirection: 'row',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
    borderWidth: 1,
  },
  articleLeft: { marginRight: Spacing.md },
  iconContainer: { width: 50, height: 50, borderRadius: BorderRadius.round, justifyContent: 'center', alignItems: 'center' },
  articleContent: { flex: 1 },
  articleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
  articleTitle: { fontSize: FontSizes.md, fontWeight: FontWeights.semibold, flex: 1, marginRight: Spacing.sm },
  categoryBadge: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm },
  categoryText: { fontSize: FontSizes.xs, fontWeight: FontWeights.medium },
  articleSummary: { fontSize: FontSizes.sm, lineHeight: FontSizes.lg, marginBottom: Spacing.xs },
  articleFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  readTime: { fontSize: FontSizes.xs, flexDirection: 'row', alignItems: 'center' },
  articleDate: { fontSize: FontSizes.xs },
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
  modalCategoryBadge: { alignSelf: 'flex-start', paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm },
  modalCategoryText: { fontSize: FontSizes.sm, fontWeight: FontWeights.medium },
  modalCloseButton: { padding: Spacing.xs },
  modalBody: { maxHeight: height * 0.5 },
  modalMetaRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: Spacing.md, gap: Spacing.md },
  modalMetaItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  modalMetaText: { fontSize: FontSizes.xs },
  modalSummary: { fontSize: FontSizes.md, fontWeight: FontWeights.semibold, marginBottom: Spacing.md, lineHeight: FontSizes.lg },
  modalSection: { marginBottom: Spacing.md },
  modalContentText: { fontSize: FontSizes.sm, lineHeight: FontSizes.lg * 1.5 },
  modalSourceLink: { marginBottom: Spacing.md, alignSelf: 'flex-start' },
  modalSourceLinkText: { fontSize: FontSizes.sm, textDecorationLine: 'underline' },
  modalCloseButtonLarge: {
    marginTop: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  modalCloseButtonText: { fontSize: FontSizes.md, fontWeight: FontWeights.semibold },
});