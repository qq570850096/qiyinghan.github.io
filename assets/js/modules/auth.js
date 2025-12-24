/**
 * 认证模块
 * Authentication Module
 * 处理密码验证和会话管理
 */

class AuthManager {
  constructor() {
    this.config = null;
    this.configPath = 'assets/data/config.json';
  }

  /**
   * 初始化认证管理器，加载配置
   */
  async init() {
    try {
      const response = await fetch(this.configPath);
      if (!response.ok) {
        throw new Error(`配置文件加载失败: ${response.status}`);
      }
      this.config = await response.json();
      return true;
    } catch (error) {
      console.error('配置加载错误:', error);
      throw new Error('无法加载配置文件，请检查网络连接');
    }
  }

  /**
   * 获取密码提示信息
   * @returns {Object} 包含问题和格式说明的对象
   */
  getHint() {
    if (!this.config || !this.config.auth || !this.config.auth.hint) {
      return {
        question: '请输入访问密码',
        answerFormat: ''
      };
    }
    return this.config.auth.hint;
  }

  /**
   * 验证密码
   * @param {string} password - 用户输入的密码
   * @returns {Promise<boolean>} 验证结果
   */
  async verify(password) {
    if (!this.config || !this.config.auth) {
      throw new Error('配置未加载');
    }

    // 去除首尾空格
    const trimmedPassword = password.trim();

    if (!trimmedPassword) {
      throw new Error('密码不能为空');
    }

    try {
      // 使用crypto工具进行哈希验证
      const isValid = await verifyPassword(
        trimmedPassword,
        this.config.auth.passwordHash
      );

      if (isValid) {
        this.saveSession();
      }

      return isValid;
    } catch (error) {
      console.error('验证过程错误:', error);
      throw new Error('验证失败，请重试');
    }
  }

  /**
   * 保存会话信息
   */
  saveSession() {
    try {
      const sessionData = {
        authenticated: true,
        timestamp: Date.now()
      };
      sessionStorage.setItem('qiyinghan_auth', JSON.stringify(sessionData));
    } catch (error) {
      console.error('会话保存失败:', error);
    }
  }

  /**
   * 检查是否已有有效会话
   * @returns {boolean} 会话是否有效
   */
  checkSession() {
    try {
      const sessionStr = sessionStorage.getItem('qiyinghan_auth');
      if (!sessionStr) return false;

      const session = JSON.parse(sessionStr);

      // 检查会话是否存在且已认证
      if (!session.authenticated) return false;

      // 如果配置中启用了会话过期检查
      if (this.config && this.config.session && this.config.session.enabled) {
        const duration = this.config.session.duration || 7 * 24 * 60 * 60 * 1000; // 默认7天
        const now = Date.now();
        if (now - session.timestamp > duration) {
          this.clearSession();
          return false;
        }
      }

      return true;
    } catch (error) {
      console.error('会话检查失败:', error);
      return false;
    }
  }

  /**
   * 清除会话
   */
  clearSession() {
    try {
      sessionStorage.removeItem('qiyinghan_auth');
    } catch (error) {
      console.error('会话清除失败:', error);
    }
  }

  /**
   * 跳转到主页面
   */
  redirectToMain() {
    window.location.href = 'main.html';
  }

  /**
   * 跳转到密码页面
   */
  redirectToPassword() {
    window.location.href = 'index.html';
  }
}

// 创建全局实例
const authManager = new AuthManager();
