import {
  calculateBlockedUntil,
  checkResendBlock,
  generateVerificationCode,
} from "./verificationHelpers";

describe("calculateBlockedUntil", () => {
  it("возвращает null, если попыток меньше 3", () => {
    // 1. Arrange (Подготовка)
    const now = new Date("2026-12-17T10:00:00.000Z");

    // 2. Act (Действие)
    const result = calculateBlockedUntil(2, now);

    // 3. Assert (Проверка)
    expect(result).toBeNull();
  });

  it("возвращает дату блокировки 2 часа, если попыток 3", () => {
    const now = new Date("2026-12-17T10:00:00.000Z");

    const result = calculateBlockedUntil(3, now);

    expect(result).toBe("2026-12-17T12:00:00.000Z");
  });

  it("возвращает дату блокировки 2 часа, если попыток 5", () => {
    const now = new Date("2026-12-17T10:00:00.000Z");

    const result = calculateBlockedUntil(5, now);

    expect(result).toBe("2026-12-17T12:00:00.000Z");
  });
});

describe("checkResendBlock", () => {
  it("разрешает отправку и возвращает количество попыток, если блокировки нет", () => {
    const now = new Date("2026-12-17T10:00:00.000Z");

    const existingCode = { attempts: 1, blockedUntil: null };

    const result = checkResendBlock(existingCode, now);

    expect(result).toEqual({ effectiveAttempts: 1 });
  });

  it("запрещаем отправку и блокируем попытки", () => {
    const now = new Date("2026-12-17T10:00:00.000Z");

    const existingCode = {
      attempts: 3,
      blockedUntil: "2026-12-17T11:00:00.000Z",
    };

    const result = checkResendBlock(existingCode, now);

    expect(result).toEqual({
      error: {
        status: 429,
        messageRu: "Слишком много попыток: ",
        messageEn: "Too many attempts: ",
      },
    });
  });

  it("время блокировки прошло, разрешаем новую отправку и возвращаем количество попыток", () => {
    const now = new Date("2026-12-17T10:00:00.000Z");

    const existingCode = {
      attempts: 3,
      blockedUntil: "2026-12-17T09:00:00.000Z",
    };

    const result = checkResendBlock(existingCode, now);

    expect(result).toEqual({ effectiveAttempts: 2 });
  });

  it("блокировки нет, слишком много попыток", () => {
    const now = new Date("2026-12-17T10:00:00.000Z");

    const existingCode = {
      attempts: 3,
      blockedUntil: null,
    };

    const result = checkResendBlock(existingCode, now);

    expect(result).toEqual({
      error: {
        status: 429,
        messageRu: "Слишком много попыток.",
        messageEn: "Too many attempts.",
      },
    });
  });
});

describe("generateVerificationCode", () => {
  it("код состоит из 6 цифр, время жизни кода ровно +10 мин", () => {
    const now = new Date("2026-12-17T10:00:00.000Z");

    const result = generateVerificationCode(now);

    expect(result.code).toMatch(/^\d{6}$/);
    expect(result.expires_at).toBe("2026-12-17T10:10:00.000Z");
  });
});
