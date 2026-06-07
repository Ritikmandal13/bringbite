import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, Pressable, StyleSheet, Dimensions, Image } from 'react-native';
import { X } from 'lucide-react-native';

import triggerHaptic from '~/src/utils/haptics';

const SCREEN_HEIGHT = Dimensions.get('window').height;

interface CustomizationModalProps {
    item: any;
    onClose: () => void;
    onAdd: () => void;
    selections: any;
    setSelections: (val: any) => void;
}

// Memoized Option Item to prevent full list re-renders
const OptionItem = React.memo(({ option, groupName, type, isSelected, onSelect }: any) => {
    const isRadio = type === 'radio';
    
    return (
        <TouchableOpacity 
            activeOpacity={0.6}
            onPress={onSelect} 
            style={styles.optionRow}
        >
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                {isRadio ? (
                    <View style={[styles.radioCircle, isSelected && styles.selectedRadio]}>
                        {isSelected && <View style={styles.radioInner} />}
                    </View>
                ) : (
                    <View style={[styles.checkbox, isSelected && styles.selectedCheckbox]}>
                        {isSelected && <View style={styles.checkboxInner} />}
                    </View>
                )}
                <Text style={[styles.optionName, isSelected && styles.selectedOptionText]}>
                    {option.name}
                </Text>
            </View>
            <Text style={styles.optionPrice}>
                {option.price > 0 ? `+₹${option.price}` : 'Free'}
            </Text>
        </TouchableOpacity>
    );
});

export const CustomizationModal: React.FC<CustomizationModalProps> = ({
    item,
    onClose,
    onAdd,
    selections,
    setSelections
}) => {
    if (!item) return null;

    return (
        <Modal transparent visible={!!item} animationType="slide">
            <View style={styles.modalBackdrop}>
                <Pressable style={{ flex: 1 }} onPress={onClose} />
                <View style={styles.modalContent}>
                    {/* Header with thumbnail */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
                        <View style={{ width: 60, height: 60, borderRadius: 12, backgroundColor: '#F8F8F8', overflow: 'hidden', marginRight: 16 }}>
                            {item.image ? (
                                <Image source={{ uri: item.image }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                            ) : (
                                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><X size={20} color="#DDD" /></View>
                            )}
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={{ fontSize: 18, fontWeight: '800', color: '#1C1C2E' }}>{item.name}</Text>
                            <Text style={{ fontSize: 13, color: '#888888', marginTop: 2 }}>Customize as per your taste</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <X size={20} color="#64748B" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                        {item.customizations?.map((group: any, gIdx: number) => (
                            <View key={gIdx} style={styles.groupContainer}>
                                <View style={styles.groupHeader}>
                                    <View>
                                        <Text style={styles.groupTitle}>{group.groupName}</Text>
                                        <Text style={{ fontSize: 12, color: '#94A3B8', marginTop: 2 }}>
                                            {group.type === 'radio' ? 'Select 1 option' : 'Select multiple'}
                                        </Text>
                                    </View>
                                </View>

                                {group.options.map((option: any, oIdx: number) => {
                                    const isRadio = group.type === 'radio';
                                    const isSelected = isRadio 
                                        ? selections[group.groupName] === option.name 
                                        : (selections[group.groupName] || []).includes(option.name);

                                    const handleSelect = () => {
                                        triggerHaptic('selection'); // Immediate feedback
                                        setSelections((prev: any) => {
                                            const current = prev[group.groupName];
                                            if (isRadio) {
                                                return { ...prev, [group.groupName]: option.name };
                                            } else {
                                                const arr = current || [];
                                                if (arr.includes(option.name)) {
                                                    return { ...prev, [group.groupName]: arr.filter((n: any) => n !== option.name) };
                                                } else {
                                                    return { ...prev, [group.groupName]: [...arr, option.name] };
                                                }
                                            }
                                        });
                                    };

                                    return (
                                        <OptionItem 
                                            key={oIdx}
                                            option={option}
                                            groupName={group.groupName}
                                            type={group.type}
                                            isSelected={isSelected}
                                            onSelect={handleSelect}
                                        />
                                    );
                                })}
                            </View>
                        ))}
                    </ScrollView>

                    {/* Bottom Action Bar */}
                    <View style={styles.footer}>
                        <TouchableOpacity 
                            onPress={onAdd} 
                            activeOpacity={0.9} 
                            style={styles.addBtn}
                        >
                            <Text style={styles.addBtnText}>Add Item to Cart</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: {
        backgroundColor: '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32,
        padding: 24, height: SCREEN_HEIGHT * 0.75,
        shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 20,
    },
    closeBtn: {
        width: 36, height: 36, borderRadius: 18, backgroundColor: '#F1F5F9',
        alignItems: 'center', justifyContent: 'center',
    },
    groupContainer: { marginBottom: 28 },
    groupHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
    groupTitle: { fontSize: 16, fontWeight: '800', color: '#1E293B' },
    requiredBadge: { backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    requiredText: { fontSize: 10, color: '#EF4444', fontWeight: '800', letterSpacing: 0.5 },
    optionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
    optionName: { fontSize: 15, fontWeight: '500', color: '#475569', marginLeft: 12 },
    selectedOptionText: { color: '#1E293B', fontWeight: '600' },
    optionPrice: { fontSize: 14, fontWeight: '700', color: '#64748B' },
    radioCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#CBD5E1', alignItems: 'center', justifyContent: 'center' },
    selectedRadio: { borderColor: '#E8500A' },
    radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#E8500A' },
    checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: '#CBD5E1', alignItems: 'center', justifyContent: 'center' },
    selectedCheckbox: { borderColor: '#E8500A', backgroundColor: '#E8500A' },
    checkboxInner: { width: 10, height: 5, borderLeftWidth: 2, borderBottomWidth: 2, borderColor: '#FFF', transform: [{ rotate: '-45deg' }], marginTop: -2 },
    footer: { paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
    addBtn: {
        height: 56, borderRadius: 16, backgroundColor: '#E8500A',
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        shadowColor: '#E8500A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8,
    },
    addBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', letterSpacing: 0.5 },
});
