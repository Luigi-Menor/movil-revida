import * as Crypto from 'expo-crypto';
import { v4 as uuidv4 } from 'uuid';

export const generateId = (): string => uuidv4();

export const generateClientId = async (
    operation: string,
    payload: string,
): Promise<string> => {
    const data = `${operation}-${payload}-${Date.now()}`;
    const hash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        data,
    );
    return hash.substring(0, 32);
};

export const hashCedula = async (cedula: string): Promise<string> => {
    return Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        cedula,
    );
};