import { create } from 'zustand';

type PendingReplace = { draftKey: string; exerciseId: string };

/**
 * Hand-off between the exercise picker (/select?routine=1) and the routine editor: the picker
 * drops the chosen exercise ids here and the editor appends them to its unsaved draft.
 */
type RoutineDraftState = {
    pendingExerciseIds: string[];
    addPending: (ids: string[]) => void;
    takePending: () => string[];
    /** Exercise picked to replace the one of a draft (/select?routine=1&replaceKey=...). */
    pendingReplace: PendingReplace | null;
    setPendingReplace: (value: PendingReplace) => void;
    takePendingReplace: () => PendingReplace | null;
};

export const useRoutineDraftStore = create<RoutineDraftState>()((set, get) => ({
    pendingExerciseIds: [],
    addPending: (ids) => set({ pendingExerciseIds: [...get().pendingExerciseIds, ...ids] }),
    takePending: () => {
        const ids = get().pendingExerciseIds;
        if (ids.length > 0) set({ pendingExerciseIds: [] });
        return ids;
    },
    pendingReplace: null,
    setPendingReplace: (value) => set({ pendingReplace: value }),
    takePendingReplace: () => {
        const value = get().pendingReplace;
        if (value) set({ pendingReplace: null });
        return value;
    },
}));
