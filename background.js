chrome.action.onClicked.addListener(async (tab) => {
  if (!tab || typeof tab.id !== 'number') return;

  const setErrorBadge = async () => {
    try {
      await chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: '#CC0000' });
      await chrome.action.setBadgeText({ tabId: tab.id, text: '!' });
    } catch (badgeErr) {
      console.warn('Could not set error badge:', badgeErr);
    }
  };

  // Skip restricted browser pages (chrome://, brave://, about:, Web Store, etc.)
  if (typeof tab.url === 'string' && !/^https?:\/\//i.test(tab.url)) {
    await setErrorBadge();
    return;
  }

  try {
    await chrome.action.setBadgeText({ tabId: tab.id, text: '' });
  } catch (err) {
    console.warn('Could not clear badge:', err);
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js'],
    });
  } catch (err) {
    console.warn('Failed to inject ExtraClip for CVS Coupons:', err);
    await setErrorBadge();
  }
});
