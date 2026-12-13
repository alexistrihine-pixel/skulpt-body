import { FC, useState } from 'react';
import { Modal, Pressable as RNPressable, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Check, MapPin } from 'lucide-react-native';

import { Box } from '@/components/primitives/box';
import { HStack } from '@/components/primitives/hstack';
import { VStack } from '@/components/primitives/vstack';
import { Text } from '@/components/primitives/text';
import { Pressable } from '@/components/primitives/pressable';
import { useKnownGyms } from '@/hooks/use-workouts';
import { isSameGym } from '@/helpers/exercise-notes';

interface GymPickerProps {
    value: string | null;
    onChange: (gym: string | null) => void;
    disabled?: boolean;
}

const styles = StyleSheet.create((theme, rt) => ({
    chip: (set: boolean) => ({
        alignSelf: 'flex-start',
        height: theme.space(9),
        paddingHorizontal: theme.space(3),
        borderRadius: theme.radius.full,
        backgroundColor: set ? theme.colors.accentSubtle : theme.colors.foreground,
        alignItems: 'center',
        gap: theme.space(1.5),
    }),
    chipText: (set: boolean) => ({
        fontSize: 15,
        fontWeight: theme.fontWeight.semibold.fontWeight,
        color: set ? theme.colors.accent : theme.colors.typography,
    }),
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: theme.colors.foreground,
        borderTopLeftRadius: theme.radius['3xl'],
        borderTopRightRadius: theme.radius['3xl'],
        paddingTop: theme.space(2.5),
        paddingHorizontal: theme.space(4),
        paddingBottom: rt.insets.bottom + theme.space(6),
        gap: theme.space(3),
    },
    handle: {
        alignSelf: 'center',
        width: theme.space(10),
        height: theme.space(1),
        borderRadius: theme.radius.full,
        backgroundColor: theme.colors.border,
    },
    title: {
        fontSize: theme.fontSize.lg.fontSize,
        fontWeight: theme.fontWeight.extrabold.fontWeight,
        color: theme.colors.typography,
    },
    hint: {
        fontSize: theme.fontSize.sm.fontSize,
        color: theme.colors.typography,
        opacity: 0.6,
    },
    option: (selected: boolean) => ({
        height: theme.space(13),
        paddingHorizontal: theme.space(4),
        borderRadius: theme.radius['2xl'],
        backgroundColor: selected ? theme.colors.accent : theme.colors.surfaceRaised,
        alignItems: 'center',
        justifyContent: 'space-between',
    }),
    optionText: (selected: boolean) => ({
        fontSize: theme.fontSize.default.fontSize,
        fontWeight: theme.fontWeight.bold.fontWeight,
        color: selected ? theme.colors.onAccent : theme.colors.typography,
    }),
    otherRow: {
        gap: theme.space(2),
        alignItems: 'center',
    },
    input: {
        flex: 1,
        height: theme.space(13),
        paddingHorizontal: theme.space(4),
        borderRadius: theme.radius['2xl'],
        borderWidth: 1,
        borderColor: theme.colors.border,
        color: theme.colors.typography,
        fontSize: theme.fontSize.default.fontSize,
    },
    ok: (enabled: boolean) => ({
        height: theme.space(13),
        paddingHorizontal: theme.space(5),
        borderRadius: theme.radius['2xl'],
        backgroundColor: theme.colors.accent,
        justifyContent: 'center',
        opacity: enabled ? 1 : 0.4,
    }),
    okText: {
        fontWeight: theme.fontWeight.bold.fontWeight,
        color: theme.colors.onAccent,
    },
}));

/** Chip showing the gym of a workout; tapping it lets you pick another one or type a new one. */
export const GymPicker: FC<GymPickerProps> = ({ value, onChange, disabled }) => {
    const { t } = useTranslation(['screens']);
    const { theme } = useUnistyles();
    const [open, setOpen] = useState(false);
    const [other, setOther] = useState('');
    const { data: known } = useKnownGyms();

    const gyms = [...(known ?? [])];
    if (value && !gyms.some((g) => isSameGym(g, value))) gyms.unshift(value);

    const pick = (gym: string | null) => {
        setOpen(false);
        setOther('');
        if (gym === value) return;
        onChange(gym);
    };

    const otherName = other.trim();

    return (
        <>
            <Pressable
                onPress={() => setOpen(true)}
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel={t('gym.choose', { ns: 'screens' })}
            >
                <HStack style={styles.chip(!!value)}>
                    <MapPin
                        size={16}
                        color={value ? theme.colors.accent : theme.colors.typography}
                    />
                    <Text style={styles.chipText(!!value)}>
                        {value ?? t('gym.none', { ns: 'screens' })}
                    </Text>
                </HStack>
            </Pressable>

            <Modal
                visible={open}
                transparent
                animationType="fade"
                onRequestClose={() => setOpen(false)}
            >
                <RNPressable style={styles.backdrop} onPress={() => setOpen(false)}>
                    <RNPressable style={styles.sheet} onPress={() => undefined}>
                        <Box style={styles.handle} />
                        <VStack style={{ gap: theme.space(0.5) }}>
                            <Text style={styles.title}>{t('gym.title', { ns: 'screens' })}</Text>
                            <Text style={styles.hint}>{t('gym.hint', { ns: 'screens' })}</Text>
                        </VStack>
                        <VStack style={{ gap: theme.space(2) }}>
                            {gyms.map((gym) => {
                                const selected = isSameGym(gym, value);
                                return (
                                    <Pressable key={gym} onPress={() => pick(gym)}>
                                        <HStack style={styles.option(selected)}>
                                            <Text style={styles.optionText(selected)}>{gym}</Text>
                                            {selected && (
                                                <Check size={18} color={theme.colors.onAccent} />
                                            )}
                                        </HStack>
                                    </Pressable>
                                );
                            })}
                            <HStack style={styles.otherRow}>
                                <TextInput
                                    value={other}
                                    onChangeText={setOther}
                                    placeholder={t('gym.otherPlaceholder', { ns: 'screens' })}
                                    placeholderTextColor={theme.colors.neutral[500]}
                                    autoCapitalize="words"
                                    returnKeyType="done"
                                    onSubmitEditing={() => otherName && pick(otherName)}
                                    style={styles.input}
                                />
                                <Pressable
                                    onPress={() => otherName && pick(otherName)}
                                    disabled={!otherName}
                                >
                                    <Box style={styles.ok(!!otherName)}>
                                        <Text style={styles.okText}>
                                            {t('gym.ok', { ns: 'screens' })}
                                        </Text>
                                    </Box>
                                </Pressable>
                            </HStack>
                            {value && (
                                <Pressable onPress={() => pick(null)}>
                                    <HStack style={styles.option(false)}>
                                        <Text style={styles.optionText(false)}>
                                            {t('gym.clear', { ns: 'screens' })}
                                        </Text>
                                    </HStack>
                                </Pressable>
                            )}
                        </VStack>
                    </RNPressable>
                </RNPressable>
            </Modal>
        </>
    );
};
