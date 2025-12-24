/**
 * 贺卡管理模块
 * Cards Management Module
 * 负责加载、管理和展示贺卡
 */

class CardManager {
  constructor() {
    this.cards = [];
    this.settings = {};
    this.dataPath = 'assets/data/cards.json';
  }

  /**
   * 初始化贺卡管理器，加载数据
   */
  async init() {
    try {
      const response = await fetch(this.dataPath);
      if (!response.ok) {
        throw new Error(`贺卡数据加载失败: ${response.status}`);
      }

      const data = await response.json();
      this.cards = data.cards || [];
      this.settings = data.settings || {};

      return true;
    } catch (error) {
      console.error('贺卡数据加载错误:', error);
      // 如果加载失败，使用空数组（不影响主功能）
      this.cards = [];
      return false;
    }
  }

  /**
   * 获取所有贺卡
   * @returns {Array} 贺卡列表
   */
  getAllCards() {
    return this.sortCards(this.cards);
  }

  /**
   * 获取未读贺卡
   * @returns {Array} 未读贺卡列表
   */
  getUnreadCards() {
    return this.cards.filter(card => card.isNew || !card.readAt);
  }

  /**
   * 获取已读贺卡
   * @returns {Array} 已读贺卡列表
   */
  getReadCards() {
    return this.cards.filter(card => !card.isNew && card.readAt);
  }

  /**
   * 根据ID获取贺卡
   * @param {string} cardId - 贺卡ID
   * @returns {Object|null} 贺卡对象
   */
  getCardById(cardId) {
    return this.cards.find(card => card.id === cardId) || null;
  }

  /**
   * 按场合分类获取贺卡
   * @param {string} occasion - 场合名称
   * @returns {Array} 该场合的贺卡列表
   */
  getCardsByOccasion(occasion) {
    return this.cards.filter(card => card.occasion === occasion);
  }

  /**
   * 标记贺卡为已读
   * @param {string} cardId - 贺卡ID
   */
  markAsRead(cardId) {
    const card = this.getCardById(cardId);
    if (card) {
      card.isNew = false;
      card.readAt = new Date().toISOString();
      this.saveReadStatus(cardId);
    }
  }

  /**
   * 保存已读状态到本地存储
   * @param {string} cardId - 贺卡ID
   */
  saveReadStatus(cardId) {
    try {
      const readCards = this.getReadCardsFromStorage();
      if (!readCards.includes(cardId)) {
        readCards.push(cardId);
        localStorage.setItem('qiyinghan_read_cards', JSON.stringify(readCards));
      }
    } catch (error) {
      console.warn('保存已读状态失败:', error);
    }
  }

  /**
   * 从本地存储获取已读贺卡ID列表
   * @returns {Array} 已读贺卡ID数组
   */
  getReadCardsFromStorage() {
    try {
      const stored = localStorage.getItem('qiyinghan_read_cards');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.warn('读取已读状态失败:', error);
      return [];
    }
  }

  /**
   * 同步本地存储的已读状态
   */
  syncReadStatus() {
    const readCards = this.getReadCardsFromStorage();
    readCards.forEach(cardId => {
      const card = this.getCardById(cardId);
      if (card) {
        card.isNew = false;
        if (!card.readAt) {
          card.readAt = new Date().toISOString();
        }
      }
    });
  }

  /**
   * 获取未读数量
   * @returns {number} 未读贺卡数量
   */
  getUnreadCount() {
    return this.getUnreadCards().length;
  }

  /**
   * 检查是否有新贺卡
   * @returns {boolean} 是否有新贺卡
   */
  hasNewCards() {
    return this.getUnreadCount() > 0;
  }

  /**
   * 排序贺卡
   * @param {Array} cards - 贺卡数组
   * @returns {Array} 排序后的贺卡数组
   */
  sortCards(cards) {
    const sortBy = this.settings.sortBy || 'date';
    const order = this.settings.order || 'desc';

    const sorted = [...cards].sort((a, b) => {
      if (sortBy === 'date') {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return order === 'desc' ? dateB - dateA : dateA - dateB;
      }
      return 0;
    });

    // 未读的总是排在前面
    return sorted.sort((a, b) => {
      if (a.isNew && !b.isNew) return -1;
      if (!a.isNew && b.isNew) return 1;
      return 0;
    });
  }

  /**
   * 搜索贺卡
   * @param {string} keyword - 搜索关键词
   * @returns {Array} 匹配的贺卡列表
   */
  searchCards(keyword) {
    if (!keyword || keyword.trim() === '') {
      return this.getAllCards();
    }

    const lowerKeyword = keyword.toLowerCase().trim();

    return this.cards.filter(card => {
      // 搜索标题
      if (card.title.toLowerCase().includes(lowerKeyword)) {
        return true;
      }

      // 搜索内容
      if (card.content && card.content.body) {
        if (card.content.body.toLowerCase().includes(lowerKeyword)) {
          return true;
        }
      }

      // 搜索场合
      if (card.occasion && card.occasion.toLowerCase().includes(lowerKeyword)) {
        return true;
      }

      // 搜索关键词
      if (card.metadata && card.metadata.keywords) {
        return card.metadata.keywords.some(kw =>
          kw.toLowerCase().includes(lowerKeyword)
        );
      }

      return false;
    });
  }

  /**
   * 按日期范围获取贺卡
   * @param {Date} startDate - 开始日期
   * @param {Date} endDate - 结束日期
   * @returns {Array} 日期范围内的贺卡
   */
  getCardsByDateRange(startDate, endDate) {
    return this.cards.filter(card => {
      const cardDate = new Date(card.date);
      return cardDate >= startDate && cardDate <= endDate;
    });
  }

  /**
   * 获取最新的N张贺卡
   * @param {number} count - 数量
   * @returns {Array} 最新的贺卡列表
   */
  getLatestCards(count = 5) {
    const sorted = this.sortCards(this.cards);
    return sorted.slice(0, count);
  }

  /**
   * 获取统计信息
   * @returns {Object} 统计信息
   */
  getStatistics() {
    return {
      totalCards: this.cards.length,
      unreadCards: this.getUnreadCount(),
      readCards: this.getReadCards().length,
      occasionCounts: this.getOccasionCounts(),
      oldestCard: this.getOldestCard(),
      newestCard: this.getNewestCard()
    };
  }

  /**
   * 按场合统计贺卡数量
   * @returns {Object} 场合统计
   */
  getOccasionCounts() {
    const counts = {};
    this.cards.forEach(card => {
      const occasion = card.occasion || '其他';
      counts[occasion] = (counts[occasion] || 0) + 1;
    });
    return counts;
  }

  /**
   * 获取最老的贺卡
   * @returns {Object|null} 最老的贺卡
   */
  getOldestCard() {
    if (this.cards.length === 0) return null;
    return [...this.cards].sort((a, b) =>
      new Date(a.date) - new Date(b.date)
    )[0];
  }

  /**
   * 获取最新的贺卡
   * @returns {Object|null} 最新的贺卡
   */
  getNewestCard() {
    if (this.cards.length === 0) return null;
    return [...this.cards].sort((a, b) =>
      new Date(b.date) - new Date(a.date)
    )[0];
  }

  /**
   * 格式化日期
   * @param {string} dateString - 日期字符串
   * @returns {string} 格式化的日期
   */
  formatDate(dateString) {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}年${month}月${day}日`;
  }

  /**
   * 计算相对时间
   * @param {string} dateString - 日期字符串
   * @returns {string} 相对时间描述
   */
  getRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);
    const years = Math.floor(months / 12);

    if (years > 0) return `${years}年前`;
    if (months > 0) return `${months}个月前`;
    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小时前`;
    if (minutes > 0) return `${minutes}分钟前`;
    return '刚刚';
  }

  /**
   * 重新加载数据
   */
  async reload() {
    return await this.init();
  }

  /**
   * 调试信息
   */
  debug() {
    console.group('贺卡管理器 - 调试信息');
    console.log('贺卡总数:', this.cards.length);
    console.log('未读贺卡:', this.getUnreadCount());
    console.log('统计信息:', this.getStatistics());
    console.groupEnd();
  }
}

// 创建全局实例
const cardManager = new CardManager();
