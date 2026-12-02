import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { getLeadingTemperaments, questions, temperaments, tieBreaker } from './quiz.mjs';

const colors = {
  background: '#F5F4EA',
  text: '#17382D',
  muted: '#486255',
  border: '#D9DED1',
  white: '#FFFFFF',
  accent: '#DAEE9F',
  accentPressed: '#CBE480',
};

const answerLetters = ['А', 'Б', 'В', 'Г'];

function PrimaryButton({ label, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
    >
      <Text style={styles.primaryLabel}>{label}</Text>
    </Pressable>
  );
}

function HomeScreen({ onStart }) {
  return (
    <>
      <View style={styles.hero}>
        <View style={styles.heroCircle} />
        <Text accessibilityRole="header" style={styles.heroTitle}>
          Який у тебе темперамент?
        </Text>
        <Text style={styles.heroDescription}>
          Обери, як ти зазвичай поводишся в різних ситуаціях, і дізнайся, який тип тобі ближчий.
        </Text>
      </View>
      <View style={styles.typeList}>
        {Object.values(temperaments).map(({ name, color }) => (
          <View key={name} style={styles.typeItem}>
            <View style={[styles.typeDot, { backgroundColor: color }]} />
            <Text style={styles.typeName}>{name}</Text>
          </View>
        ))}
      </View>
      <PrimaryButton label="Старт" onPress={onStart} />
    </>
  );
}

function QuestionScreen({ index, leaders, onAnswer, onExit }) {
  const isTieBreaker = index === questions.length;
  const question = isTieBreaker ? tieBreaker : questions[index];
  const answers = isTieBreaker
    ? question.answers.filter(({ type }) => leaders.includes(type))
    : question.answers;
  const stepLabel = isTieBreaker
    ? 'Додаткове запитання'
    : `Запитання ${index + 1} із ${questions.length}`;

  return (
    <>
      <Text style={styles.eyebrow}>{stepLabel}</Text>
      <View style={styles.progress} accessible={false}>
        {questions.map(({ prompt }, segment) => (
          <View
            key={prompt}
            style={[styles.segment, segment <= index && styles.activeSegment]}
          />
        ))}
      </View>
      <Text accessibilityRole="header" style={styles.questionTitle}>
        {question.prompt}
      </Text>
      <View style={styles.answerList}>
        {answers.map(({ type, text }, position) => (
          <Pressable
            key={type}
            accessibilityRole="button"
            accessibilityLabel={text}
            onPress={() => onAnswer(type)}
            style={({ pressed }) => [styles.answer, pressed && styles.answerPressed]}
          >
            <View style={styles.answerLetter}>
              <Text style={styles.answerLetterText}>{answerLetters[position]}</Text>
            </View>
            <Text style={styles.answerText}>{text}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable accessibilityRole="button" onPress={onExit} style={styles.exitButton}>
        <Text style={styles.exitLabel}>Вийти з тесту</Text>
      </Pressable>
    </>
  );
}

function ResultScreen({ result, onRestart }) {
  return (
    <>
      <View style={[styles.resultCard, { backgroundColor: result.color }]}>
        <Text style={styles.eyebrow}>Результат тесту</Text>
        <Text accessibilityRole="header" style={styles.resultTitle}>{result.name}</Text>
        <Text style={styles.resultDescription}>{result.description}</Text>
      </View>
      <PrimaryButton label="Пройти ще раз" onPress={onRestart} />
    </>
  );
}

export default function App() {
  const [answers, setAnswers] = useState(null);
  const questionIndex = answers?.length ?? 0;
  const leaders = questionIndex >= questions.length ? getLeadingTemperaments(answers) : [];
  const result = leaders.length === 1 ? temperaments[leaders[0]] : null;

  function selectAnswer(type) {
    setAnswers((previous) => (
      previous?.length === questionIndex ? [...previous, type] : previous
    ));
  }

  function confirmExit() {
    const title = 'Вийти з тесту?';
    const message = 'Відповіді буде скинуто.';
    const goHome = () => setAnswers(null);

    if (Platform.OS === 'web') {
      if (window.confirm(`${title}\n${message}`)) {
        goHome();
      }
      return;
    }

    Alert.alert(title, message, [
      { text: 'Продовжити', style: 'cancel' },
      { text: 'Вийти', style: 'destructive', onPress: goHome },
    ]);
  }

  let page;
  let pageKey;

  if (answers === null) {
    pageKey = 'home';
    page = <HomeScreen onStart={() => setAnswers([])} />;
  } else if (result) {
    pageKey = 'result';
    page = <ResultScreen result={result} onRestart={() => setAnswers([])} />;
  } else {
    pageKey = questionIndex;
    page = (
      <QuestionScreen
        index={questionIndex}
        leaders={leaders}
        onAnswer={selectAnswer}
        onExit={confirmExit}
      />
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        <ScrollView key={pageKey} contentContainerStyle={styles.scrollContent}>
          <View style={styles.content}>{page}</View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 26,
  },
  content: {
    width: '100%',
    maxWidth: 460,
    gap: 18,
  },
  hero: {
    backgroundColor: colors.text,
    borderRadius: 26,
    overflow: 'hidden',
    paddingHorizontal: 24,
    paddingTop: 54,
    paddingBottom: 26,
    gap: 14,
  },
  heroCircle: {
    position: 'absolute',
    top: -56,
    right: -42,
    width: 162,
    height: 162,
    borderRadius: 81,
    borderWidth: 22,
    borderColor: '#315343',
  },
  heroTitle: {
    color: colors.white,
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1.5,
  },
  heroDescription: {
    color: '#E2EDDF',
    fontSize: 16,
    lineHeight: 24,
  },
  typeList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeItem: {
    flexBasis: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.white,
  },
  typeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  typeName: {
    flexShrink: 1,
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  primaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.accent,
  },
  primaryButtonPressed: {
    backgroundColor: colors.accentPressed,
  },
  primaryLabel: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  eyebrow: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.65,
    textTransform: 'uppercase',
  },
  progress: {
    flexDirection: 'row',
    gap: 5,
  },
  segment: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  activeSegment: {
    backgroundColor: '#4D7C5A',
  },
  questionTitle: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  answerList: {
    gap: 9,
  },
  answer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.white,
  },
  answerPressed: {
    backgroundColor: colors.accent,
    borderColor: '#63835C',
  },
  answerLetter: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 32,
    minHeight: 32,
    paddingHorizontal: 6,
    borderRadius: 8,
    backgroundColor: '#EBF0E5',
  },
  answerLetterText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  answerText: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    lineHeight: 22,
  },
  exitButton: {
    alignSelf: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 12,
  },
  exitLabel: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  resultCard: {
    paddingHorizontal: 24,
    paddingVertical: 34,
    borderRadius: 26,
    gap: 14,
  },
  resultTitle: {
    color: colors.text,
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1,
  },
  resultDescription: {
    color: colors.text,
    fontSize: 17,
    lineHeight: 26,
  },
});
