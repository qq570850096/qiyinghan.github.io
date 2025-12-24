/**
 * 主应用逻辑
 * Main Application Logic
 * 控制语录页面的所有交互
 */

// DOM元素
const elements = {
  quoteCard: null,
  quoteContent: null,
  quoteAuthor: null,
  quoteTags: null,
  quoteCategory: null,
  refreshBtn: null,
  loadingIndicator: null
};

// 应用状态
const appState = {
  currentQuote: null,
  currentCategory: null,
  isLoading: false,
  hasPendingQuoteRequest: false,
  pendingCategory: null
};

/**
 * 初始化应用
 */
async function initApp() {
  try {
    // 验证登录状态
    await authManager.init();
    if (!authManager.checkSession()) {
      authManager.redirectToPassword();
      return;
    }

    // 获取DOM元素
    getDOMElements();

    // 初始化语录管理器
    await quoteManager.init();

    // 绑定事件
    bindEvents();

    // 显示第一条语录
    await showRandomQuote();

    // 添加页面加载动画
    document.body.classList.add('loaded');

  } catch (error) {
    console.error('应用初始化失败:', error);
    showError(error.message || '初始化失败，请刷新页面');
  }
}

/**
 * 获取DOM元素
 */
function getDOMElements() {
  elements.quoteCard = document.getElementById('quoteCard');
  elements.quoteContent = document.getElementById('quoteContent');
  elements.quoteAuthor = document.getElementById('quoteAuthor');
  elements.quoteTags = document.getElementById('quoteTags');
  elements.quoteCategory = document.getElementById('quoteCategory');
  elements.refreshBtn = document.getElementById('refreshBtn');
  elements.loadingIndicator = document.getElementById('loadingIndicator');
}


/**
 * 显示随机语录
 */
async function showRandomQuote(categoryId) {
  const targetCategory = categoryId === undefined ? appState.currentCategory : categoryId;

  // 如果当前正在加载，则记录一次“待处理”的请求，等待本次渲染完成后再执行
  if (appState.isLoading) {
    appState.hasPendingQuoteRequest = true;
    appState.pendingCategory = targetCategory;
    return;
  }

  try {
    setLoading(true);
    appState.hasPendingQuoteRequest = false;

    // 添加淡出动画
    elements.quoteCard.style.opacity = '0';
    elements.quoteCard.style.transform = 'scale(0.95)';

    // 等待动画完成
    await sleep(300);

    // 获取随机语录
    const quote = quoteManager.getRandomQuote(targetCategory);

    if (!quote) {
      showError('没有可用的语录');
      return;
    }

    // 更新当前语录
    appState.currentQuote = quote;

    // 渲染语录
    renderQuote(quote);

    // 添加淡入动画
    await sleep(50);
    elements.quoteCard.style.opacity = '1';
    elements.quoteCard.style.transform = 'scale(1)';

  } catch (error) {
    console.error('显示语录失败:', error);
    showError('加载语录失败，请重试');
  } finally {
    setLoading(false);

    // 处理加载期间产生的最新一次请求（例如：快速切分类别/连续换一句）
    if (appState.hasPendingQuoteRequest) {
      const pendingCategory = appState.pendingCategory;
      appState.hasPendingQuoteRequest = false;
      appState.pendingCategory = null;
      await showRandomQuote(pendingCategory);
    }
  }
}

/**
 * 渲染语录
 */
function renderQuote(quote) {
  // 渲染内容
  elements.quoteContent.textContent = quote.content;

  // 渲染作者
  if (quote.author && quote.author.trim()) {
    elements.quoteAuthor.textContent = quote.author;
    elements.quoteAuthor.style.display = 'block';
  } else {
    elements.quoteAuthor.style.display = 'none';
  }

  // 渲染分类标签
  if (elements.quoteCategory) {
    elements.quoteCategory.innerHTML = `
      <i class="${getCategoryIcon(quote.categoryId)}"></i>
      <span>${quote.categoryName}</span>
    `;
    elements.quoteCategory.className = `quote-category ${quote.categoryId}`;
  }

  // 渲染标签
  if (quote.tags && Array.isArray(quote.tags) && quote.tags.length > 0) {
    elements.quoteTags.innerHTML = '';
    quote.tags.forEach(tag => {
      const tagEl = document.createElement('span');
      tagEl.className = 'quote-tag';
      tagEl.textContent = tag;
      elements.quoteTags.appendChild(tagEl);
    });
    elements.quoteTags.style.display = 'flex';
  } else {
    elements.quoteTags.style.display = 'none';
  }
}

/**
 * 获取分类图标
 */
function getCategoryIcon(categoryId) {
  const categories = quoteManager.getCategories();
  const category = categories.find(c => c.id === categoryId);
  return category ? category.icon : 'fa-star';
}

/**
 * 绑定事件
 */
function bindEvents() {
  // 刷新按钮
  elements.refreshBtn.addEventListener('click', () => {
    showRandomQuote();
  });

  // 键盘快捷键
  document.addEventListener('keydown', (e) => {
    // 空格键：换一句
    if (e.code === 'Space' && !appState.isLoading) {
      e.preventDefault();
      showRandomQuote();
    }

    // R键：刷新
    if (e.key === 'r' || e.key === 'R') {
      if (!appState.isLoading) {
        e.preventDefault();
        showRandomQuote();
      }
    }
  });

  // 滑动手势（移动端）
  let touchStartX = 0;
  let touchStartY = 0;

  elements.quoteCard.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  });

  elements.quoteCard.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;

    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;

    // 横向滑动大于纵向滑动，且滑动距离大于50px
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
      if (!appState.isLoading) {
        showRandomQuote();
      }
    }
  });
}

/**
 * 设置加载状态
 */
function setLoading(loading) {
  appState.isLoading = loading;

  if (loading) {
    elements.refreshBtn.disabled = true;
    elements.refreshBtn.classList.add('loading');
    const icon = elements.refreshBtn.querySelector('i');
    if (icon) {
      icon.classList.add('fa-spin');
    }
  } else {
    elements.refreshBtn.disabled = false;
    elements.refreshBtn.classList.remove('loading');
    const icon = elements.refreshBtn.querySelector('i');
    if (icon) {
      icon.classList.remove('fa-spin');
    }
  }
}

/**
 * 显示错误
 */
function showError(message) {
  console.error(message);

  // 可以添加一个toast通知或模态框来显示错误
  alert(message);
}

/**
 * 延时函数
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 调试信息
 */
function debugApp() {
  console.group('应用状态 - 调试信息');
  console.log('当前语录:', appState.currentQuote);
  console.log('当前分类:', appState.currentCategory);
  console.log('加载状态:', appState.isLoading);
  console.groupEnd();

  quoteManager.debug();
}

// 将调试函数暴露到全局
window.debugApp = debugApp;

// 页面加载完成后初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
