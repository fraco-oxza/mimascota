import * as SecureStore from 'expo-secure-store';

export async function saveToken(token: string) {
  try {
    await SecureStore.setItemAsync('token', token);
  } catch (error) {
    console.log(error);
  }
}

export async function getToken() {
  try {
    return SecureStore.getItemAsync('token');
  } catch (error) {
    console.log(error);
  }
}

export async function deleteToken() {
  try {
    await SecureStore.deleteItemAsync('token');
  } catch (error) {
    console.log(error);
  }
}

export async function saveSelectedPetId(petId: string) {
  try {
    await SecureStore.setItemAsync('selectedPetId', petId);
  } catch (error) {
    console.log(error);
  }
}

export async function getSelectedPetId() {
  try {
    return await SecureStore.getItemAsync('selectedPetId');
  } catch (error) {
    console.log(error);
    return null;
  }
}

export async function deleteSelectedPetId() {
  try {
    await SecureStore.deleteItemAsync('selectedPetId');
  } catch (error) {
    console.log(error);
  }
}
