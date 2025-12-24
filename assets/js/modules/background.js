/**
 * 星空背景模块
 * Starfield Background Module
 * Canvas实现流星效果
 */

class StarfieldBackground {
  constructor(canvasId, options = {}) {
    this.canvas = document.getElementById(canvasId);

    if (!this.canvas) {
      console.warn('Canvas元素未找到:', canvasId);
      return;
    }

    this.ctx = this.canvas.getContext('2d');
    this.meteors = [];
    this.isRunning = false;
    this.animationId = null;

    // 配置选项
    this.config = {
      meteorFrequency: options.meteorFrequency || 0.008, // 流星出现频率
      meteorSpeed: options.meteorSpeed || { min: 4, max: 10 }, // 流星速度范围
      meteorLength: options.meteorLength || { min: 30, max: 100 }, // 流星长度范围
      meteorOpacity: options.meteorOpacity || { min: 0.4, max: 0.8 }, // 流星透明度
      meteorAngle: options.meteorAngle || Math.PI / 4, // 流星角度（45度）
      maxMeteors: options.maxMeteors || 5, // 同时显示的最大流星数
      ...options
    };

    // 性能检测
    this.isMobile = this.detectMobile();
    if (this.isMobile) {
      this.config.meteorFrequency *= 0.5; // 移动端减少频率
      this.config.maxMeteors = 3;
    }

    this.init();
  }

  /**
   * 初始化
   */
  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());

    // 页面可见性检测
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.stop();
      } else {
        this.start();
      }
    });
  }

  /**
   * 调整Canvas尺寸
   */
  resize() {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();

    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;

    this.ctx.scale(dpr, dpr);

    this.width = rect.width;
    this.height = rect.height;
  }

  /**
   * 检测移动设备
   */
  detectMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    ) || window.innerWidth < 768;
  }

  /**
   * 创建流星
   */
  createMeteor() {
    // 随机起始位置（从左上到右上的随机位置）
    const startX = Math.random() * this.width;
    const startY = -20;

    return {
      x: startX,
      y: startY,
      length: this.randomRange(
        this.config.meteorLength.min,
        this.config.meteorLength.max
      ),
      speed: this.randomRange(
        this.config.meteorSpeed.min,
        this.config.meteorSpeed.max
      ),
      opacity: this.randomRange(
        this.config.meteorOpacity.min,
        this.config.meteorOpacity.max
      ),
      angle: this.config.meteorAngle,
      // 颜色变化（偶尔出现带颜色的流星）
      color: Math.random() > 0.9
        ? this.randomMeteorColor()
        : { r: 255, g: 255, b: 255 }
    };
  }

  /**
   * 随机流星颜色（偶尔出现）
   */
  randomMeteorColor() {
    const colors = [
      { r: 255, g: 200, b: 150 }, // 暖橙色
      { r: 150, g: 200, b: 255 }, // 冷蓝色
      { r: 200, g: 150, b: 255 }, // 紫色
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  /**
   * 随机范围值
   */
  randomRange(min, max) {
    return Math.random() * (max - min) + min;
  }

  /**
   * 绘制流星
   */
  drawMeteor(meteor) {
    const endX = meteor.x - Math.cos(meteor.angle) * meteor.length;
    const endY = meteor.y - Math.sin(meteor.angle) * meteor.length;

    // 创建渐变
    const gradient = this.ctx.createLinearGradient(
      meteor.x,
      meteor.y,
      endX,
      endY
    );

    // 流星头部（亮）
    gradient.addColorStop(0,
      `rgba(${meteor.color.r}, ${meteor.color.g}, ${meteor.color.b}, ${meteor.opacity})`
    );

    // 流星尾部（透明）
    gradient.addColorStop(1,
      `rgba(${meteor.color.r}, ${meteor.color.g}, ${meteor.color.b}, 0)`
    );

    // 绘制流星轨迹
    this.ctx.strokeStyle = gradient;
    this.ctx.lineWidth = 2;
    this.ctx.lineCap = 'round';

    this.ctx.beginPath();
    this.ctx.moveTo(meteor.x, meteor.y);
    this.ctx.lineTo(endX, endY);
    this.ctx.stroke();

    // 绘制流星头部发光效果
    if (meteor.opacity > 0.6) {
      this.ctx.fillStyle = `rgba(${meteor.color.r}, ${meteor.color.g}, ${meteor.color.b}, ${meteor.opacity * 0.3})`;
      this.ctx.beginPath();
      this.ctx.arc(meteor.x, meteor.y, 3, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  /**
   * 更新流星位置
   */
  updateMeteor(meteor) {
    meteor.x += Math.cos(meteor.angle) * meteor.speed;
    meteor.y += Math.sin(meteor.angle) * meteor.speed;
  }

  /**
   * 检查流星是否离开屏幕
   */
  isMeteorOffScreen(meteor) {
    return (
      meteor.x > this.width + 100 ||
      meteor.y > this.height + 100 ||
      meteor.x < -100 ||
      meteor.y < -100
    );
  }

  /**
   * 更新和绘制
   */
  update() {
    if (!this.isRunning) return;

    // 清除画布
    this.ctx.clearRect(0, 0, this.width, this.height);

    // 随机生成新流星
    if (
      Math.random() < this.config.meteorFrequency &&
      this.meteors.length < this.config.maxMeteors
    ) {
      this.meteors.push(this.createMeteor());
    }

    // 更新和绘制所有流星
    this.meteors = this.meteors.filter(meteor => {
      this.updateMeteor(meteor);
      this.drawMeteor(meteor);
      return !this.isMeteorOffScreen(meteor);
    });

    // 继续动画
    this.animationId = requestAnimationFrame(() => this.update());
  }

  /**
   * 启动动画
   */
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.update();
  }

  /**
   * 停止动画
   */
  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  /**
   * 清除画布
   */
  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.meteors = [];
  }

  /**
   * 销毁实例
   */
  destroy() {
    this.stop();
    this.clear();
    window.removeEventListener('resize', this.resize);
  }

  /**
   * 调整配置
   */
  setConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * 获取统计信息
   */
  getStats() {
    return {
      meteorsCount: this.meteors.length,
      isRunning: this.isRunning,
      isMobile: this.isMobile,
      canvasSize: {
        width: this.width,
        height: this.height
      }
    };
  }
}

// 全局实例（将在各页面初始化）
let starfieldInstance = null;

/**
 * 初始化星空背景
 */
function initStarfield(canvasId = 'starfieldCanvas', options = {}) {
  // 如果已存在实例，先销毁
  if (starfieldInstance) {
    starfieldInstance.destroy();
  }

  // 创建新实例
  starfieldInstance = new StarfieldBackground(canvasId, options);

  // 启动动画
  starfieldInstance.start();

  return starfieldInstance;
}

/**
 * 获取当前实例
 */
function getStarfieldInstance() {
  return starfieldInstance;
}

// 暴露到全局（用于调试）
if (typeof window !== 'undefined') {
  window.StarfieldBackground = StarfieldBackground;
  window.initStarfield = initStarfield;
  window.getStarfieldInstance = getStarfieldInstance;
}
