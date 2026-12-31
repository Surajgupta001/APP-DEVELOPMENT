import { format } from "date-fns";

const BASE_URL = "https://openrouter.ai/api/v1";

export const SPEECH_MODELS = {
    free: "fish-audio/s2.1-pro-free:free",
    pro: "fish-audio/s2.1-pro"
};

// Pro records on the paid route
export const PAID_SPEECH = false;

export function speechModelFor(pro: boolean) {
    return pro && PAID_SPEECH ? SPEECH_MODELS.pro : SPEECH_MODELS.free;
};

function apiKey() {
    const key = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY;
    if (!key) throw new Error("Add EXPO_PUBLIC_OPENROUTER_API_KEY to the .env");
    return key;
};

function isDailyCap(response: Response) {
    return response.status === 429 && response.headers.get("X-RateLimit-Remaining") === "0"
};

async function errorFrom(response: Response) {
    const body = await response.json().catch(() => null);

    if (isDailyCap(response) || body?.error?.metadata?.limit_source === "openrouter_free_tier_daily") {
        const reset = Number(response.headers.get("X-RateLimit-Reset"));
        return new Error(`Today's 50 free requests are used up. They come back at ${reset ? format(reset, "h:mm a") : "midnight UTC"}.`);
    }

    if (response.status == 429) {
        return new Error("The free model are busy right now. Try again in a bit.")
    }

    return new Error(body?.error?.message ?? `Openrouter returned ${response.status}`)
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWithRetry(path: string, body: object, signal?: AbortSignal) {
    for (let attempt = 0; ; attempt++) {
        const response = await fetch(`${BASE_URL}${path}`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiKey()}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body),
            signal,
        });
        // Retrying won't help once the daily free requests are gone
        const busy = (response.status === 429 && !isDailyCap(response)) || response.status === 503;
        if (!busy || attempt === 3) return response;
        await wait(1000 * 2 ** attempt);
    }
};

// One line of a two-voice dialogue; every turn needs its own voice
export type SpeechTurn = { text: string; voice: string };

// A recorded sample of someone's voice, sent with each request to speak in that voice (cloning).
// Fish takes the sample instead of a voice id, and won't take one with a multi-speaker input.
export type VoiceReference = { data: string; format: string };

type SpeechRequest = {
    // Script text, or the turns of a dialogue; inline tags like [excited] are acted out, not read aloud
    input: string | SpeechTurn[];
    // A Fish voice id (library voice); leave it out when sending a reference
    voice?: string;
    reference?: VoiceReference;
    speed?: number;
    // The free route unless a Pro recording passes the paid one (speechModelFor)
    model?: string;
};

// Text to speech. Returns the MP3 bytes and OpenRouter's generation id (used to look up the cost).
export async function createSpeech({ input, voice, reference, speed, model = SPEECH_MODELS.free }: SpeechRequest) {
    const response = await fetchWithRetry("/audio/speech", {
        model,
        input,
        voice,
        input_references: reference ? [{ type: "input_audio", input_audio: reference }] : undefined,
        speed,
        // The default is raw PCM, which won't play as an MP3
        response_format: "mp3",
    });
    if (!response.ok) throw await errorFrom(response);

    return {
        audio: await response.arrayBuffer(),
        generationId: response.headers.get("X-Generation-Id"),
        model
    };
};

