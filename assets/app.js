(function () {
  const fallbackConfig = {
    appDeepLinkBase: 'wmatch://auth/callback',
    resetDeepLinkBase: 'wmatch://auth/reset-password',
    supportEmail: 'support@wmatch.app',
    privacyEmail: 'privacy@wmatch.app',
    safetyEmail: 'safety@wmatch.app',
    appStoreUrl: '#',
    playStoreUrl: '#',
  };

  const runtimeConfig = window.WMATCH_PUBLIC_CONFIG || {};
  const config = { ...fallbackConfig, ...runtimeConfig };

  function readHashParam(name) {
    const hash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
    const params = new URLSearchParams(hash);
    return params.get(name);
  }

  function buildDeepLink(baseUrl) {
    const hash = window.location.hash.startsWith('#') ? window.location.hash : '';
    return `${baseUrl}${hash}`;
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

  function bootAuthPage() {
    const authType = document.body.dataset.authType;

    if (!authType) {
      return;
    }

    const hasSessionTokens = Boolean(readHashParam('access_token') && readHashParam('refresh_token'));
    const openButton = document.querySelector('[data-open-app]');
    const statusNode = document.querySelector('[data-auth-status]');
    const summaryNode = document.querySelector('[data-auth-summary]');
    const detailNode = document.querySelector('[data-auth-detail]');
    const deepLinkTarget = authType === 'reset' ? config.resetDeepLinkBase : config.appDeepLinkBase;

    if (openButton) {
      openButton.setAttribute('href', buildDeepLink(deepLinkTarget));
    }

    if (!hasSessionTokens) {
      if (statusNode) {
        statusNode.className = 'auth-status warning';
        statusNode.textContent = 'Mail baglantisi acildi';
      }

      if (summaryNode) {
        summaryNode.textContent = authType === 'reset'
          ? 'Sifre sifirlama baglantisi acildi. Uygulama otomatik acilmadiysa asagidaki butonu kullan.'
          : 'Dogrulama tamamlandi. Uygulama otomatik acilmadiysa asagidaki butonu kullan.';
      }

      if (detailNode) {
        detailNode.textContent = 'Ayni cihazda WMatch uygulamasi kuruluysa dogrudan uygulamaya devam edebilirsin.';
      }

      return;
    }

    if (statusNode) {
      statusNode.className = 'auth-status success';
      statusNode.textContent = authType === 'reset' ? 'Sifre sifirlama hazir' : 'Mail dogrulandi';
    }

    if (summaryNode) {
      summaryNode.textContent = authType === 'reset'
        ? 'Yeni sifreni belirlemek icin uygulamaya guvenli sekilde geri donebilirsin.'
        : 'Hesabin dogrulandi. WMatch uygulamasina guvenli sekilde geri donebilirsin.';
    }

    if (detailNode) {
      detailNode.textContent = 'Buton calismazsa ayni cihazda uygulamanin kurulu oldugundan emin ol ve tekrar dene.';
    }

    setTimeout(() => {
      window.location.href = buildDeepLink(deepLinkTarget);
    }, 1200);
  }

  bootPolicyPages();
  bootAuthPage();
})();
