import React, { useMemo, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { BookOpen, Search, X } from 'lucide-react-native';
import { useTheme } from '../theme/useTheme';
import {
  CANONICAL_DICTIONARY_TERMS,
  DictionaryTerm,
  getDictionaryTermsForLesson,
  searchDictionaryTerms,
} from '../data/devDictionaryData';

export interface QuickDictionaryModalProps {
  visible: boolean;
  onClose: () => void;
  lessonId?: string;
  lessonTitle?: string;
  keyTakeaway?: string;
}

export const QuickDictionaryModal: React.FC<QuickDictionaryModalProps> = ({
  visible,
  onClose,
  lessonId,
  lessonTitle,
  keyTakeaway,
}) => {
  const { isDark } = useTheme();
  const [query, setQuery] = useState('');

  const lessonTerms = useMemo<DictionaryTerm[]>(() => {
    if (!lessonId) return [];
    return getDictionaryTermsForLesson(lessonId, lessonTitle, keyTakeaway);
  }, [lessonId, lessonTitle, keyTakeaway]);

  const orderedTerms = useMemo<DictionaryTerm[]>(() => {
    const lessonIds = new Set(lessonTerms.map((t) => t.id));
    const others = CANONICAL_DICTIONARY_TERMS.filter((t) => !lessonIds.has(t.id));
    return searchDictionaryTerms(query, [...lessonTerms, ...others]);
  }, [lessonTerms, query]);

  const lessonTermIds = useMemo(() => new Set(lessonTerms.map((t) => t.id)), [lessonTerms]);

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
              borderColor: isDark ? '#334155' : '#E2E8F0',
              borderBottomColor: isDark ? '#0F172A' : '#CBD5E1',
            },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View style={[styles.iconBadge, isDark && { backgroundColor: '#064E3B' }]}>
                <BookOpen size={18} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.5} />
              </View>
              <Text style={[styles.title, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                Dicionário Dev
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityLabel="Fechar dicionário"
            >
              <X size={20} color={isDark ? '#94A3B8' : '#64748B'} />
            </TouchableOpacity>
          </View>

          <View
            style={[
              styles.searchBox,
              {
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                borderColor: isDark ? '#334155' : '#E2E8F0',
              },
            ]}
          >
            <Search size={16} color={isDark ? '#64748B' : '#94A3B8'} />
            <TextInput
              style={[styles.searchInput, { color: isDark ? '#F8FAFC' : '#1E293B' }]}
              placeholder="Buscar sigla ou termo (ex: WLAN, 4G, HTML)..."
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              value={query}
              onChangeText={setQuery}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')} accessibilityLabel="Limpar busca">
                <X size={16} color={isDark ? '#94A3B8' : '#64748B'} />
              </TouchableOpacity>
            )}
          </View>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {orderedTerms.length === 0 ? (
              <Text style={[styles.emptyText, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                Nenhum termo encontrado para &quot;{query}&quot;.
              </Text>
            ) : (
              orderedTerms.map((item) => {
                const isFromCurrentLesson = lessonTermIds.has(item.id);
                return (
                  <View
                    key={item.id}
                    style={[
                      styles.termCard,
                      {
                        backgroundColor: isFromCurrentLesson
                          ? isDark
                            ? '#0B2E23'
                            : '#ECFDF5'
                          : isDark
                          ? '#0F172A'
                          : '#F8FAFC',
                        borderColor: isFromCurrentLesson
                          ? isDark
                            ? '#047857'
                            : '#A7F3D0'
                          : isDark
                          ? '#334155'
                          : '#E2E8F0',
                      },
                    ]}
                  >
                    <View style={styles.termHeader}>
                      <Text
                        style={[
                          styles.termTitle,
                          { color: isDark ? '#F8FAFC' : '#0F172A' },
                        ]}
                      >
                        {item.term}
                      </Text>
                      <View
                        style={[
                          styles.badge,
                          {
                            backgroundColor: isFromCurrentLesson
                              ? isDark
                                ? '#064E3B'
                                : '#D1FAE5'
                              : isDark
                              ? '#1E293B'
                              : '#E2E8F0',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.badgeText,
                            {
                              color: isFromCurrentLesson
                                ? isDark
                                  ? '#6EE7B7'
                                  : '#047857'
                                : isDark
                                ? '#CBD5E1'
                                : '#475569',
                            },
                          ]}
                        >
                          {isFromCurrentLesson ? 'Desta lição' : item.category}
                        </Text>
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.termDef,
                        { color: isDark ? '#CBD5E1' : '#334155' },
                      ]}
                    >
                      {item.definition}
                    </Text>
                  </View>
                );
              })
            )}
          </ScrollView>

          <TouchableOpacity
            style={styles.closeBtn}
            onPress={handleClose}
            activeOpacity={0.85}
          >
            <Text style={styles.closeBtnText}>FECHAR DICIONÁRIO</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  sheet: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
    borderRadius: 24,
    borderWidth: 1.5,
    borderBottomWidth: 5,
    padding: 20,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#E9F8EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'Nunito-Black',
    fontSize: 18,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    paddingVertical: 0,
  },
  list: {
    maxHeight: 340,
  },
  emptyText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 24,
  },
  termCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    gap: 6,
  },
  termHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  termTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 14,
    flex: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    flexShrink: 0,
  },
  badgeText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 10,
  },
  termDef: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  closeBtn: {
    height: 46,
    borderRadius: 14,
    backgroundColor: '#07865E',
    borderBottomWidth: 3,
    borderColor: '#147653',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
});
