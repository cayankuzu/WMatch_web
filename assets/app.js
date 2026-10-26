(function () {
  const fallbackConfig = {
    appDeepLinkBase: 'wmatch://auth/callback',
    resetDeepLinkBase: 'wmatch://auth/reset-password',
    supabaseUrl: '',
    supabaseAnonKey: '',
    supportEmail: 'memodee333@gmail.com',
    privacyEmail: 'memodee333@gmail.com',
    safetyEmail: 'memodee333@gmail.com',
    appStoreUrl: '#',
    playStoreUrl: '#',
  };

  const runtimeConfig = window.WMATCH_PUBLIC_CONFIG || {};
  const config = { ...fallbackConfig, ...runtimeConfig };
  const allowedOtpTypes = new Set(['signup', 'invite', 'magiclink', 'recovery', 'email_change', 'email']);
  const minPasswordLength = 8;
  const maxPasswordLength = 72;
  let supabaseClientPromise;

  function readAuthParam(name) {
    const hash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
    const query = window.location.search.startsWith('?') ? window.location.search.slice(1) : '';
    const params = new URLSearchParams([query, hash].filter(Boolean).join('&'));
    return params.get(name);
  }

  function buildDeepLink(baseUrl, includeAuthParams) {
    const query = includeAuthParams ? window.location.search || '' : '';
    const hash = includeAuthParams && window.location.hash.startsWith('#') ? window.location.hash : '';
    return `${baseUrl}${query}${hash}`;
  }

  function getBasePath() {
    const pathname = window.location.pathname || '/';

    if (pathname.endsWith('/index.html')) {
      return pathname.slice(0, -'index.html'.length);
    }

    return pathname.endsWith('/') ? pathname : `${pathname}/`;
  }

  function setText(selector, value) {
    document.querySelectorAll(selector).forEach((node) => {
      node.textContent = value;
    });
  }

  function setLink(selector, href) {
    document.querySelectorAll(selector).forEach((node) => {
      node.setAttribute('href', href);
    });
  }

  function setHidden(node, hidden) {
    if (!node) {
      return;
    }

    node.classList.toggle('hidden', hidden);
  }

  function normalizeOtpType(type) {
    return allowedOtpTypes.has(type || '') ? type : null;
  }

  function matchesExpectedType(expectedType, actualType) {
    if (!expectedType || !actualType) {
      return true;
    }

    if (Array.isArray(expectedType)) {
      return expectedType.includes(actualType);
    }

    return expectedType === actualType;
  }

  function stripAuthParamsFromUrl() {
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  function humanizeAuthError(message, authType) {
    const normalized = String(message || '').toLowerCase();

    if (!normalized) {
      return 'Bağlantı doğrulanamadı. E-postandaki en güncel bağlantıyı yeniden açmayı dene.';
    }

    if (normalized.includes('expired') || normalized.includes('invalid') || normalized.includes('otp')) {
      return authType === 'reset'
        ? 'Bu şifre sıfırlama bağlantısı artık geçerli değil. Uygulamadan yeni bir bağlantı isteyip tekrar dene.'
        : 'Bu doğrulama bağlantısı artık geçerli değil. Yeni bir doğrulama e-postası isteyip tekrar dene.';
    }

    if (normalized.includes('same password')) {
      return 'Yeni şifren mevcut şifrenle aynı olamaz.';
    }

    if (normalized.includes('weak password')) {
      return `Şifre ${minPasswordLength}-${maxPasswordLength} karakter arasında olmalı.`;
    }

    return message;
  }

  function validatePassword(password, confirmation) {
    if (password.length < minPasswordLength) {
      return `Şifre en az ${minPasswordLength} karakter olmalı.`;
    }

    if (password.length > maxPasswordLength) {
      return `Şifre en fazla ${maxPasswordLength} karakter olabilir.`;
    }

    if (password !== confirmation) {
      return 'Girdiğin iki şifre birbiriyle eşleşmiyor.';
    }

    return null;
  }

  function setAuthState(statusNode, summaryNode, detailNode, state) {
    const titleNode = document.querySelector('[data-auth-title]');
    const panelNode = document.querySelector('[data-auth-panel]');

    if (titleNode && state.title) {
      titleNode.textContent = state.title;
    }

    if (panelNode) {
      panelNode.className = `auth-panel ${state.variant}`;
    }

    if (statusNode) {
      statusNode.className = `auth-status ${state.variant}`;
      statusNode.textContent = state.status;
    }

    if (summaryNode) {
      summaryNode.textContent = state.summary;
    }

    if (detailNode) {
      detailNode.textContent = state.detail;
    }
  }

  function setButtonBusy(button, busyLabel, idleLabel, isBusy) {
    if (!button) {
      return;
    }

    button.disabled = isBusy;
    button.textContent = isBusy ? busyLabel : idleLabel;
  }

  async function getSupabaseClient() {
    if (!config.supabaseUrl || !config.supabaseAnonKey) {
      throw new Error('Supabase doğrulama ayarları eksik.');
    }

    if (!supabaseClientPromise) {
      supabaseClientPromise = import('https://esm.sh/@supabase/supabase-js@2').then(({ createClient }) =>
        createClient(config.supabaseUrl, config.supabaseAnonKey, {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
          },
        }),
      );
    }

    return supabaseClientPromise;
  }

  async function establishSessionFromUrl(expectedType) {
    const accessToken = readAuthParam('access_token');
    const refreshToken = readAuthParam('refresh_token');
    const type = readAuthParam('type');
    const tokenHash = readAuthParam('token_hash');
    const errorDescription = readAuthParam('error_description');
    const errorCode = readAuthParam('error_code');

    if (errorDescription || errorCode) {
      throw new Error(errorDescription || errorCode || 'Bağlantı doğrulanamadı.');
    }

    const supabase = await getSupabaseClient();

    if (accessToken && refreshToken) {
      const { error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      if (error) {
        throw error;
      }

      if (!matchesExpectedType(expectedType, type)) {
        throw new Error('Bağlantı beklenen işlem için oluşturulmamış.');
      }

      stripAuthParamsFromUrl();
      return supabase;
    }

    const otpType = normalizeOtpType(type);

    if (tokenHash && otpType) {
      if (!matchesExpectedType(expectedType, otpType)) {
        throw new Error('Bağlantı beklenen işlem için oluşturulmamış.');
      }

      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: otpType,
      });

      if (error) {
        throw error;
      }

      stripAuthParamsFromUrl();
      return supabase;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      throw new Error('Bağlantı eksik veya geçersiz görünüyor.');
    }

    return supabase;
  }

  function bootPolicyPages() {
    setText('[data-support-email]', config.supportEmail);
    setText('[data-privacy-email]', config.privacyEmail);
    setText('[data-safety-email]', config.safetyEmail);
    setLink('[data-support-email-link]', `mailto:${config.supportEmail}`);
    setLink('[data-privacy-email-link]', `mailto:${config.privacyEmail}`);
    setLink('[data-safety-email-link]', `mailto:${config.safetyEmail}`);
    setLink('[data-app-store-link]', config.appStoreUrl);
    setLink('[data-play-store-link]', config.playStoreUrl);
  }

  function configureAppLink(openButton) {
    if (!openButton) {
      return;
    }

    openButton.setAttribute('href', buildDeepLink(config.appDeepLinkBase, false));
  }

  async function bootResetPage() {
    const openButton = document.querySelector('[data-open-app]');
    const formNode = document.querySelector('[data-reset-form]');
    const passwordNode = document.querySelector('[data-reset-password]');
    const confirmationNode = document.querySelector('[data-reset-password-confirm]');
    const submitNode = document.querySelector('[data-reset-submit]');
    const statusNode = document.querySelector('[data-auth-status]');
    const summaryNode = document.querySelector('[data-auth-summary]');
    const detailNode = document.querySelector('[data-auth-detail]');

    configureAppLink(openButton);
    setHidden(openButton, true);
    setHidden(formNode, true);

    setAuthState(statusNode, summaryNode, detailNode, {
      variant: 'warning',
      title: 'Bağlantı doğrulanıyor',
      status: 'Bağlantı doğrulanıyor',
      summary: 'Güvenli sıfırlama bağlantın kontrol ediliyor.',
      detail: 'İşlem tamamlanınca form açılacak.',
    });

    let supabase;

    try {
      supabase = await establishSessionFromUrl('recovery');
    } catch (error) {
      setAuthState(statusNode, summaryNode, detailNode, {
        variant: 'error',
        title: 'Bağlantı kullanılamıyor',
        status: 'Bağlantı kullanılamıyor',
        summary: 'Sıfırlama bağlantısı geçersiz veya süresi dolmuş.',
        detail: humanizeAuthError(error instanceof Error ? error.message : '', 'reset'),
      });
      return;
    }

    setHidden(formNode, false);
    setAuthState(statusNode, summaryNode, detailNode, {
      variant: 'success',
      title: 'Bağlantı doğrulandı',
      status: 'Bağlantı doğrulandı',
      summary: 'Yeni şifreni iki kez girerek güncelleyebilirsin.',
      detail: `Şifren ${minPasswordLength} ile ${maxPasswordLength} karakter arasında olmalı.`,
    });

    formNode.addEventListener('submit', async (event) => {
      event.preventDefault();

      const password = passwordNode ? passwordNode.value : '';
      const confirmation = confirmationNode ? confirmationNode.value : '';
      const validationError = validatePassword(password, confirmation);

      if (validationError) {
        setAuthState(statusNode, summaryNode, detailNode, {
          variant: 'error',
          title: 'Şifre güncellenemedi',
          status: 'Şifre güncellenemedi',
          summary: 'Girdiğin şifreler kabul edilmedi.',
          detail: validationError,
        });
        return;
      }

      setButtonBusy(submitNode, 'Güncelleniyor...', 'Şifreyi güncelle', true);
      setAuthState(statusNode, summaryNode, detailNode, {
        variant: 'warning',
        title: 'Güncelleniyor...',
        status: 'Güncelleniyor...',
        summary: 'Yeni şifren güvenli biçimde kaydediliyor.',
        detail: 'Bu sayfayı kapatma.',
      });

      try {
        const { error } = await supabase.auth.updateUser({ password });

        if (error) {
          throw error;
        }

        setHidden(formNode, true);
        setHidden(openButton, false);
        setAuthState(statusNode, summaryNode, detailNode, {
          variant: 'success',
          title: 'Şifren güncellendi',
          status: 'Şifren güncellendi',
          summary: 'Yeni şifren kaydedildi.',
          detail: 'Artık WMatch uygulamasına dönüp yeni şifrenle giriş yapabilirsin.',
        });

        try {
          await supabase.auth.signOut();
        } catch (_ignored) {
          // Static page flow does not depend on sign-out succeeding.
        }
      } catch (error) {
        setAuthState(statusNode, summaryNode, detailNode, {
          variant: 'error',
          title: 'Şifre güncellenemedi',
          status: 'Şifre güncellenemedi',
          summary: 'Girdiğin şifreler kabul edilmedi.',
          detail: humanizeAuthError(error instanceof Error ? error.message : '', 'reset'),
        });
      } finally {
        setButtonBusy(submitNode, 'Güncelleniyor...', 'Şifreyi güncelle', false);
      }
    });
  }

  async function bootVerifyPage() {
    const openButton = document.querySelector('[data-open-app]');
    const statusNode = document.querySelector('[data-auth-status]');
    const summaryNode = document.querySelector('[data-auth-summary]');
    const detailNode = document.querySelector('[data-auth-detail]');

    configureAppLink(openButton);
    setAuthState(statusNode, summaryNode, detailNode, {
      variant: 'warning',
      title: 'Bağlantı işleniyor',
      status: 'Bağlantı işleniyor',
      summary: 'E-posta doğrulama isteğin kontrol ediliyor.',
      detail: 'İşlem tamamlanınca sonucu burada göreceksin.',
    });

    try {
      const supabase = await establishSessionFromUrl(['signup', 'email', 'magiclink']);

      setAuthState(statusNode, summaryNode, detailNode, {
        variant: 'success',
        title: 'Mail doğrulandı',
        status: 'Mail doğrulandı',
        summary: 'Hesabın başarıyla doğrulandı.',
        detail: 'İstersen şimdi uygulamaya dönüp giriş yapabilirsin.',
      });

      try {
        await supabase.auth.signOut();
      } catch (_ignored) {
        // Static page flow does not depend on sign-out succeeding.
      }
    } catch (error) {
      setAuthState(statusNode, summaryNode, detailNode, {
        variant: 'error',
        title: 'Doğrulama tamamlanamadı',
        status: 'Bağlantı kullanılamıyor',
        summary: 'Mail doğrulama bağlantısı kullanılamadı.',
        detail: humanizeAuthError(error instanceof Error ? error.message : '', 'verify'),
      });
    }
  }

  async function bootAuthPage() {
    const authType = document.body.dataset.authType;

    if (!authType) {
      return;
    }

    if (authType === 'reset') {
      await bootResetPage();
      return;
    }

    if (authType === 'verify') {
      await bootVerifyPage();
    }
  }

  function bootRootAuthFallback() {
    const authType = document.body.dataset.authType;

    if (authType) {
      return;
    }

    const type = readAuthParam('type');
    const accessToken = readAuthParam('access_token');
    const refreshToken = readAuthParam('refresh_token');
    const tokenHash = readAuthParam('token_hash');

    if (!type || (!accessToken && !refreshToken && !tokenHash)) {
      return;
    }

    const basePath = getBasePath();
    const targetPath = type === 'recovery' ? 'auth/reset-password/' : 'auth/verify/';
    const query = window.location.search || '';
    const hash = window.location.hash.startsWith('#') ? window.location.hash : '';
    const nextUrl = `${window.location.origin}${basePath}${targetPath}${query}${hash}`;

    window.location.replace(nextUrl);
  }

  function bootLandingMock() {
    const viewer = document.querySelector('[data-mock-viewer]');
    const label = document.querySelector('[data-mock-label]');

    if (!viewer || !label) {
      return;
    }

    const showAlternateLabel = () => {
      label.textContent = 'Eşleş  ↔  İzle';
    };

    const showPrimaryLabel = () => {
      label.textContent = 'İzle  ↔  Eşleş';
    };

    viewer.addEventListener('pointerenter', showAlternateLabel);
    viewer.addEventListener('pointerleave', showPrimaryLabel);
    viewer.addEventListener('focus', showAlternateLabel);
    viewer.addEventListener('blur', showPrimaryLabel);
  }

  async function main() {
    bootPolicyPages();
    bootLandingMock();
    bootRootAuthFallback();
    await bootAuthPage();
  }

  void main();
})();
