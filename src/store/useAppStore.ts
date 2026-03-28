import { create } from 'zustand';
import * as MediaLibrary from 'expo-media-library';

export type ActionHistoryElement = {
  type: 'SWIPE_LEFT' | 'SWIPE_RIGHT';
  asset: MediaLibrary.Asset;
};

export interface AppState {
  // Estado general
  selectedAlbum: string | null;
  
  // Colas de Assets
  photosStack: MediaLibrary.Asset[];
  executionList: MediaLibrary.Asset[];
  undoStack: ActionHistoryElement[];
  
  // Modificadores de Estado
  setSelectedAlbum: (albumId: string | null) => void;
  setPhotosStack: (photos: MediaLibrary.Asset[]) => void;
  appendPhotosToStack: (photos: MediaLibrary.Asset[]) => void;
  
  swipeLeft: (asset: MediaLibrary.Asset) => void;
  swipeRight: (asset: MediaLibrary.Asset) => void;
  undoLastAction: () => void;
  
  removeFromExecutionList: (assetId: string) => void;
  clearExecutionList: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedAlbum: null,
  photosStack: [],
  executionList: [],
  undoStack: [],

  setSelectedAlbum: (albumId) => set({ selectedAlbum: albumId }),
  
  setPhotosStack: (photos) => set({ photosStack: photos }),
  
  appendPhotosToStack: (photos) => set((state) => ({ 
    photosStack: [...state.photosStack, ...photos] 
  })),

  swipeLeft: (asset) => set((state) => {
    // Registra en undoStack, limite máximo 5 LIFO
    const newUndoStack = [{ type: 'SWIPE_LEFT' as const, asset }, ...state.undoStack].slice(0, 5);
    
    // Filtra de photosStack
    const newPhotosStack = state.photosStack.filter(p => p.id !== asset.id);
    
    // Añade a executionList
    const newExecutionList = [...state.executionList, asset];

    return {
      undoStack: newUndoStack,
      photosStack: newPhotosStack,
      executionList: newExecutionList,
    };
  }),

  swipeRight: (asset) => set((state) => {
    // Registra en undoStack, limite máximo 5 LIFO
    const newUndoStack = [{ type: 'SWIPE_RIGHT' as const, asset }, ...state.undoStack].slice(0, 5);
    
    // Solo descarta de photosStack
    const newPhotosStack = state.photosStack.filter(p => p.id !== asset.id);

    return {
      undoStack: newUndoStack,
      photosStack: newPhotosStack,
    };
  }),

  undoLastAction: () => set((state) => {
    if (state.undoStack.length === 0) return state;

    const [lastAction, ...remainingUndoStack] = state.undoStack;
    const { type, asset } = lastAction;

    // Restaurar a photosStack (vuelve al tope del mazo)
    const newPhotosStack = [asset, ...state.photosStack];
    
    // Si fue swipe left, remover de executionList
    let newExecutionList = state.executionList;
    if (type === 'SWIPE_LEFT') {
      newExecutionList = state.executionList.filter(p => p.id !== asset.id);
    }

    return {
      undoStack: remainingUndoStack,
      photosStack: newPhotosStack,
      executionList: newExecutionList,
    };
  }),

  removeFromExecutionList: (assetId) => set((state) => ({
    executionList: state.executionList.filter(asset => asset.id !== assetId)
  })),

  clearExecutionList: () => set({ executionList: [] }),
}));
