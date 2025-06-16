import { createContext, useContext } from 'react';

interface PetContextType {
  selectedPetId: string | null;
  setSelectedPetId: (selectedPetId: string | null) => void;
}

export const PetContext = createContext<PetContextType | undefined>(undefined);

export function usePetContext(): PetContextType {
  const context = useContext(PetContext);

  if (!context) {
    throw new Error('usePetContext must be used within an PetContext.Provider');
  }

  return context;
}
