export class AppError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class ErrorMessage {
  static from(error: unknown): string {
    if (error instanceof AppError) return error.message;
    const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : '';
    const messages: Record<string, string> = {
      invalid_credentials: 'Проверьте email и пароль.',
      email_not_confirmed: 'Подтвердите email по ссылке из письма.',
      weak_password: 'Выберите более надёжный пароль.',
      user_already_exists: 'Этот адрес уже зарегистрирован.',
      over_email_send_rate_limit: 'Лимит писем исчерпан. Повторите позже.',
      over_request_rate_limit: 'Слишком много попыток. Повторите позже.',
      provider_disabled: 'Включите провайдер GitHub в Supabase.',
      signup_disabled: 'Регистрация отключена.',
    };
    return (
      messages[code] ?? 'Не удалось выполнить запрос. Проверьте соединение и попробуйте ещё раз.'
    );
  }
}
