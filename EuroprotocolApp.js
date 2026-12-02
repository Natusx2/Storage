import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';

const Stack = createStackNavigator();
const emptyEvent = { date: '', time: '' };
const emptyParticipants = Array.from({ length: 2 }, () => ({ name: '', birthDate: '', plate: '', phone: '' }));

const conditions = [
  'Сталося зіткнення лише двох транспортних засобів.',
  'Ніхто не травмувався й не загинув.',
  'Пошкоджено лише транспортні засоби.',
  'Обидва транспортні засоби застраховані.',
  'Водії згодні щодо обставин ДТП.',
  'У водіїв немає ознак сп’яніння чи впливу ліків, що знижують увагу та швидкість реакції.',
];

const participantFields = [
  { key: 'name', label: 'ПІБ', placeholder: 'Прізвище, ім’я, по батькові' },
  { key: 'birthDate', label: 'Дата народження', placeholder: 'РРРР-ММ-ДД' },
  { key: 'plate', label: 'Номер авто', placeholder: 'АА 0000 АА' },
  { key: 'phone', label: 'Телефон', placeholder: '+380', keyboardType: 'phone-pad' },
];

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) return false;

  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function Screen({ children, home = false }) {
  return (
    <SafeAreaView style={styles.fill} edges={home ? ['top', 'bottom', 'left', 'right'] : ['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.content, home && styles.home]}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

function PrimaryButton({ title, onPress, disabled = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, disabled && styles.disabledButton]}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

function Field({ label, participant, multiline, ...inputProps }) {
  const accessibilityLabel = participant ? `${label}, учасник ${participant}` : label;

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        accessibilityLabel={accessibilityLabel}
        multiline={multiline}
        placeholderTextColor="#626F7E"
        style={[styles.input, multiline && styles.multiline]}
      />
    </View>
  );
}

function HomeScreen({ navigation, onStart }) {
  return (
    <Screen home>
      <Text accessibilityRole="header" style={styles.title}>Європротокол</Text>
      <Text style={styles.body}>Навчальна чернетка. Для заповнення використовуй вигадані дані.</Text>
      <PrimaryButton title="Оформити протокол" onPress={() => {
        onStart();
        navigation.navigate('Conditions');
      }} />
    </Screen>
  );
}

function ConditionsScreen({ navigation }) {
  const [checked, setChecked] = useState(() => conditions.map(() => false));

  return (
    <Screen>
      <Text style={styles.body}>Підтвердь кожну умову, щоб продовжити.</Text>
      <View style={styles.card}>
        {conditions.map((condition, index) => (
          <Pressable
            key={condition}
            accessibilityRole="checkbox"
            accessibilityLabel={condition}
            aria-checked={checked[index]}
            onPress={() => setChecked((previous) => previous.map((item, position) => position === index ? !item : item))}
            style={styles.checkRow}
          >
            <View style={[styles.checkbox, checked[index] && styles.checked]}>
              {checked[index] && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.checkLabel}>{condition}</Text>
          </Pressable>
        ))}
      </View>
      <PrimaryButton title="Далі" disabled={!checked.every(Boolean)} onPress={() => navigation.navigate('Event')} />
    </Screen>
  );
}

function EventScreen({ navigation, event, onChange }) {
  const [error, setError] = useState('');

  function next() {
    if (!isValidDate(event.date.trim()) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(event.time.trim())) {
      setError('Введи дійсну дату (РРРР-ММ-ДД) і час (ГГ:ХХ).');
      return;
    }

    setError('');
    navigation.navigate('Participants');
  }

  return (
    <Screen>
      <View style={styles.card}>
        <Field label="Дата події" placeholder="РРРР-ММ-ДД" value={event.date} onChangeText={(value) => onChange('date', value)} />
        <Field label="Час події" placeholder="ГГ:ХХ" value={event.time} onChangeText={(value) => onChange('time', value)} />
      </View>
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <PrimaryButton title="Далі" onPress={next} />
    </Screen>
  );
}

function ParticipantsScreen({ navigation, participants, onChange }) {
  const [error, setError] = useState('');

  function next() {
    if (participants.some((person) => Object.values(person).some((value) => !value.trim()))) {
      setError('Заповни всі поля для обох учасників.');
      return;
    }

    if (participants.some((person) => !isValidDate(person.birthDate.trim()))) {
      setError('Перевір дати народження. Формат дати — РРРР-ММ-ДД.');
      return;
    }

    setError('');
    navigation.navigate('Location');
  }

  return (
    <Screen>
      {participants.map((person, index) => (
        <View key={index} style={styles.card}>
          <Text accessibilityRole="header" style={styles.heading}>Учасник {index + 1}</Text>
          {participantFields.map(({ key, label, placeholder, keyboardType }) => (
            <Field
              key={key}
              label={label}
              participant={index + 1}
              placeholder={placeholder}
              keyboardType={keyboardType}
              value={person[key]}
              onChangeText={(value) => onChange(index, key, value)}
            />
          ))}
        </View>
      ))}
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <PrimaryButton title="Далі" onPress={next} />
    </Screen>
  );
}

function LocationScreen({ navigation, location, onChange }) {
  const [finished, setFinished] = useState(false);

  if (finished) {
    return (
      <Screen>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.heading}>Навчальну чернетку заповнено</Text>
          <Text style={styles.body}>{location.trim()}</Text>
        </View>
        <PrimaryButton title="На головну" onPress={() => navigation.popToTop()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.card}>
        <Field label="Адреса або опис місця" placeholder="Місто, вулиця, номер будинку або орієнтир" value={location} onChangeText={onChange} multiline />
      </View>
      <PrimaryButton title="Завершити" disabled={!location.trim()} onPress={() => setFinished(true)} />
    </Screen>
  );
}

export default function EuroprotocolApp() {
  const [event, setEvent] = useState(emptyEvent);
  const [participants, setParticipants] = useState(emptyParticipants);
  const [location, setLocation] = useState('');

  function startDraft() {
    setEvent(emptyEvent);
    setParticipants(emptyParticipants);
    setLocation('');
  }

  function changeEvent(field, value) {
    setEvent((previous) => ({ ...previous, [field]: value }));
  }

  function changeParticipant(index, field, value) {
    setParticipants((previous) => previous.map((person, position) => position === index ? { ...person, [field]: value } : person));
  }

  return (
    <GestureHandlerRootView style={styles.fill}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <NavigationContainer documentTitle={{ formatter: (options) => options?.title ?? 'Європротокол' }}>
          <Stack.Navigator screenOptions={{ cardStyle: styles.background, headerBackAccessibilityLabel: 'Назад', headerBackTitle: 'Назад', headerTintColor: '#174673' }}>
            <Stack.Screen name="Home" options={{ title: 'Європротокол', headerShown: false }}>
              {(props) => <HomeScreen {...props} onStart={startDraft} />}
            </Stack.Screen>
            <Stack.Screen name="Conditions" component={ConditionsScreen} options={{ title: 'Умови оформлення' }} />
            <Stack.Screen name="Event" options={{ title: 'Дата та час події' }}>
              {(props) => <EventScreen {...props} event={event} onChange={changeEvent} />}
            </Stack.Screen>
            <Stack.Screen name="Participants" options={{ title: 'Учасники ДТП' }}>
              {(props) => <ParticipantsScreen {...props} participants={participants} onChange={changeParticipant} />}
            </Stack.Screen>
            <Stack.Screen name="Location" options={{ title: 'Місце події' }}>
              {(props) => <LocationScreen {...props} location={location} onChange={setLocation} />}
            </Stack.Screen>
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  background: { backgroundColor: '#F2F6FB' },
  scroll: { flexGrow: 1, alignItems: 'center', padding: 20 },
  content: { width: '100%', maxWidth: 500, gap: 16 },
  home: { flex: 1, justifyContent: 'center' },
  title: { color: '#122B43', fontSize: 36, fontWeight: '800' },
  heading: { color: '#122B43', fontSize: 20, fontWeight: '700' },
  body: { color: '#42536A', fontSize: 16, lineHeight: 24 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, gap: 12 },
  checkRow: { flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 12 },
  checkLabel: { flex: 1, color: '#122B43', fontSize: 15, lineHeight: 21 },
  checkbox: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: 5, borderColor: '#6B8195' },
  checked: { backgroundColor: '#174673', borderColor: '#174673' },
  checkmark: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  field: { gap: 6 },
  label: { color: '#122B43', fontSize: 15, fontWeight: '600' },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#A1AFBD', borderRadius: 8, paddingHorizontal: 12, color: '#122B43', fontSize: 16 },
  multiline: { minHeight: 104, paddingTop: 12, paddingBottom: 12, textAlignVertical: 'top' },
  error: { color: '#A22626', fontSize: 14 },
  button: { backgroundColor: '#174673', alignItems: 'center', justifyContent: 'center', minHeight: 48, padding: 12, borderRadius: 8 },
  disabledButton: { backgroundColor: '#687B8F' },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700', textAlign: 'center' },
});
