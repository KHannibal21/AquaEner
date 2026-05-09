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
import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type CalculatorMode = 'water' | 'energy';

// Типы культур (без "Другое")
type CropType = 'rice' | 'vegetables' | 'melons' | 'alfalfa';

// Типы орошения
type IrrigationType = 'drip' | 'sprinkler' | 'surface';

// Типы ламп (старые и новые)
type LampType = 'incandescent' | 'cfl' | 'led';

export default function CalculatorScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const shadows = Shadows[colorScheme ?? 'light'];

  const [mode, setMode] = useState<CalculatorMode>('water');

  // ----- Состояния для водного калькулятора -----
  const [area, setArea] = useState('');                // га
  const [cropType, setCropType] = useState<CropType>('rice');
  const [irrigationType, setIrrigationType] = useState<IrrigationType>('drip');
  const [waterTariff, setWaterTariff] = useState(''); // тенге/м³
  const [seasonDays, setSeasonDays] = useState('90'); // дней вегетации
  const [waterResult, setWaterResult] = useState<{
    dailyVolume: number;
    dailyCost: number;
    seasonalCost: number;
  } | null>(null);

  // ----- Состояния для энергетического калькулятора -----
  const [lampsCount, setLampsCount] = useState('');
  const [oldLampType, setOldLampType] = useState<LampType>('incandescent');
  const [oldLampPower, setOldLampPower] = useState('60');   // Вт (по умолчанию для накаливания)
  const [newLampType, setNewLampType] = useState<LampType>('led');
  const [newLampPower, setNewLampPower] = useState('12');   // Вт (по умолчанию для LED)
  const [hoursPerDay, setHoursPerDay] = useState('5');
  const [energyTariff, setEnergyTariff] = useState('25');   // тенге/кВт·ч (примерно)
  const [periodDays, setPeriodDays] = useState('365');      // дней в году
  const [energyResult, setEnergyResult] = useState<{
    dailySavingKWh: number;
    dailySavingMoney: number;
    yearlySavingMoney: number;
  } | null>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  // Базовая суточная норма водопотребления для культур (м³/га в сутки) – приблизительные данные для Южного Казахстана
  const cropWaterNeed: Record<CropType, number> = {
    rice: 120,        // рис
    vegetables: 60,   // овощи
    melons: 50,       // бахчевые (арбузы, дыни)
    alfalfa: 70,      // люцерна
  };

  // Коэффициенты эффективности орошения (чем выше эффективность, тем меньше воды требуется)
  const irrigationEfficiency: Record<IrrigationType, number> = {
    drip: 0.9,        // капельное – потери минимальны, эффективность 90% (коэффициент 0.9 от нормы)
    sprinkler: 1.2,   // дождевание – потери выше, требуется больше воды
    surface: 1.5,     // поверхностный полив – наименее эффективен
  };

  // Предустановленные мощности для типов ламп (Вт)
  const lampDefaultPower: Record<LampType, number> = {
    incandescent: 60,
    cfl: 15,          // компактная люминесцентная
    led: 12,
  };

  // Локализация для культур
  const getCropLabel = (crop: CropType): string => {
    switch (crop) {
      case 'rice': return 'Күріш';
      case 'vegetables': return 'Көкөніс';
      case 'melons': return 'Бақша (қарбыз, қауын)';
      case 'alfalfa': return 'Жоңышқа';
    }
  };

  // Локализация для типов орошения
  const getIrrigationLabel = (irr: IrrigationType): string => {
    switch (irr) {
      case 'drip': return 'Тамызғы (тамшылатып)';
      case 'sprinkler': return 'Жаңбырлатып';
      case 'surface': return 'Беткі (арықпен)';
    }
  };

  // Локализация для типов ламп
  const getLampLabel = (lamp: LampType): string => {
    switch (lamp) {
      case 'incandescent': return 'Қыздыру шамы';
      case 'cfl': return 'Люминесцентті (үнемдегіш)';
      case 'led': return 'Жарықдиодты (LED)';
    }
  };

  const calculateWater = () => {
    const areaNum = parseFloat(area);
    if (isNaN(areaNum) || areaNum <= 0) {
      Alert.alert('Қате', 'Ауданды дұрыс енгізіңіз');
      return;
    }
    const tariff = parseFloat(waterTariff) || 0;
    const days = parseFloat(seasonDays) || 90;

    const baseNeed = cropWaterNeed[cropType];                 // м³/га/сутки
    const efficiency = irrigationEfficiency[irrigationType];   // коэффициент
    const dailyVolumePerHa = baseNeed * efficiency;           // м³/га/сутки с учётом типа полива
    const dailyVolume = areaNum * dailyVolumePerHa;           // м³/сутки
    const dailyCost = dailyVolume * tariff;
    const seasonalCost = dailyCost * days;

    setWaterResult({
      dailyVolume: Math.round(dailyVolume * 10) / 10,
      dailyCost: Math.round(dailyCost * 10) / 10,
      seasonalCost: Math.round(seasonalCost * 10) / 10,
    });
  };

  const calculateEnergy = () => {
    const count = parseFloat(lampsCount);
    const hours = parseFloat(hoursPerDay);
    const tariff = parseFloat(energyTariff) || 0;
    const days = parseFloat(periodDays) || 365;

    if ([count, hours].some(isNaN) || count <= 0 || hours <= 0) {
      Alert.alert('Қате', 'Шам саны мен жану сағатын дұрыс енгізіңіз');
      return;
    }

    const oldPower = parseFloat(oldLampPower);
    const newPower = parseFloat(newLampPower);
    if (isNaN(oldPower) || oldPower <= 0 || isNaN(newPower) || newPower <= 0) {
      Alert.alert('Қате', 'Қуат мәндерін дұрыс енгізіңіз');
      return;
    }

    if (newPower >= oldPower) {
      Alert.alert('Ескерту', 'Жаңа шамның қуаты ескіден аз болуы керек');
      return;
    }

    const oldDailyKWh = (count * oldPower * hours) / 1000;
    const newDailyKWh = (count * newPower * hours) / 1000;
    const dailySavingKWh = oldDailyKWh - newDailyKWh;
    const dailySavingMoney = dailySavingKWh * tariff;
    const yearlySavingMoney = dailySavingMoney * days;

    setEnergyResult({
      dailySavingKWh: Math.round(dailySavingKWh * 10) / 10,
      dailySavingMoney: Math.round(dailySavingMoney * 10) / 10,
      yearlySavingMoney: Math.round(yearlySavingMoney * 10) / 10,
    });
  };

  // При изменении типа старой лампы обновляем предустановленную мощность
  useEffect(() => {
    setOldLampPower(lampDefaultPower[oldLampType].toString());
  }, [oldLampType]);

  useEffect(() => {
    setNewLampPower(lampDefaultPower[newLampType].toString());
  }, [newLampType]);

  const renderWaterCalculator = () => (
    <View style={[styles.calculatorCard, { backgroundColor: theme.card }, shadows.small]}>
      <Text style={[styles.cardTitle, { color: theme.text }]}>Су қажеттілігін есептеу</Text>

      <Text style={[styles.label, { color: theme.secondary }]}>Аудан (га)</Text>
      <TextInput
        style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
        keyboardType="numeric"
        value={area}
        onChangeText={setArea}
        placeholder="Мысалы: 10"
        placeholderTextColor={theme.secondary}
      />

      <Text style={[styles.label, { color: theme.secondary }]}>Дақыл түрі</Text>
      <View style={styles.radioGroup}>
        {(['rice', 'vegetables', 'melons', 'alfalfa'] as CropType[]).map((crop) => (
          <TouchableOpacity
            key={crop}
            style={[styles.radioItem, { borderColor: cropType === crop ? theme.tint : 'transparent' }]}
            onPress={() => setCropType(crop)}
          >
            <View style={[styles.radioOuter, { borderColor: cropType === crop ? theme.tint : theme.secondary }]}>
              {cropType === crop && <View style={[styles.radioInner, { backgroundColor: theme.tint }]} />}
            </View>
            <Text style={[styles.radioLabel, { color: theme.text }]}>{getCropLabel(crop)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.label, { color: theme.secondary }]}>Суару тәсілі</Text>
      <View style={styles.radioGroup}>
        {(['drip', 'sprinkler', 'surface'] as IrrigationType[]).map((irr) => (
          <TouchableOpacity
            key={irr}
            style={[styles.radioItem, { borderColor: irrigationType === irr ? theme.tint : 'transparent' }]}
            onPress={() => setIrrigationType(irr)}
          >
            <View style={[styles.radioOuter, { borderColor: irrigationType === irr ? theme.tint : theme.secondary }]}>
              {irrigationType === irr && <View style={[styles.radioInner, { backgroundColor: theme.tint }]} />}
            </View>
            <Text style={[styles.radioLabel, { color: theme.text }]}>{getIrrigationLabel(irr)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.label, { color: theme.secondary }]}>Су бағасы (теңге/м³) – енгізу міндетті емес</Text>
      <TextInput
        style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
        keyboardType="numeric"
        value={waterTariff}
        onChangeText={setWaterTariff}
        placeholder="Мысалы: 50"
        placeholderTextColor={theme.secondary}
      />

      <Text style={[styles.label, { color: theme.secondary }]}>Вегетация кезеңі (күн) – әдепкі 90</Text>
      <TextInput
        style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
        keyboardType="numeric"
        value={seasonDays}
        onChangeText={setSeasonDays}
        placeholder="90"
        placeholderTextColor={theme.secondary}
      />

      <TouchableOpacity style={[styles.calculateButton, { backgroundColor: theme.water }]} onPress={calculateWater}>
        <Text style={styles.calculateButtonText}>Есептеу</Text>
      </TouchableOpacity>

      {waterResult !== null && (
        <View style={[styles.resultBox, { backgroundColor: theme.background }]}>
          <Text style={[styles.resultLabel, { color: theme.text }]}>Тәуліктік су қажеттілігі:</Text>
          <Text style={[styles.resultValue, { color: theme.water }]}>{waterResult.dailyVolume} м³</Text>

          <Text style={[styles.resultLabel, { color: theme.text, marginTop: Spacing.sm }]}>
            Тәуліктік шығын (баға бойынша):
          </Text>
          <Text style={[styles.resultValue, { color: theme.water }]}>{waterResult.dailyCost} теңге</Text>

          <Text style={[styles.resultLabel, { color: theme.text, marginTop: Spacing.sm }]}>
            Маусымдық шығын ({seasonDays} күн):
          </Text>
          <Text style={[styles.resultValue, { color: theme.water }]}>{waterResult.seasonalCost} теңге</Text>
        </View>
      )}
    </View>
  );

  const renderEnergyCalculator = () => (
    <View style={[styles.calculatorCard, { backgroundColor: theme.card }, shadows.small]}>
      <Text style={[styles.cardTitle, { color: theme.text }]}>Энергия үнемдеуді есептеу</Text>

      <Text style={[styles.label, { color: theme.secondary }]}>Шамдар саны (дана)</Text>
      <TextInput
        style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
        keyboardType="numeric"
        value={lampsCount}
        onChangeText={setLampsCount}
        placeholder="Мысалы: 10"
        placeholderTextColor={theme.secondary}
      />

      <Text style={[styles.label, { color: theme.secondary }]}>Ескі шам түрі</Text>
      <View style={styles.radioGroup}>
        {(['incandescent', 'cfl', 'led'] as LampType[]).map((lamp) => (
          <TouchableOpacity
            key={lamp}
            style={[styles.radioItem, { borderColor: oldLampType === lamp ? theme.tint : 'transparent' }]}
            onPress={() => setOldLampType(lamp)}
          >
            <View style={[styles.radioOuter, { borderColor: oldLampType === lamp ? theme.tint : theme.secondary }]}>
              {oldLampType === lamp && <View style={[styles.radioInner, { backgroundColor: theme.tint }]} />}
            </View>
            <Text style={[styles.radioLabel, { color: theme.text }]}>{getLampLabel(lamp)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.label, { color: theme.secondary }]}>Ескі шам қуаты (Вт) – өзгертуге болады</Text>
      <TextInput
        style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
        keyboardType="numeric"
        value={oldLampPower}
        onChangeText={setOldLampPower}
        placeholder="Мысалы: 60"
        placeholderTextColor={theme.secondary}
      />

      <Text style={[styles.label, { color: theme.secondary }]}>Жаңа шам түрі</Text>
      <View style={styles.radioGroup}>
        {(['cfl', 'led'] as LampType[]).map((lamp) => (
          <TouchableOpacity
            key={lamp}
            style={[styles.radioItem, { borderColor: newLampType === lamp ? theme.tint : 'transparent' }]}
            onPress={() => setNewLampType(lamp)}
          >
            <View style={[styles.radioOuter, { borderColor: newLampType === lamp ? theme.tint : theme.secondary }]}>
              {newLampType === lamp && <View style={[styles.radioInner, { backgroundColor: theme.tint }]} />}
            </View>
            <Text style={[styles.radioLabel, { color: theme.text }]}>{getLampLabel(lamp)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.label, { color: theme.secondary }]}>Жаңа шам қуаты (Вт) – өзгертуге болады</Text>
      <TextInput
        style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
        keyboardType="numeric"
        value={newLampPower}
        onChangeText={setNewLampPower}
        placeholder="Мысалы: 12"
        placeholderTextColor={theme.secondary}
      />

      <Text style={[styles.label, { color: theme.secondary }]}>Тәулігіне жану сағаты</Text>
      <TextInput
        style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
        keyboardType="numeric"
        value={hoursPerDay}
        onChangeText={setHoursPerDay}
        placeholder="Мысалы: 5"
        placeholderTextColor={theme.secondary}
      />

      <Text style={[styles.label, { color: theme.secondary }]}>Электр бағасы (теңге/кВт·ч) – әдепкі 25</Text>
      <TextInput
        style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
        keyboardType="numeric"
        value={energyTariff}
        onChangeText={setEnergyTariff}
        placeholder="25"
        placeholderTextColor={theme.secondary}
      />

      <Text style={[styles.label, { color: theme.secondary }]}>Есептеу кезеңі (күн) – әдепкі 365</Text>
      <TextInput
        style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
        keyboardType="numeric"
        value={periodDays}
        onChangeText={setPeriodDays}
        placeholder="365"
        placeholderTextColor={theme.secondary}
      />

      <TouchableOpacity style={[styles.calculateButton, { backgroundColor: theme.energy }]} onPress={calculateEnergy}>
        <Text style={styles.calculateButtonText}>Есептеу</Text>
      </TouchableOpacity>

      {energyResult !== null && (
        <View style={[styles.resultBox, { backgroundColor: theme.background }]}>
          <Text style={[styles.resultLabel, { color: theme.text }]}>Тәуліктік үнемдеу (электр):</Text>
          <Text style={[styles.resultValue, { color: theme.energy }]}>{energyResult.dailySavingKWh} кВт·ч</Text>

          <Text style={[styles.resultLabel, { color: theme.text, marginTop: Spacing.sm }]}>
            Тәуліктік үнемдеу (ақша):
          </Text>
          <Text style={[styles.resultValue, { color: theme.energy }]}>{energyResult.dailySavingMoney} теңге</Text>

          <Text style={[styles.resultLabel, { color: theme.text, marginTop: Spacing.sm }]}>
            Жылдық үнемдеу ({periodDays} күн):
          </Text>
          <Text style={[styles.resultValue, { color: theme.energy }]}>{energyResult.yearlySavingMoney} теңге</Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Заголовок */}
            <View style={styles.header}>
              <Text style={[styles.title, { color: theme.text }]}>Калькулятор</Text>
              <Text style={[styles.subtitle, { color: theme.secondary }]}>
                Су қажеттілігі және энергия үнемдеу
              </Text>
            </View>

            {/* Переключатель режимов */}
            <View style={[styles.modeSwitcher, { backgroundColor: theme.card }]}>
              <TouchableOpacity
                style={[
                  styles.modeButton,
                  mode === 'water' && { backgroundColor: theme.water + '20' },
                ]}
                onPress={() => setMode('water')}
              >
                <IconSymbol name="drop.fill" size={24} color={mode === 'water' ? theme.water : theme.secondary} />
                <Text style={[styles.modeText, { color: mode === 'water' ? theme.water : theme.secondary }]}>
                  Су
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modeButton,
                  mode === 'energy' && { backgroundColor: theme.energy + '20' },
                ]}
                onPress={() => setMode('energy')}
              >
                <IconSymbol name="bolt.fill" size={24} color={mode === 'energy' ? theme.energy : theme.secondary} />
                <Text style={[styles.modeText, { color: mode === 'energy' ? theme.energy : theme.secondary }]}>
                  Энергия
                </Text>
              </TouchableOpacity>
            </View>

            {/* Активный калькулятор */}
            {mode === 'water' ? renderWaterCalculator() : renderEnergyCalculator()}

            {/* Дисклеймер */}
            <View style={[styles.infoBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <IconSymbol name="info.circle.fill" size={20} color={theme.info} />
              <Text style={[styles.infoText, { color: theme.secondary }]}>
                Есептеулер шамамен алынған және нақты жағдайға байланысты өзгеруі мүмкін.
              </Text>
            </View>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxxl },
  header: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, paddingBottom: Spacing.sm },
  title: { fontSize: FontSizes.xxxl, fontWeight: FontWeights.bold, marginBottom: Spacing.xs },
  subtitle: { fontSize: FontSizes.sm, lineHeight: FontSizes.lg },
  modeSwitcher: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xs,
    ...Shadows.light.small,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    gap: Spacing.xs,
  },
  modeText: { fontSize: FontSizes.md, fontWeight: FontWeights.medium },
  calculatorCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  cardTitle: { fontSize: FontSizes.lg, fontWeight: FontWeights.semibold, marginBottom: Spacing.md },
  label: { fontSize: FontSizes.sm, marginBottom: Spacing.xs },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    fontSize: FontSizes.md,
    marginBottom: Spacing.md,
  },
  radioGroup: { marginBottom: Spacing.md },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  radioLabel: { fontSize: FontSizes.md },
  calculateButton: {
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  calculateButtonText: { color: '#fff', fontSize: FontSizes.md, fontWeight: FontWeights.semibold },
  resultBox: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  resultLabel: { fontSize: FontSizes.sm },
  resultValue: { fontSize: FontSizes.xxxl, fontWeight: FontWeights.bold },
  resultSubValue: { fontSize: FontSizes.sm },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.lg,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  infoText: { flex: 1, fontSize: FontSizes.xs, marginLeft: Spacing.sm, lineHeight: FontSizes.md },
});