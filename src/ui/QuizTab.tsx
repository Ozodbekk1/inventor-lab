import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { QUIZ_BANK, QuizCategory } from '../core/quiz/quizBank';
import { THEME } from './theme';

const CATEGORIES: Array<'All' | QuizCategory> = [
  'All',
  'DC Basics',
  'Components',
  'Arduino & MCU',
  'Sensors',
  'Robotics',
  'Safety',
];

export const QuizTab: React.FC = () => {
  const [category, setCategory] = useState<'All' | QuizCategory>('All');
  const [index, setIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [streak, setStreak] = useState(0);

  const pool = useMemo(
    () =>
      category === 'All'
        ? QUIZ_BANK
        : QUIZ_BANK.filter((q) => q.category === category),
    [category],
  );

  const safeIdx = pool.length > 0 ? index % pool.length : 0;
  const current = pool[safeIdx]!;
  const answered = selectedIdx !== null;
  const isCorrect = answered && selectedIdx === current.correctIndex;

  const pickCategory = (cat: 'All' | QuizCategory) => {
    setCategory(cat);
    setIndex(0);
    setSelectedIdx(null);
  };

  const handleAnswer = (optIdx: number) => {
    if (answered) return;
    setSelectedIdx(optIdx);
    setAnsweredCount((n) => n + 1);
    if (optIdx === current.correctIndex) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    setSelectedIdx(null);
    setIndex((i) => (i + 1) % pool.length);
  };

  const handlePrev = () => {
    setSelectedIdx(null);
    setIndex((i) => (i - 1 + pool.length) % pool.length);
  };

  const diffColor =
    current.difficulty === 'easy'
      ? THEME.success
      : current.difficulty === 'medium'
        ? THEME.primary
        : THEME.warning;

  return (
    <View style={styles.wrap}>
      {/* Category Filter Strip + Score */}
      <View style={styles.topRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cats}
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => pickCategory(cat)}
                style={[styles.catChip, active && styles.catChipActive]}
              >
                <Text style={[styles.catText, active && styles.catTextActive]}>
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.scorePill}>
          <Ionicons name="checkmark-circle" size={13} color={THEME.success} />
          <Text style={styles.scoreText}>
            {score}/{answeredCount}
          </Text>
          {streak >= 2 && (
            <Text style={styles.streakText}>🔥 {streak}</Text>
          )}
        </View>
      </View>

      {/* Main Quiz Card */}
      <View style={styles.card}>
        <View style={[styles.stripe, { backgroundColor: diffColor }]} />
        <View style={styles.cardHeader}>
          <View style={styles.badgesRow}>
            <View style={styles.qNumBadge}>
              <Text style={styles.qNumText}>
                Q{safeIdx + 1} / {pool.length}
              </Text>
            </View>
            <View style={styles.catBadge}>
              <Text style={styles.catBadgeText}>{current.category.toUpperCase()}</Text>
            </View>
            <View style={[styles.diffBadge, { backgroundColor: `${diffColor}22` }]}>
              <Text style={[styles.diffText, { color: diffColor }]}>
                {current.difficulty.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.question}>{current.question}</Text>

        {/* 2×2 Answer Grid */}
        <View style={styles.optionsGrid}>
          {current.options.map((opt, idx) => {
            const isPicked = selectedIdx === idx;
            const isRight = idx === current.correctIndex;
            let optStyle: object = styles.option;
            let textColor: string = THEME.text;

            if (answered) {
              if (isRight) {
                optStyle = styles.optionRight;
                textColor = '#6EE7B7';
              } else if (isPicked && !isRight) {
                optStyle = styles.optionWrong;
                textColor = '#FCA5A5';
              } else {
                optStyle = styles.optionDim;
                textColor = THEME.textDim;
              }
            }

            return (
              <Pressable
                key={idx}
                disabled={answered}
                onPress={() => handleAnswer(idx)}
                style={[styles.optionBase, optStyle]}
              >
                <View style={styles.optLetter}>
                  <Text style={styles.optLetterText}>
                    {String.fromCharCode(65 + idx)}
                  </Text>
                </View>
                <Text style={[styles.optText, { color: textColor }]}>{opt}</Text>
                {answered && isRight && (
                  <Ionicons name="checkmark-circle" size={16} color={THEME.success} />
                )}
                {answered && isPicked && !isRight && (
                  <Ionicons name="close-circle" size={16} color={THEME.danger} />
                )}
              </Pressable>
            );
          })}
        </View>

        {/* Explanation Banner */}
        {answered && (
          <View
            style={[
              styles.explainBox,
              isCorrect ? styles.explainGood : styles.explainWrong,
            ]}
          >
            <Ionicons
              name={isCorrect ? 'sparkles' : 'information-circle'}
              size={16}
              color={isCorrect ? THEME.success : THEME.warning}
            />
            <Text style={styles.explainText}>
              {isCorrect ? 'Correct! ' : 'Not quite. '}
              {current.explanation}
            </Text>
          </View>
        )}

        {/* Navigation Footer */}
        <View style={styles.footer}>
          <Pressable onPress={handlePrev} style={styles.navBtn}>
            <Ionicons name="chevron-back" size={15} color={THEME.text} />
            <Text style={styles.navBtnText}>Previous</Text>
          </Pressable>
          <Pressable onPress={handleNext} style={styles.nextBtn}>
            <Text style={styles.nextBtnText}>
              {answered ? 'Next Question' : 'Skip Question'}
            </Text>
            <Ionicons name="arrow-forward" size={15} color="#04111D" />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cats: {
    gap: 6,
    paddingRight: 8,
  },
  catChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  catChipActive: {
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
  },
  catText: {
    color: THEME.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  catTextActive: {
    color: '#04111D',
    fontWeight: '900',
  },
  scorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  scoreText: {
    color: THEME.text,
    fontSize: 11,
    fontWeight: '900',
    fontFamily: THEME.monoFont,
  },
  streakText: {
    color: '#FBBF24',
    fontSize: 11,
    fontWeight: '900',
  },
  card: {
    backgroundColor: THEME.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    padding: 16,
    gap: 12,
    overflow: 'hidden',
  },
  stripe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  qNumBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(8, 15, 29, 0.9)',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  qNumText: {
    color: THEME.primary,
    fontSize: 10,
    fontWeight: '900',
    fontFamily: THEME.monoFont,
  },
  catBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: THEME.surfaceElevated,
  },
  catBadgeText: {
    color: THEME.textMuted,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  diffBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  diffText: {
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  question: {
    color: THEME.text,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 23,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionBase: {
    width: '49%',
    flexGrow: 1,
    minWidth: 200,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 11,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  option: {
    backgroundColor: 'rgba(8, 15, 29, 0.85)',
    borderColor: 'rgba(148, 163, 184, 0.22)',
  },
  optionRight: {
    backgroundColor: 'rgba(6, 78, 59, 0.45)',
    borderColor: THEME.success,
  },
  optionWrong: {
    backgroundColor: 'rgba(127, 29, 29, 0.45)',
    borderColor: THEME.danger,
  },
  optionDim: {
    backgroundColor: 'rgba(8, 15, 29, 0.45)',
    borderColor: 'rgba(148, 163, 184, 0.1)',
  },
  optLetter: {
    width: 24,
    height: 24,
    borderRadius: 7,
    backgroundColor: THEME.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optLetterText: {
    color: THEME.primary,
    fontSize: 11,
    fontWeight: '900',
    fontFamily: THEME.monoFont,
  },
  optText: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  explainBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 11,
    borderWidth: 1,
  },
  explainGood: {
    backgroundColor: THEME.successSoft,
    borderColor: 'rgba(16, 185, 129, 0.45)',
  },
  explainWrong: {
    backgroundColor: THEME.warningSoft,
    borderColor: 'rgba(245, 158, 11, 0.45)',
  },
  explainText: {
    color: THEME.text,
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  navBtn: {
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: THEME.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  navBtnText: {
    color: THEME.text,
    fontSize: 12,
    fontWeight: '700',
  },
  nextBtn: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: THEME.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nextBtnText: {
    color: '#04111D',
    fontSize: 12.5,
    fontWeight: '900',
  },
});
