/**
 * 贺卡应用逻辑
 * Cards Application Logic
 * 处理贺卡模态框、信封交互和贺卡展示
 */

(() => {

// ==================== 全局状态 Global State ====================

let currentCardId = null; // 当前查看的贺卡ID

// 信封动画时长（需与CSS动画保持一致）
const ENVELOPE_ANIMATION = {
  openMs: 1100, // flap(800ms) + rise(600ms, delay 400ms) ≈ 1000ms
  closeMs: 900 // close flap(600ms, delay 300ms) ≈ 900ms
};

// ==================== DOM元素 DOM Elements ====================

const cardsElements = {
  // 贺卡按钮和徽章
  cardsBtn: document.getElementById('cardsBtn'),
  cardsBadge: document.getElementById('cardsBadge'),

  // 贺卡列表模态框
  cardsModal: document.getElementById('cardsModal'),
  cardsModalOverlay: document.getElementById('cardsModalOverlay'),
  closeCardsModal: document.getElementById('closeCardsModal'),
  envelopesGrid: document.getElementById('envelopesGrid'),
  emptyState: document.getElementById('emptyState'),
  totalCards: document.getElementById('totalCards'),
  unreadCards: document.getElementById('unreadCards'),

  // 贺卡详情模态框
  cardModal: document.getElementById('cardModal'),
  cardModalOverlay: document.getElementById('cardModalOverlay'),
  backToCards: document.getElementById('backToCards'),
  cardDetail: document.getElementById('cardDetail')
};

// ==================== 工具函数 Utilities ====================

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getCardPreviewSnippet(card) {
  const bodyText = card?.content?.body || card?.content?.blessing || '';
  const firstLine = String(bodyText)
    .split('\n')
    .map(line => line.trim())
    .find(line => line.length > 0) || '';

  if (!firstLine) return '';
  const maxLen = 28;
  return firstLine.length > maxLen ? `${firstLine.slice(0, maxLen)}…` : firstLine;
}

// ==================== 初始化 Initialization ====================

/**
 * 初始化贺卡系统
 */
async function initCards() {
  try {
    // 初始化贺卡管理器
    const success = await cardManager.init();

    if (success) {
      // 同步本地存储的已读状态
      cardManager.syncReadStatus();

      // 更新徽章
      updateBadge();

      // 绑定事件监听器
      bindCardsEvents();

      console.log('贺卡系统初始化成功');
    } else {
      console.warn('贺卡数据加载失败');
    }
  } catch (error) {
    console.error('贺卡系统初始化错误:', error);
  }
}

// ==================== 徽章更新 Badge Update ====================

/**
 * 更新未读贺卡徽章
 */
function updateBadge() {
  const unreadCount = cardManager.getUnreadCount();
  cardsElements.cardsBadge.textContent = unreadCount;

  // 如果有未读贺卡，添加脉冲动画
  if (unreadCount > 0) {
    cardsElements.cardsBadge.classList.add('badge-pulse');
  } else {
    cardsElements.cardsBadge.classList.remove('badge-pulse');
  }
}

// ==================== 事件绑定 Event Binding ====================

/**
 * 绑定所有事件监听器
 */
function bindCardsEvents() {
  // 打开贺卡列表
  cardsElements.cardsBtn.addEventListener('click', openCardsModal);

  // 关闭贺卡列表
  cardsElements.closeCardsModal.addEventListener('click', closeCardsModal);
  cardsElements.cardsModalOverlay.addEventListener('click', closeCardsModal);

  // 返回贺卡列表
  cardsElements.backToCards.addEventListener('click', closeCardDetail);
  cardsElements.cardModalOverlay.addEventListener('click', closeCardDetail);

  // ESC键关闭模态框
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (cardsElements.cardModal.classList.contains('active')) {
        closeCardDetail();
      } else if (cardsElements.cardsModal.classList.contains('active')) {
        closeCardsModal();
      }
    }
  });
}

// ==================== 贺卡列表模态框 Cards List Modal ====================

/**
 * 打开贺卡列表模态框
 */
function openCardsModal() {
  // 显示模态框
  cardsElements.cardsModal.classList.add('active');
  document.body.style.overflow = 'hidden';

  // 渲染贺卡列表
  renderCards();

  // 更新统计
  updateStats();

  // 添加打开动画
  setTimeout(() => {
    cardsElements.cardsModal.querySelector('.cards-modal-content').style.transform = 'translateY(0)';
    cardsElements.cardsModal.querySelector('.cards-modal-content').style.opacity = '1';
  }, 10);
}

/**
 * 关闭贺卡列表模态框
 */
function closeCardsModal() {
  // 移除动画类
  cardsElements.cardsModal.querySelector('.cards-modal-content').style.transform = 'translateY(20px)';
  cardsElements.cardsModal.querySelector('.cards-modal-content').style.opacity = '0';

  // 延迟隐藏
  setTimeout(() => {
    cardsElements.cardsModal.classList.remove('active');
    document.body.style.overflow = '';
  }, 300);
}

/**
 * 更新统计数据
 */
function updateStats() {
  const stats = cardManager.getStatistics();
  cardsElements.totalCards.textContent = stats.totalCards;
  cardsElements.unreadCards.textContent = stats.unreadCards;
}

/**
 * 渲染贺卡列表
 */
function renderCards() {
  const cards = cardManager.getAllCards();

  // 如果没有贺卡，显示空状态
  if (cards.length === 0) {
    cardsElements.envelopesGrid.classList.add('hidden');
    cardsElements.emptyState.classList.remove('hidden');
    return;
  }

  // 隐藏空状态，显示列表
  cardsElements.emptyState.classList.add('hidden');
  cardsElements.envelopesGrid.classList.remove('hidden');

  // 清空现有内容
  cardsElements.envelopesGrid.innerHTML = '';

  // 渲染每张贺卡
  cards.forEach((card, index) => {
    const envelopeEl = createEnvelopeElement(card, index);
    cardsElements.envelopesGrid.appendChild(envelopeEl);
  });
}

/**
 * 创建单个信封元素
 * @param {Object} card - 贺卡对象
 * @param {number} index - 索引
 * @returns {HTMLElement} 信封元素
 */
function createEnvelopeElement(card, index) {
  const div = document.createElement('div');
  div.className = `envelope-item ${card.isNew ? 'unread' : ''}`;
  div.dataset.cardId = card.id;

  // 设置信封颜色
  const envelopeColor = card.envelope?.color || '#d4a574';

  div.innerHTML = `
    <div class="envelope" style="--envelope-color: ${envelopeColor}">
      <!-- 信封背面 -->
      <div class="envelope-back">
        <div class="envelope-seal">${card.envelope?.seal || '💝'}</div>
      </div>

      <!-- 信封翻盖 -->
      <div class="envelope-flap"></div>

      <!-- 信封正面 -->
      <div class="envelope-front">
        <div class="envelope-stamp">${card.envelope?.stamp || '🎁'}</div>
      </div>

      <!-- 贺卡预览（打开时显示） -->
      <div class="envelope-preview">
        <h3>${card.title}</h3>
        <p class="preview-date">${cardManager.formatDate(card.date)}</p>
        ${getCardPreviewSnippet(card) ? `<p class="preview-snippet">${getCardPreviewSnippet(card)}</p>` : ''}
      </div>
    </div>

    <!-- 未读徽章 -->
    ${card.isNew ? '<span class="envelope-badge">新</span>' : ''}

    <!-- 贺卡信息 -->
    <div class="envelope-info">
      <h4 class="envelope-title">${card.title}</h4>
      <p class="envelope-date">${cardManager.getRelativeTime(card.date)}</p>
      <span class="envelope-occasion">${card.occasion || '祝福'}</span>
    </div>
  `;

  // 绑定点击事件
  div.addEventListener('click', () => {
    openEnvelopeThenCard(card.id, div);
  });

  return div;
}

// ==================== 贺卡详情模态框 Card Detail Modal ====================

/**
 * 信封打开 -> 抽出信纸 -> 展示贺卡详情
 */
async function openEnvelopeThenCard(cardId, envelopeEl) {
  if (!envelopeEl || envelopeEl.classList.contains('opening') || envelopeEl.classList.contains('closing')) {
    return;
  }

  envelopeEl.classList.add('opening');

  // 等待信封打开与信纸上升完成
  await sleep(ENVELOPE_ANIMATION.openMs);

  // 打开贺卡详情
  openCard(cardId);

  // 信封复位（轻微收回）
  envelopeEl.classList.add('closing');
  setTimeout(() => {
    envelopeEl.classList.remove('opening', 'closing');
  }, ENVELOPE_ANIMATION.closeMs);
}

/**
 * 打开贺卡详情
 * @param {string} cardId - 贺卡ID
 */
function openCard(cardId) {
  currentCardId = cardId;
  const card = cardManager.getCardById(cardId);

  if (!card) {
    console.error('贺卡不存在:', cardId);
    return;
  }

  // 渲染贺卡内容
  renderCardDetail(card);

  // 先显示贺卡模态框
  cardsElements.cardModal.classList.add('active');

  // 添加打开动画
  setTimeout(() => {
    const cardMain = cardsElements.cardModal.querySelector('.card-main');
    cardMain.style.transform = 'scale(1)';
    cardMain.style.opacity = '1';
  }, 10);

  // 标记为已读
  if (card.isNew) {
    setTimeout(() => {
      cardManager.markAsRead(cardId);
      updateBadge();
      updateStats();

      // 更新列表中的未读状态
      const envelopeEl = document.querySelector(`[data-card-id="${cardId}"]`);
      if (envelopeEl) {
        envelopeEl.classList.remove('unread');
        const badge = envelopeEl.querySelector('.envelope-badge');
        if (badge) {
          badge.remove();
        }
      }
    }, 1500); // 延迟标记，让用户看到打开动画
  }
}

/**
 * 关闭贺卡详情
 */
function closeCardDetail() {
  // 移除动画类
  const cardMain = cardsElements.cardModal.querySelector('.card-main');
  cardMain.style.transform = 'scale(0.8)';
  cardMain.style.opacity = '0';

  // 延迟隐藏
  setTimeout(() => {
    cardsElements.cardModal.classList.remove('active');
    currentCardId = null;
  }, 300);
}

/**
 * 渲染贺卡详情内容
 * @param {Object} card - 贺卡对象
 */
function renderCardDetail(card) {
  const content = card.content || {};

  if (card.template === 'christmas-double-door') {
    const englishTitle = content.englishTitle || 'Merry Christmas';
    const blessing = content.blessing || content.body || '';
    const signature = content.signature || '';

    cardsElements.cardDetail.innerHTML = `
      <div class="christmas-double-door" id="christmasDoubleDoor" role="group" aria-label="圣诞双开门贺卡">
        <div class="christmas-door christmas-door-left" aria-hidden="true">
          <div class="christmas-door-decor">🎄</div>
          <div class="christmas-door-ribbon"></div>
        </div>

        <div class="christmas-door christmas-door-right" aria-hidden="true">
          <div class="christmas-door-decor">🎁</div>
          <div class="christmas-door-ribbon"></div>
        </div>

        <div class="christmas-inside">
          <div class="christmas-sparkles" aria-hidden="true"></div>

          <div class="christmas-message">
            <div class="christmas-script">${englishTitle}</div>
            <div class="christmas-blessing">${formatCardBody(blessing)}</div>
            ${signature ? `<div class="christmas-signature">— ${signature}</div>` : ''}
          </div>

          <div class="christmas-emoji-burst" aria-hidden="true">
            <span style="--delay: 0ms;"><span class="emoji">🎅</span></span>
            <span style="--delay: 80ms;"><span class="emoji">🎄</span></span>
            <span style="--delay: 160ms;"><span class="emoji">✨</span></span>
            <span style="--delay: 240ms;"><span class="emoji">🎁</span></span>
            <span style="--delay: 320ms;"><span class="emoji">❄️</span></span>
            <span style="--delay: 400ms;"><span class="emoji">🎉</span></span>
            <span style="--delay: 480ms;"><span class="emoji">🦌</span></span>
            <span style="--delay: 560ms;"><span class="emoji">🌟</span></span>
            <span style="--delay: 640ms;"><span class="emoji">🍪</span></span>
            <span style="--delay: 720ms;"><span class="emoji">🔔</span></span>
          </div>
        </div>
      </div>
    `;

    // 触发“开门”动画（稍等卡片缩放入场）
    setTimeout(() => {
      const el = document.getElementById('christmasDoubleDoor');
      if (el) el.classList.add('is-open');
    }, 450);

    return;
  }

  cardsElements.cardDetail.innerHTML = `
    <!-- 贺卡头部 -->
    <div class="card-header">
      <div class="card-date">
        <i class="fas fa-calendar-alt"></i>
        ${cardManager.formatDate(card.date)}
      </div>
      <div class="card-occasion">${card.occasion || '祝福'}</div>
    </div>

    <!-- 贺卡内容 -->
    <div class="card-content">
      <h2 class="card-title">${card.title}</h2>

      ${content.greeting ? `<p class="card-greeting">${content.greeting}</p>` : ''}

      <div class="card-body">${formatCardBody(content.body || '')}</div>

      ${content.signature ? `<p class="card-signature">—— ${content.signature}</p>` : ''}

      ${content.postscript ? `<p class="card-postscript">${content.postscript}</p>` : ''}
    </div>

    <!-- 贺卡底部 -->
    <div class="card-footer">
      <div class="card-decorations">
        ${card.envelope?.seal || '💝'} ${card.envelope?.stamp || '🎁'}
      </div>
    </div>
  `;
}

/**
 * 格式化贺卡正文（将\n转换为<br>）
 * @param {string} text - 原始文本
 * @returns {string} 格式化后的HTML
 */
function formatCardBody(text) {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .map(line => `<p>${line}</p>`)
    .join('');
}

// ==================== 页面加载时初始化 Initialize on Load ====================

// 等待页面加载完成后初始化贺卡系统
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCards);
} else {
  initCards();
}

})();
