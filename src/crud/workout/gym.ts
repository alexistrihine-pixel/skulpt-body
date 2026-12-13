import { isNotNull } from 'drizzle-orm';

import { db } from '@/db';
import { exercise } from '@/db/schema/exercise';
import { workout } from '@/db/schema/workout';
import { getNoteGyms, isGymSpecific, parseExerciseNotes } from '@/helpers/exercise-notes';

import { getExerciseSets, updateExerciseSet } from '../exercise';
import { getWorkoutWithExercisesAndSets, updateWorkout } from './index';
import { getExerciseSetsAtGym } from './previous';

/** Gyms named in machine notes ("Gym A: seat 6") or already given to a workout. */
export const getKnownGyms = async (): Promise<string[]> => {
    const [notes, workouts] = await Promise.all([
        db
            .select({ userNotes: exercise.userNotes })
            .from(exercise)
            .where(isNotNull(exercise.userNotes)),
        db.selectDistinct({ gym: workout.gym }).from(workout).where(isNotNull(workout.gym)),
    ]);

    const byKey = new Map<string, string>();
    const add = (gym: string | null | undefined) => {
        const name = gym?.trim();
        if (name && !byKey.has(name.toLowerCase())) byKey.set(name.toLowerCase(), name);
    };
    workouts.forEach((row) => add(row.gym));
    notes.forEach((row) => getNoteGyms(parseExerciseNotes(row.userNotes)).forEach(add));

    return Array.from(byKey.values()).sort((a, b) => a.localeCompare(b, 'fr'));
};

/**
 * Sets the gym of a workout. In a running workout, the sets not validated yet of gym-specific
 * exercises take the weights of the last time at that gym (when there is one).
 */
export const setWorkoutGym = async (workoutId: string, gym: string | null): Promise<void> => {
    const name = gym?.trim() || null;
    const updated = await updateWorkout(workoutId, { gym: name });
    if (!name || updated.status !== 'in_progress') return;

    const details = await getWorkoutWithExercisesAndSets(workoutId);
    if (!details) return;

    for (const item of details.exercises) {
        if (!isGymSpecific(item.exercise)) continue;
        const atGym = await getExerciseSetsAtGym(item.exercise.id, workoutId, name);
        if (atGym.length === 0) continue;
        const sets = (await getExerciseSets(item.workoutExercise.id)).sort(
            (a, b) => a.order - b.order,
        );
        for (const [index, set] of sets.entries()) {
            const weight = atGym[index]?.weight;
            if (set.completedAt || weight == null || weight === set.weight) continue;
            await updateExerciseSet(set.id, { weight });
        }
    }
};
