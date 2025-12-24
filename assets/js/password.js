/**
 * 密码验证页面主逻辑
 * Password Page Main Logic
 */

// DOM元素
const elements = {
  passwordForm: null,
  passwordInput: null,
  togglePassword: null,
  submitButton: null,
  errorMessage: null,
  hintQuestion: null,
  hintFormat: null,
  btnText: null,
  btnLoading: null
};

// 状态
const state = {
  isLoading: false,
  attemptsCount: 0,
  maxAttempts: 5
};

/**
 * 初始化页面
 */
async function init() {
  // 获取DOM元素
  getDOMElements();

  // 检查是否已有有效会话
  try {
    await authManager.init();

    if (authManager.checkSession()) {
      // 已有有效会话，直接跳转
      authManager.redirectToMain();
      return;
    }

    // 加载提示信息
    loadHint();

    // 绑定事件
    bindEvents();

    // 自动聚焦输入框
    elements.passwordInput.focus();
  } catch (error) {
    showError(error.message || '初始化失败，请刷新页面');
  }
}

/**
 * 获取DOM元素
 */
function getDOMElements() {
  elements.passwordForm = document.getElementById('passwordForm');
  elements.passwordInput = document.getElementById('passwordInput');
  elements.togglePassword = document.getElementById('togglePassword');
  elements.submitButton = document.getElementById('submitButton');
  elements.errorMessage = document.getElementById('errorMessage');
  elements.hintQuestion = document.getElementById('hintQuestion');
  elements.hintFormat = document.getElementById('hintFormat');
  elements.btnText = elements.submitButton.querySelector('.btn-text');
  elements.btnLoading = elements.submitButton.querySelector('.btn-loading');
}

/**
 * 加载密码提示信息
 */
function loadHint() {
  const hint = authManager.getHint();
  elements.hintQuestion.textContent = hint.question;

  if (hint.answerFormat) {
    elements.hintFormat.textContent = hint.answerFormat;
  } else {
    elements.hintFormat.style.display = 'none';
  }
}

/**
 * 绑定事件
 */
function bindEvents() {
  // 表单提交事件
  elements.passwordForm.addEventListener('submit', handleSubmit);

  // 密码显示/隐藏切换
  elements.togglePassword.addEventListener('click', togglePasswordVisibility);

  // 输入框变化时清除错误提示
  elements.passwordInput.addEventListener('input', clearError);

  // 回车键提交
  elements.passwordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !state.isLoading) {
      handleSubmit(e);
    }
  });
}

/**
 * 处理表单提交
 */
async function handleSubmit(e) {
  e.preventDefault();

  // 防止重复提交
  if (state.isLoading) return;

  // 检查尝试次数
  if (state.attemptsCount >= state.maxAttempts) {
    showError('尝试次数过多，请稍后再试');
    setTimeout(() => {
      state.attemptsCount = 0;
      clearError();
    }, 60000); // 1分钟后重置
    return;
  }

  const password = elements.passwordInput.value.trim();

  if (!password) {
    showError('请输入答案');
    return;
  }

  // 开始验证
  setLoading(true);
  clearError();

  try {
    const isValid = await authManager.verify(password);

    if (isValid) {
      // 验证成功
      showSuccess();
      setTimeout(() => {
        authManager.redirectToMain();
      }, 1000);
    } else {
      // 验证失败
      state.attemptsCount++;
      const remainingAttempts = state.maxAttempts - state.attemptsCount;

      if (remainingAttempts > 0) {
        showError(`答案不正确，还剩 ${remainingAttempts} 次尝试机会`);
      } else {
        showError('尝试次数过多，请1分钟后再试');
      }

      // 清空输入框
      elements.passwordInput.value = '';
      elements.passwordInput.focus();
    }
  } catch (error) {
    showError(error.message || '验证失败，请重试');
  } finally {
    setLoading(false);
  }
}

/**
 * 切换密码可见性
 */
function togglePasswordVisibility() {
  const input = elements.passwordInput;
  const icon = elements.togglePassword.querySelector('i');

  if (input.type === 'password') {
    input.type = 'text';
    icon.classList.remove('fa-eye');
    icon.classList.add('fa-eye-slash');
  } else {
    input.type = 'password';
    icon.classList.remove('fa-eye-slash');
    icon.classList.add('fa-eye');
  }
}

/**
 * 设置加载状态
 */
function setLoading(loading) {
  state.isLoading = loading;

  if (loading) {
    elements.submitButton.disabled = true;
    elements.submitButton.classList.add('loading');
    elements.btnText.style.display = 'none';
    elements.btnLoading.classList.remove('hidden');
  } else {
    elements.submitButton.disabled = false;
    elements.submitButton.classList.remove('loading');
    elements.btnText.style.display = 'inline';
    elements.btnLoading.classList.add('hidden');
  }
}

/**
 * 显示错误信息
 */
function showError(message) {
  elements.errorMessage.textContent = message;
  elements.errorMessage.classList.add('show');

  // 添加输入框错误样式
  elements.passwordInput.style.borderColor = 'var(--color-error)';

  // 震动效果
  elements.passwordForm.style.animation = 'none';
  setTimeout(() => {
    elements.passwordForm.style.animation = 'shake 0.5s';
  }, 10);
}

/**
 * 显示成功信息
 */
function showSuccess() {
  elements.errorMessage.textContent = '✓ 验证成功，正在进入...';
  elements.errorMessage.style.color = 'var(--color-success)';
  elements.errorMessage.classList.add('show');

  // 添加成功样式
  elements.passwordInput.style.borderColor = 'var(--color-success)';
}

/**
 * 清除错误信息
 */
function clearError() {
  elements.errorMessage.classList.remove('show');
  elements.errorMessage.style.color = 'var(--color-error)';
  elements.passwordInput.style.borderColor = '';
}

// 添加震动动画
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
    20%, 40%, 60%, 80% { transform: translateX(5px); }
  }
`;
document.head.appendChild(style);

// 页面加载完成后初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
