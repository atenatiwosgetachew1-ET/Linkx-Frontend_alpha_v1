import { getServiceRefusalCode } from '../../services/apiErrors.js';
import { initializeSourceWindow } from '../../services/sourceApi.js';

const ATTEMPTS = 5;

// Opens a new source session at the Service. The Service chooses its number
// (one never used in that main session, B-54 E5) and answers the id. A number
// still being cleaned up there (`session_id_in_use`): asked again.
export const openSourceSession = async (apiFetch, mainSessionId) => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await initializeSourceWindow(apiFetch, { sessionId: mainSessionId });
    } catch (error) {
      if (getServiceRefusalCode(error) !== 'session_id_in_use' || attempt >= ATTEMPTS) throw error;
    }
  }
};
