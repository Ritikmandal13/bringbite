import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, Modal, TouchableOpacity, 
  TouchableWithoutFeedback, Platform, TextInput, ScrollView 
} from 'react-native';
import * as Lucide from 'lucide-react-native';
import { THEME } from '@/constants/theme';

interface FeedbackGeneralFilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: any) => void;
}

const ISSUE_TYPES = ['Expired', 'Dismissed', 'Winback', 'Open', 'Resolved'];
const REASONS = [
  'Long delivery time', 
  'Bad food quality', 
  'Wrong items', 
  'Packaging issues', 
  'Driver behavior', 
  'Missing items'
];

export function FeedbackGeneralFilterModal({ visible, onClose, onApply }: FeedbackGeneralFilterModalProps) {
  const [activeCategory, setActiveCategory] = useState<'Issue type' | 'Reasons'>('Issue type');
  const [selectedIssues, setSelectedIssues] = useState<string[]>(['Open']);
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleSelection = (item: string) => {
    if (activeCategory === 'Issue type') {
      if (selectedIssues.includes(item)) {
        setSelectedIssues(selectedIssues.filter(i => i !== item));
      } else {
        setSelectedIssues([...selectedIssues, item]);
      }
    } else {
      if (selectedReasons.includes(item)) {
        setSelectedReasons(selectedReasons.filter(i => i !== item));
      } else {
        setSelectedReasons([...selectedReasons, item]);
      }
    }
  };

  const isSelected = (item: string) => {
    return activeCategory === 'Issue type' 
      ? selectedIssues.includes(item) 
      : selectedReasons.includes(item);
  };

  const currentList = (activeCategory === 'Issue type' ? ISSUE_TYPES : REASONS).filter(
    item => item.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const CheckIcon = (Lucide as any).Check;
  const SearchIcon = (Lucide as any).Search;
  const XIcon = (Lucide as any).X;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.content}>
              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.headerTitle}>Filters</Text>
              </View>

              <View style={styles.body}>
                {/* Left Sidebar */}
                <View style={styles.sidebar}>
                  <TouchableOpacity 
                    style={styles.sidebarItem} 
                    onPress={() => setActiveCategory('Issue type')}
                  >
                    {activeCategory === 'Issue type' && <View style={styles.activeIndicator} />}
                    <Text style={[
                      styles.sidebarText, 
                      activeCategory === 'Issue type' && styles.sidebarTextActive
                    ]}>Issue type</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.sidebarItem} 
                    onPress={() => setActiveCategory('Reasons')}
                  >
                    {activeCategory === 'Reasons' && <View style={styles.activeIndicator} />}
                    <Text style={[
                      styles.sidebarText, 
                      activeCategory === 'Reasons' && styles.sidebarTextActive
                    ]}>Reasons</Text>
                  </TouchableOpacity>
                </View>

                {/* Right Content */}
                <View style={styles.mainContent}>
                  <View style={styles.searchBar}>
                    <SearchIcon size={18} color="#94A3B8" />
                    <TextInput 
                      placeholder="Search" 
                      placeholderTextColor="#94A3B8"
                      style={styles.searchInput}
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                      <TouchableOpacity onPress={() => setSearchQuery('')}>
                        <XIcon size={16} color="#94A3B8" />
                      </TouchableOpacity>
                    )}
                  </View>

                  <ScrollView showsVerticalScrollIndicator={false}>
                    <View style={styles.optionsList}>
                      {currentList.map((item) => (
                        <TouchableOpacity 
                          key={item} 
                          style={styles.optionRow}
                          onPress={() => toggleSelection(item)}
                          activeOpacity={0.7}
                        >
                          <View style={[
                            styles.checkbox,
                            isSelected(item) && styles.checkboxActive
                          ]}>
                            {isSelected(item) && <CheckIcon size={14} color="#fff" strokeWidth={3} />}
                          </View>
                          <Text style={styles.optionLabel}>{item}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </View>
              </View>

              {/* Footer */}
              <View style={styles.footer}>
                <TouchableOpacity onPress={() => {
                    setSelectedIssues([]);
                    setSelectedReasons([]);
                }}>
                  <Text style={styles.clearAllText}>Clear all</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.applyBtn}
                  onPress={() => {
                    onApply({ issues: selectedIssues, reasons: selectedReasons });
                    onClose();
                  }}
                >
                  <Text style={styles.applyBtnText}>Apply</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    height: '75%',
    overflow: 'hidden',
  },
  header: {
    paddingVertical: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
  },
  body: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: '35%',
    backgroundColor: '#F8FAFC',
    borderRightWidth: 1,
    borderRightColor: '#F1F5F9',
  },
  sidebarItem: {
    paddingVertical: 18,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeIndicator: {
    position: 'absolute',
    left: 0,
    width: 4,
    height: '100%',
    backgroundColor: THEME.colors.primary,
  },
  sidebarText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
  },
  sidebarTextActive: {
    color: '#0F172A',
    fontWeight: '800',
  },
  mainContent: {
    flex: 1,
    padding: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: '#0F172A',
  },
  optionsList: {
    gap: 20,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 25,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingBottom: Platform.OS === 'ios' ? 40 : 25,
  },
  clearAllText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  applyBtn: {
    backgroundColor: '#000',
    paddingHorizontal: 50,
    paddingVertical: 18,
    borderRadius: 15,
  },
  applyBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
});
