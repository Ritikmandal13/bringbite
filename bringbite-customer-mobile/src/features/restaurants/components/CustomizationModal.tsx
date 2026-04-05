import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, Pressable, StyleSheet, Dimensions } from 'react-native';
import { X } from 'lucide-react-native';

const SCREEN_HEIGHT = Dimensions.get('window').height;

interface CustomizationModalProps {
    item: any;
    onClose: () => void;
    onAdd: () => void;
    selections: any;
    setSelections: (val: any) => void;
}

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
                    {/* Drag bar */}
                    <View style={{ alignItems: 'center', marginBottom: 16 }}><View style={{ width: 40, height: 4, backgroundColor: '#E0E0E0', borderRadius: 2 }} /></View>

                    {/* Header */}
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <Text style={{ fontSize: 18, fontWeight: '800', color: '#1C1C2E' }}>{item.name}</Text>
                        <TouchableOpacity onPress={onClose}><X size={22} color="#888888" /></TouchableOpacity>
                    </View>

                    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                        {item.customizations?.map((group: any, gIdx: number) => (
                            <View key={gIdx} style={{ marginBottom: 20 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                    <Text style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E' }}>{group.groupName}</Text>
                                    {group.required ? (
                                        <View style={{ backgroundColor: '#FEE2E2', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                                            <Text style={{ fontSize: 10, color: '#EF4444', fontWeight: '700' }}>Required</Text>
                                        </View>
                                    ) : (
                                        <View style={{ backgroundColor: '#F5F5F5', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                                            <Text style={{ fontSize: 10, color: '#888888', fontWeight: '600' }}>Optional</Text>
                                        </View>
                                    )}
                                </View>

                                {group.options.map((option: any, oIdx: number) => {
                                    const isRadio = group.type === 'radio';
                                    const isSelected = isRadio 
                                        ? selections[group.groupName] === option.name 
                                        : (selections[group.groupName] || []).includes(option.name);

                                    const handleSelect = () => {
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
                                        <TouchableOpacity key={oIdx} onPress={handleSelect} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10 }}>
                                            {isRadio ? (
                                                <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: isSelected ? '#E8500A' : '#BBBBBB', alignItems: 'center', justifyContent: 'center' }}>
                                                    {isSelected && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#E8500A' }} />}
                                                </View>
                                            ) : (
                                                <View style={{ width: 18, height: 18, borderWidth: 1.5, borderColor: isSelected ? '#E8500A' : '#BBBBBB', borderRadius: 4, alignItems: 'center', justifyContent: 'center' }}>
                                                    {isSelected && <View style={{ width: 10, height: 10, backgroundColor: '#E8500A', borderRadius: 2 }} />}
                                                </View>
                                            )}
                                            <Text style={{ flex: 1, fontSize: 14, color: '#1C1C2E', marginLeft: 10 }}>{option.name}</Text>
                                            {option.price > 0 ? (
                                                <Text style={{ fontSize: 13, color: '#888888' }}>+₹{option.price}</Text>
                                            ) : (
                                                <Text style={{ fontSize: 13, color: '#16A34A' }}>Free</Text>
                                            )}
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        ))}
                    </ScrollView>

                    {/* Bottom CTR Bar */}
                    <TouchableOpacity onPress={onAdd} activeOpacity={0.9} style={{
                        height: 52, borderRadius: 16, backgroundColor: '#E8500A',
                        alignItems: 'center', justifyContent: 'center', marginTop: 12,
                    }}>
                        <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '700' }}>Add to Cart</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
    modalContent: {
        backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24,
        padding: 24, height: SCREEN_HEIGHT * 0.6,
    },
});
