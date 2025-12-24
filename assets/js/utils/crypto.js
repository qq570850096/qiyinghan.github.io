/**
 * 加密工具模块
 * Crypto Utilities
 * 提供SHA-256哈希加密功能
 */

/**
 * 使用SHA-256算法对字符串进行哈希加密
 * @param {string} message - 要加密的字符串
 * @returns {Promise<string>} 返回十六进制格式的哈希值
 */
async function sha256(message) {
  try {
    // 将字符串转换为Uint8Array
    const msgBuffer = new TextEncoder().encode(message);

    // 使用Web Crypto API进行SHA-256哈希
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);

    // 将ArrayBuffer转换为字节数组
    const hashArray = Array.from(new Uint8Array(hashBuffer));

    // 将字节转换为十六进制字符串
    const hashHex = hashArray
      .map(byte => byte.toString(16).padStart(2, '0'))
      .join('');

    return hashHex;
  } catch (error) {
    console.error('SHA-256 加密失败:', error);
    throw new Error('密码加密失败，请刷新页面重试');
  }
}

/**
 * 验证输入的密码是否与存储的哈希值匹配
 * @param {string} inputPassword - 用户输入的密码
 * @param {string} storedHash - 存储的哈希值
 * @returns {Promise<boolean>} 返回是否匹配
 */
async function verifyPassword(inputPassword, storedHash) {
  try {
    const inputHash = await sha256(inputPassword);
    return inputHash === storedHash.toLowerCase();
  } catch (error) {
    console.error('密码验证失败:', error);
    return false;
  }
}

/**
 * 生成密码的SHA-256哈希值（用于开发时生成配置）
 * 可在浏览器控制台使用：generatePasswordHash('你的密码')
 * @param {string} password - 要生成哈希的密码
 */
async function generatePasswordHash(password) {
  const hash = await sha256(password);
  console.log('密码:', password);
  console.log('SHA-256 哈希:', hash);
  console.log('\n复制以下内容到config.json:');
  console.log(`"passwordHash": "${hash}"`);
  return hash;
}

// 开发环境下暴露到全局，方便生成哈希
if (typeof window !== 'undefined') {
  window.generatePasswordHash = generatePasswordHash;
}
