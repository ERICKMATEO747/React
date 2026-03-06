import { apiService } from './api';

export const roundsService = {
  // Reclamar premio y completar ronda
  claimReward: async (rewardId) => {
    try {
      const response = await apiService.claimReward(rewardId);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Error al reclamar premio' 
      };
    }
  }
};