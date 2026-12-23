const SUPABASE_URL = "https://zxgxjtnaxaojkvsojbay.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp4Z3hqdG5heGFvamt2c29qYmF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MTkwNjIsImV4cCI6MjExMTk5NTA2Mn0.JeoQBPlDcgxQ7pnfJQEbqe78OcX21FR34uYOXac4bdU";

export const existingSupabase = {
  projectRef: "zxgxjtnaxaojkvsojbay",
  url: SUPABASE_URL,
  activationFunction: "journal-license-activate",
  coachFunction: "drazon-ai-coach",
} as const;

const DEVICE_KEY = "drazon_journal_device_id_v1";
const LICENSE_KEY = "drazon_journal_license_code_v1";
const LICENSE_INFO_KEY = "drazon_journal_license_info_v1";

export type ActivationResult = {
  valid: true;
  device?: unknown;
  maxDevices?: number;
  expiresAt?: string | null;
};

export type StoredLicense = {
  code: string;
  maxDevices?: number;
  expiresAt?: string | null;
  activatedAt: string;
};

async function postFunction<T>(name: string, body: unknown, timeout = 20000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const payload = await response.json().catch(() => ({})) as Record<string, unknown>;
    if (!response.ok) {
      const code = typeof payload.error === "string" ? payload.error : `HTTP ${response.status}`;
      const messages: Record<string, string> = {
        invalid_input: "اطلاعات ارسالی معتبر نیست.",
        license_invalid_or_expired: "کد لایسنس نامعتبر، غیرفعال یا منقضی شده است.",
        device_not_activated: "این دستگاه هنوز فعال نشده است.",
        device_limit_reached: "ظرفیت فعال‌سازی این لایسنس روی دو دستگاه تکمیل شده است.",
        ai_busy: "مربی در این لحظه به‌خاطر شلوغی سرویس نمی‌تواند پاسخ بدهد. لطفاً حدود ۱۵ تا ۳۰ ثانیه صبر کن و دوباره تلاش کن.",
        ai_provider_error: "سرویس هوشمند فعلاً پاسخ نمی‌دهد. کمی بعد دوباره تلاش کن.",
        server_not_configured: "تنظیمات سرویس هوشمند کامل نیست.",
      };
      throw new Error(messages[code] ?? code);
    }
    return payload as T;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("زمان پاسخ سرویس تمام شد. دوباره تلاش کن.");
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export function getOrCreateDeviceId(): string {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

export function getStoredLicense(): StoredLicense | null {
  const code = localStorage.getItem(LICENSE_KEY);
  if (!code) return null;
  try {
    const info = JSON.parse(localStorage.getItem(LICENSE_INFO_KEY) ?? "{}") as Partial<StoredLicense>;
    return { code, activatedAt: info.activatedAt ?? "", maxDevices: info.maxDevices, expiresAt: info.expiresAt };
  } catch {
    return { code, activatedAt: "" };
  }
}

export function saveStoredLicense(code: string, result: ActivationResult): StoredLicense {
  const stored: StoredLicense = {
    code,
    maxDevices: result.maxDevices,
    expiresAt: result.expiresAt,
    activatedAt: new Date().toISOString(),
  };
  localStorage.setItem(LICENSE_KEY, code);
  localStorage.setItem(LICENSE_INFO_KEY, JSON.stringify(stored));
  return stored;
}

export async function validateStoredLicense(): Promise<ActivationResult> {
  const stored = getStoredLicense();
  if (!stored?.code) throw new Error("برای ادامه، ابتدا لایسنس خود را در تنظیمات فعال کن.");
  return activateLicense(stored.code);
}

export async function activateLicense(code: string): Promise<ActivationResult> {
  const normalized = code.trim();
  if (normalized.length < 8) throw new Error("کد مجوز را کامل وارد کن.");
  const result = await postFunction<ActivationResult>(existingSupabase.activationFunction, {
    code: normalized,
    deviceId: getOrCreateDeviceId(),
    deviceLabel: "DRAZON JOURNAL Web",
  });
  if (result.valid !== true) throw new Error("فعال‌سازی مجوز تأیید نشد.");
  saveStoredLicense(normalized, result);
  return result;
}

export async function askCoach(args: {
  message: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  context: unknown;
  images?: Array<{label:string;dataUrl:string}>;
}): Promise<string> {
  const license = getStoredLicense();
  if (!license?.code) throw new Error("برای ارسال پیام به مربی، ابتدا لایسنس را فعال کن.");
  const result = await postFunction<{ answer?: string }>(existingSupabase.coachFunction, {
    code: license.code,
    deviceId: getOrCreateDeviceId(),
    message: args.message.trim(),
    history: args.history.slice(-6),
    context: args.context,
    images: args.images?.slice(0, 3) ?? [],
  }, 60000);
  if (typeof result.answer !== "string" || !result.answer.trim()) {
    throw new Error("پاسخ معتبری از مربی دریافت نشد.");
  }
  return result.answer.trim();
}

export const integrationReady = true;
