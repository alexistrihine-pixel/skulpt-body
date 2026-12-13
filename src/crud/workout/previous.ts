import { and, asc, desc, eq, isNotNull, ne, sql, SQL } from 'drizzle-orm';

import { db } from '@/db';
import { exercise, exerciseSet, ExerciseSetSelect } from '@/db/schema/exercise';
import { workout, workoutExercise } from '@/db/schema/workout';
import { isGymSpecific } from '@/helpers/exercise-notes';

const loadCompletedSets = async (
    workoutExerciseId: string | null,
): Promise<ExerciseSetSelect[]> => {
    if (!workoutExerciseId) return [];

    return db
        .select()
        .from(exerciseSet)
        .where(
            and(
                eq(exerciseSet.workoutExerciseId, workoutExerciseId),
                isNotNull(exerciseSet.completedAt),
            ),
        )
        .orderBy(asc(exerciseSet.order));
};

const findLatestWorkoutExerciseId = async (
    exerciseId: string,
    excludeWorkoutId: string,
    gym: string | null,
) => {
    const conditions: SQL[] = [
        eq(workoutExercise.exerciseId, exerciseId),
        eq(workout.status, 'completed'),
        ne(workout.id, excludeWorkoutId),
    ];
    if (gym) conditions.push(sql`lower(trim(${workout.gym})) = ${gym.trim().toLowerCase()}`);

    const latest = await db
        .select({ workoutExerciseId: workoutExercise.id })
        .from(workoutExercise)
        .innerJoin(workout, eq(workoutExercise.workoutId, workout.id))
        .where(and(...conditions))
        .orderBy(desc(workout.completedAt))
        .limit(1);
    return latest[0]?.workoutExerciseId ?? null;
};

/**
 * The gym that decides which previous workout to use: the given one, else the gym of the
 * current workout. Only for exercises whose weights depend on the gym.
 */
const resolveGym = async (
    exerciseId: string,
    excludeWorkoutId: string,
    gym: string | null | undefined,
): Promise<string | null> => {
    const [row] = await db
        .select({ gymSpecific: exercise.gymSpecific, userNotes: exercise.userNotes })
        .from(exercise)
        .where(eq(exercise.id, exerciseId))
        .limit(1);
    if (!isGymSpecific(row)) return null;
    if (gym !== undefined) return gym;
    if (!excludeWorkoutId) return null;
    const [current] = await db
        .select({ gym: workout.gym })
        .from(workout)
        .where(eq(workout.id, excludeWorkoutId))
        .limit(1);
    return current?.gym ?? null;
};

/**
 * Completed sets of the given exercise in the most recent completed workout,
 * excluding the current one. Used for the "Previous" values shown next to each set.
 * For a gym-specific exercise, the most recent workout at the same gym is used when there is one
 * (gym: the one to match; omitted = the gym of the current workout).
 */
export const getPreviousExerciseSets = async (
    exerciseId: string,
    excludeWorkoutId: string,
    gym?: string | null,
): Promise<ExerciseSetSelect[]> => {
    const matchGym = await resolveGym(exerciseId, excludeWorkoutId, gym);
    const workoutExerciseId =
        (matchGym
            ? await findLatestWorkoutExerciseId(exerciseId, excludeWorkoutId, matchGym)
            : null) ?? (await findLatestWorkoutExerciseId(exerciseId, excludeWorkoutId, null));
    return loadCompletedSets(workoutExerciseId);
};

/**
 * Completed sets of the exercise in the most recent completed workout done at this gym,
 * or an empty list when it was never done there. Used to pre-fill a gym-specific exercise.
 */
export const getExerciseSetsAtGym = async (
    exerciseId: string,
    excludeWorkoutId: string,
    gym: string,
): Promise<ExerciseSetSelect[]> =>
    loadCompletedSets(await findLatestWorkoutExerciseId(exerciseId, excludeWorkoutId, gym));
