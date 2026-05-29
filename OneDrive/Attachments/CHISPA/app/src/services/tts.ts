import * as Speech from 'expo-speech';

export interface TTSOptions {
  rate?: number;   // 0.01–4.0, default 1.0
  pitch?: number;  // 0.5–2.0, default 1.0
  slow?: boolean;  // convenience flag — sets rate to 0.6
}

const SPANISH_VOICE_PREFS = ['es-ES', 'es-MX', 'es-US', 'es-419'];

export async function speak(text: string, opts: TTSOptions = {}): Promise<void> {
  await Speech.stop();

  const rate = opts.slow ? 0.6 : (opts.rate ?? 0.9);
  const pitch = opts.pitch ?? 1.0;

  // Try preferred Spanish voices
  const available = await Speech.getAvailableVoicesAsync().catch(() => []);
  const preferredVoice = available.find((v) =>
    SPANISH_VOICE_PREFS.some((code) => v.language?.startsWith(code.split('-')[0]))
  );

  Speech.speak(text, {
    language: 'es-ES',
    rate,
    pitch,
    voice: preferredVoice?.identifier,
  });
}

export async function speakSlow(text: string): Promise<void> {
  return speak(text, { slow: true });
}

export async function stop(): Promise<void> {
  await Speech.stop();
}

export async function isSpeaking(): Promise<boolean> {
  return Speech.isSpeakingAsync();
}

export async function getVoices(): Promise<Speech.Voice[]> {
  return Speech.getAvailableVoicesAsync().catch(() => []);
}
