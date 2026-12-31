import { File, Paths } from "expo-file-system";

export function cachedAudio(name: string, extension = "mp3") {
    const file = new File(Paths.cache, `${name}.${extension}`);
    return file.exists ? file.uri : null;
};

export async function saveAudio(name: string, audio: ArrayBuffer, extension = "mp3") {
    const file = new File(Paths.cache, `${name}.${extension}`);
    file.create({ overwrite: true });
    await file.write(new Uint8Array(audio));
    return file.uri;
};

export async function downloadAudio(name: string, url: string, extension = "mp3") {
    const file = new File(Paths.cache, `${name}.${extension}`);
    if (!file.exists) {
        await File.downloadFileAsync(url, file);
    }
    return file.uri;
};

export function deleteCachedAudio(name: string, extension = "mp3") {
    const file = new File(Paths.cache, `${name}.${extension}`);
    if (file.exists) file.delete();
};