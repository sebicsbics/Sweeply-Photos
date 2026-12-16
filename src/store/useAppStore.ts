import { create } from 'zustand';
import type { Asset } from 'expo-media-library';

export type ActionHistoryElement = {
  type: 'SWIPE_LEFT' | 'SWIPE_RIGHT';
  asset: Asset;
};

export interface AppState {
  // Estado general
  selectedAlbum: string | null;

  // Colas de Assets
  photosStack: Asset[];
  executionList: Asset[];
  undoStack: ActionHistoryElement[];

  // Modificadores de Estado
  setSelectedAlbum: (albumId: string | null) => void;
  setPhotosStack: (photos: Asset[]) => void;
  appendPhotosToStack: (photos: Asset[]) => void;

  swipeLeft: (asset: Asset) => void;
  swipeRight: (asset: Asset) => void;
  undoLastAction: () => void;

  removeFromExecutionList: (assetId: string) => void;
  markDeleted: (assetIds: string[]) => void;
}

const UNDO_LIMIT = 5;

const withoutIds = (photos: Asset[], exclude: Asset[]) => {
  const excluded = new Set(exclude.map(p => p.id));
  return photos.filter(p => !excluded.has(p.id));
};

export const useAppStore = create<AppState>((set) => ({
  selectedAlbum: null,
  photosStack: [],
  executionList: [],
  undoStack: [],

  // El historial de deshacer pertenece al álbum actual: si no se limpia, un undo
  // metería en el mazo una foto de otro álbum.
  setSelectedAlbum: (albumId) => set({ selectedAlbum: albumId, undoStack: [] }),

  // Una foto ya marcada para borrar no vuelve al mazo al recargar el álbum (evita duplicados en executionList)
  setPhotosStack: (photos) => set((state) => ({
    photosStack: withoutIds(photos, state.executionList),
  })),

  // También descarta las que ya están en el mazo: una página repetida o desfasada no duplica cartas
  appendPhotosToStack: (photos) => set((state) => ({
    photosStack: [...state.photosStack, ...withoutIds(photos, [...state.photosStack, ...state.executionList])],
  })),

  swipeLeft: (asset) => set((state) => {
    // Ignora swipes repetidos sobre una foto que ya salió del mazo (doble tap durante la animación)
    if (!state.photosStack.some(p => p.id === asset.id)) return state;
    return {
      undoStack: [{ type: 'SWIPE_LEFT' as const, asset }, ...state.undoStack].slice(0, UNDO_LIMIT),
      photosStack: state.photosStack.filter(p => p.id !== asset.id),
      executionList: [...state.executionList, asset],
    };
  }),

  swipeRight: (asset) => set((state) => {
    if (!state.photosStack.some(p => p.id === asset.id)) return state;
    return {
      undoStack: [{ type: 'SWIPE_RIGHT' as const, asset }, ...state.undoStack].slice(0, UNDO_LIMIT),
      photosStack: state.photosStack.filter(p => p.id !== asset.id),
    };
  }),

  undoLastAction: () => set((state) => {
    if (state.undoStack.length === 0) return state;

    const [{ type, asset }, ...remainingUndoStack] = state.undoStack;

    return {
      undoStack: remainingUndoStack,
      // Vuelve al tope del mazo
      photosStack: [asset, ...state.photosStack],
      executionList: type === 'SWIPE_LEFT'
        ? state.executionList.filter(p => p.id !== asset.id)
        : state.executionList,
    };
  }),

  removeFromExecutionList: (assetId) => set((state) => ({
    executionList: state.executionList.filter(asset => asset.id !== assetId)
  })),

  // Tras borrar del dispositivo, la foto no puede seguir en ninguna cola (ni volver con undo)
  markDeleted: (assetIds) => set((state) => {
    const deleted = new Set(assetIds);
    return {
      photosStack: state.photosStack.filter(p => !deleted.has(p.id)),
      executionList: state.executionList.filter(p => !deleted.has(p.id)),
      undoStack: state.undoStack.filter(u => !deleted.has(u.asset.id)),
    };
  }),
}));
