import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Square, SquareCheck } from 'lucide-react-native';

import { HStack } from '@/components/primitives/hstack';
import { Pressable } from '@/components/primitives/pressable';
import { Text } from '@/components/primitives/text';
import { ExerciseSelect } from '@/db/schema';
import { useUpdateExercise } from '@/hooks/use-exercises';
import { isGymSpecific } from '@/helpers/exercise-notes';

interface GymSpecificToggleProps {
    exercise: ExerciseSelect;
    /** Gym shown next to the label when checked (the workout's gym). */
    gym?: string | null;
    /** Smaller chip on a raised surface, like the routine editor's chips. */
    compact?: boolean;
}

const styles = StyleSheet.create((theme) => ({
    chip: (checked: boolean, compact: boolean) => ({
        alignSelf: 'flex-start',
        height: compact ? theme.space(7.5) : theme.space(9),
        paddingHorizontal: compact ? theme.space(2.5) : theme.space(3),
        borderRadius: theme.radius.full,
        backgroundColor: compact
            ? checked
                ? theme.colors.accentMuted
                : theme.colors.surfaceRaised
            : checked
              ? theme.colors.accentSubtle
              : theme.colors.foreground,
        alignItems: 'center',
        gap: theme.space(1.5),
    }),
    text: (checked: boolean, compact: boolean) => ({
        flexShrink: 1,
        fontSize: compact ? theme.fontSize.sm.fontSize : 15,
        fontWeight: compact
            ? theme.fontWeight.bold.fontWeight
            : theme.fontWeight.semibold.fontWeight,
        color: checked ? theme.colors.accent : theme.colors.typography,
        opacity: checked ? 1 : 0.75,
    }),
}));

/**
 * Check box chip: when checked, the exercise's weights and "previous" values come from the last
 * workout at the same gym (different machines).
 */
export const GymSpecificToggle: FC<GymSpecificToggleProps> = ({
    exercise,
    gym,
    compact = false,
}) => {
    const { t } = useTranslation(['screens']);
    const { theme } = useUnistyles();
    const { mutate: updateExercise, isPending } = useUpdateExercise();
    const checked = isGymSpecific(exercise);
    const Icon = checked ? SquareCheck : Square;
    const label = t('workoutExercise.gymSpecific', { ns: 'screens' });

    return (
        <Pressable
            onPress={() => updateExercise({ id: exercise.id, updates: { gymSpecific: !checked } })}
            disabled={isPending}
            accessibilityRole="checkbox"
            accessibilityState={{ checked }}
            accessibilityLabel={label}
        >
            <HStack style={styles.chip(checked, compact)}>
                <Icon
                    size={compact ? 14 : 16}
                    color={checked ? theme.colors.accent : theme.colors.typography}
                />
                <Text style={styles.text(checked, compact)} numberOfLines={1}>
                    {checked && gym ? `${label} · ${gym}` : label}
                </Text>
            </HStack>
        </Pressable>
    );
};
