/**
 * 语录管理模块
 * Quotes Management Module
 * 负责加载、管理和展示励志语录
 */

class QuoteManager {
  constructor() {
    this.categories = [];
    this.allQuotes = [];
    this.history = []; // 最近展示的语录ID
    this.historySize = 10; // 历史记录大小
    this.currentCategory = null; // 当前选中的分类（null表示全部）
    this.dataPath = 'assets/data/quotes.json';
  }

  /**
   * 初始化语录管理器，加载数据
   */
  async init() {
    try {
      const response = await fetch(this.dataPath);
      if (!response.ok) {
        throw new Error(`语录数据加载失败: ${response.status}`);
      }

      const data = await response.json();
      this.categories = data.categories || [];

      // 构建扁平化的语录列表
      this.allQuotes = [];
      this.categories.forEach(category => {
        if (category.quotes && Array.isArray(category.quotes)) {
          category.quotes.forEach(quote => {
            this.allQuotes.push({
              ...quote,
              categoryId: category.id,
              categoryName: category.name,
              categoryColor: category.color
            });
          });
        }
      });

      // 从本地存储加载历史记录
      this.loadHistory();

      return true;
    } catch (error) {
      console.error('语录数据加载错误:', error);
      throw new Error('无法加载语录数据，请检查网络连接');
    }
  }

  /**
   * 获取所有分类
   * @returns {Array} 分类列表
   */
  getCategories() {
    return this.categories;
  }

  /**
   * 获取随机语录（带防重复机制）
   * @param {string|null} categoryId - 分类ID，null表示从所有分类中选择
   * @returns {Object|null} 语录对象
   */
  getRandomQuote(categoryId = null) {
    // 确定语录池
    let pool = categoryId
      ? this.allQuotes.filter(q => q.categoryId === categoryId)
      : this.allQuotes;

    if (pool.length === 0) {
      console.warn('语录池为空');
      return null;
    }

    // 过滤掉历史记录中的语录
    let available = pool.filter(q => !this.history.includes(q.id));

    // 如果过滤后没有可用语录，重置历史
    if (available.length === 0) {
      console.log('所有语录都已展示过，重置历史记录');
      this.history = [];
      this.saveHistory();
      available = pool;
    }

    // 加权随机选择
    const selected = this.weightedRandom(available);

    // 更新历史记录
    if (selected) {
      this.history.push(selected.id);
      if (this.history.length > this.historySize) {
        this.history.shift();
      }
      this.saveHistory();
    }

    return selected;
  }

  /**
   * 加权随机选择
   * 根据weight字段的权重进行随机选择，权重越高出现概率越大
   * @param {Array} quotes - 语录数组
   * @returns {Object} 选中的语录
   */
  weightedRandom(quotes) {
    if (quotes.length === 0) return null;
    if (quotes.length === 1) return quotes[0];

    // 计算总权重
    const totalWeight = quotes.reduce((sum, q) => sum + (q.weight || 1), 0);

    // 生成随机数
    let random = Math.random() * totalWeight;

    // 根据权重选择
    for (let quote of quotes) {
      random -= (quote.weight || 1);
      if (random <= 0) {
        return quote;
      }
    }

    // 兜底返回第一个
    return quotes[0];
  }

  /**
   * 根据分类ID获取语录
   * @param {string} categoryId - 分类ID
   * @returns {Array} 该分类下的所有语录
   */
  getQuotesByCategory(categoryId) {
    return this.allQuotes.filter(q => q.categoryId === categoryId);
  }

  /**
   * 根据ID获取特定语录
   * @param {string} quoteId - 语录ID
   * @returns {Object|null} 语录对象
   */
  getQuoteById(quoteId) {
    return this.allQuotes.find(q => q.id === quoteId) || null;
  }

  /**
   * 搜索语录（按内容、作者或标签）
   * @param {string} keyword - 搜索关键词
   * @returns {Array} 匹配的语录列表
   */
  searchQuotes(keyword) {
    if (!keyword || keyword.trim() === '') {
      return this.allQuotes;
    }

    const lowerKeyword = keyword.toLowerCase().trim();

    return this.allQuotes.filter(quote => {
      // 搜索内容
      if (quote.content.toLowerCase().includes(lowerKeyword)) {
        return true;
      }

      // 搜索作者
      if (quote.author && quote.author.toLowerCase().includes(lowerKeyword)) {
        return true;
      }

      // 搜索标签
      if (quote.tags && Array.isArray(quote.tags)) {
        return quote.tags.some(tag => tag.toLowerCase().includes(lowerKeyword));
      }

      return false;
    });
  }

  /**
   * 获取统计信息
   * @returns {Object} 统计信息
   */
  getStatistics() {
    return {
      totalQuotes: this.allQuotes.length,
      totalCategories: this.categories.length,
      quotesPerCategory: this.categories.map(cat => ({
        name: cat.name,
        count: this.getQuotesByCategory(cat.id).length
      })),
      historySize: this.history.length
    };
  }

  /**
   * 设置当前分类
   * @param {string|null} categoryId - 分类ID
   */
  setCurrentCategory(categoryId) {
    this.currentCategory = categoryId;
    // 可以在这里添加分类切换的事件通知
  }

  /**
   * 获取当前分类
   * @returns {string|null} 当前分类ID
   */
  getCurrentCategory() {
    return this.currentCategory;
  }

  /**
   * 保存历史记录到本地存储
   */
  saveHistory() {
    try {
      localStorage.setItem('qiyinghan_quote_history', JSON.stringify(this.history));
    } catch (error) {
      console.warn('历史记录保存失败:', error);
    }
  }

  /**
   * 从本地存储加载历史记录
   */
  loadHistory() {
    try {
      const historyStr = localStorage.getItem('qiyinghan_quote_history');
      if (historyStr) {
        this.history = JSON.parse(historyStr);
        // 确保历史记录不超过限制
        if (this.history.length > this.historySize) {
          this.history = this.history.slice(-this.historySize);
          this.saveHistory();
        }
      }
    } catch (error) {
      console.warn('历史记录加载失败:', error);
      this.history = [];
    }
  }

  /**
   * 清除历史记录
   */
  clearHistory() {
    this.history = [];
    this.saveHistory();
  }

  /**
   * 获取语录详细信息（用于调试）
   */
  debug() {
    console.group('语录管理器 - 调试信息');
    console.log('分类数量:', this.categories.length);
    console.log('语录总数:', this.allQuotes.length);
    console.log('历史记录:', this.history);
    console.log('统计信息:', this.getStatistics());
    console.groupEnd();
  }
}

// 创建全局实例
const quoteManager = new QuoteManager();
