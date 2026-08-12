const authErrorMessages: Record<string, string> = {
  EMAIL_PASSWORD_SIGN_UP_DISABLED: "Bu Ohhike kurulumunda yeni hesap kaydı kapalı.",
  INVALID_EMAIL: "Geçerli bir e-posta adresi girin.",
  INVALID_EMAIL_OR_PASSWORD: "E-posta adresi veya parola hatalı.",
  INVALID_PASSWORD: "Parola geçersiz.",
  PASSWORD_TOO_LONG: "Parola izin verilen uzunluğu aşıyor.",
  PASSWORD_TOO_SHORT: "Parola en az 8 karakter olmalı.",
  TOO_MANY_REQUESTS: "Çok fazla deneme yapıldı. Biraz bekleyip yeniden deneyin.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Bu e-posta adresiyle zaten bir hesap var.",
};

export function getAuthErrorMessage(
  error?: { code?: string | undefined; message?: string | undefined } | null,
) {
  if (!error) return "Kimlik servisine ulaşılamadı. Lütfen yeniden deneyin.";
  const translatedMessage = error.code ? authErrorMessages[error.code] : undefined;
  if (translatedMessage) return translatedMessage;
  return error.message || "Kimlik işlemi tamamlanamadı.";
}
