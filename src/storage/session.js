import AsyncStorage from '@react-native-async-storage/async-storage';

export const SESSION_KEY = 'auth_session';

export async function saveSession(session) {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function getSession() {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.token !== 'string' || !parsed.user) {
      return null;
    }
    return parsed;
  } catch (error) {
    return null;
  }
}

export async function clearSession() {
  try {
    await AsyncStorage.removeItem(SESSION_KEY);
  } catch (error) {
    // Sesi lokal tetap dianggap terhapus bila penyimpanan tidak dapat diakses.
  }
}
