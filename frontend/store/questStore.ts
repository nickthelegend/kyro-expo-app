import { create } from 'zustand';
import { Quest } from '../services/supabase';

interface QuestState {
  quests: Quest[];
  activeQuest: Quest | null;
  nearbyQuests: Quest[];
  isLoading: boolean;
  
  setQuests: (quests: Quest[]) => void;
  setActiveQuest: (quest: Quest | null) => void;
  setNearbyQuests: (quests: Quest[]) => void;
  setLoading: (isLoading: boolean) => void;
}

export const useQuestStore = create<QuestState>((set) => ({
  quests: [],
  activeQuest: null,
  nearbyQuests: [],
  isLoading: false,
  
  setQuests: (quests) => set({ quests }),
  setActiveQuest: (quest) => set({ activeQuest: quest }),
  setNearbyQuests: (quests) => set({ nearbyQuests: quests }),
  setLoading: (isLoading) => set({ isLoading }),
}));