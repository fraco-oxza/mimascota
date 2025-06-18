import { createContext, useContext } from 'react';
import { Pet } from '@/constants/types';

interface PetContextType {
  selectedPet: Pet | null;
  setSelectedPet: (selectedPet: Pet | null) => void;
}

export const PetContext = createContext<PetContextType | undefined>(undefined);

export function usePetContext(): PetContextType {
  const context = useContext(PetContext);

  if (!context) {
    throw new Error('usePetContext must be used within an PetContext.Provider');
  }

  return context;
}
