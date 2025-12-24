# 小祁的星空励志空间 ⭐

一个专为小祁打造的个人励志语录和贺卡展示网站，采用《星际穿越》主题设计，支持密码保护和多端访问。

![项目状态](https://img.shields.io/badge/状态-MVP%20完成-green)
![技术栈](https://img.shields.io/badge/技术栈-HTML%20%7C%20CSS%20%7C%20JavaScript-blue)
![部署](https://img.shields.io/badge/部署-GitHub%20Pages-orange)

---

## ✨ 功能特性

### MVP 阶段（已完成）
- ✅ **密码验证** - 带提示问题的SHA-256加密验证
- ✅ **分类语录系统** - 5大分类（学业压力、自我怀疑、未来迷茫、日常鼓励、存在主义思考）
- ✅ **防重复算法** - 智能避免短期内重复展示相同语录
- ✅ **分类筛选** - 快速切换不同心境的语录
- ✅ **响应式设计** - 完美支持手机、平板、桌面多端访问
- ✅ **《星际穿越》主题** - 深空蓝配色 + 星空背景

### 阶段二（计划中）
- ⏳ **Canvas星空背景** - 动态星星闪烁 + 流星效果
- ⏳ **信封式贺卡** - 3D翻转动画 + 未读提醒
- ⏳ **玻璃态美化** - 高级视觉效果

### 阶段三（计划中）
- ⏳ **语录收藏功能**
- ⏳ **分享到剪贴板**
- ⏳ **主题切换**

---

## 🚀 快速开始

### 1. 克隆项目
```bash
git clone <your-repo-url>
cd qiyinghan
```

### 2. 本地预览

#### 方法一：使用 VS Code Live Server
1. 安装 [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) 扩展
2. 右键点击 `index.html` → "Open with Live Server"

#### 方法二：使用 Python
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

然后访问 `http://localhost:8000`

#### 方法三：使用 Node.js
```bash
npx http-server
```

### 3. 默认密码
- **问题**：你的生日是什么？
- **答案**：`1113`

---

## 🔐 修改访问密码

### 方法一：使用浏览器控制台（推荐）

1. 打开浏览器控制台（F12）
2. 输入以下命令：
```javascript
generatePasswordHash('你的新密码')
```
3. 复制生成的哈希值
4. 编辑 `assets/data/config.json`：
```json
{
  "auth": {
    "passwordHash": "粘贴刚才复制的哈希值",
    "hint": {
      "question": "你的提示问题？",
      "answerFormat": "答案格式说明"
    }
  }
}
```

### 方法二：使用Node.js
```bash
node -e "const crypto = require('crypto'); const hash = crypto.createHash('sha256').update('你的密码').digest('hex'); console.log(hash);"
```

---

## 📝 添加新语录

编辑 `assets/data/quotes.json` 文件：

```json
{
  "categories": [
    {
      "id": "academic-pressure",
      "name": "学业压力",
      "quotes": [
        {
          "id": "ap004",
          "content": "你的新语录内容...",
          "author": "作者（可选）",
          "tags": ["标签1", "标签2"],
          "weight": 1
        }
      ]
    }
  ]
}
```

**参数说明**：
- `id`：唯一标识符（必须唯一）
- `content`：语录内容
- `author`：作者或来源（可为空）
- `tags`：标签数组
- `weight`：权重（1-3，数字越大出现频率越高）

---

## 💌 添加贺卡（阶段二功能）

编辑 `assets/data/cards.json` 文件（阶段二会创建此文件）：

```json
{
  "cards": [
    {
      "id": "card001",
      "title": "贺卡标题",
      "date": "2025-12-23",
      "envelope": {
        "color": "#d4a574",
        "seal": "⭐"
      },
      "content": {
        "greeting": "亲爱的小祁，",
        "body": "贺卡正文...",
        "signature": "你的朋友"
      },
      "isNew": true
    }
  ]
}
```

---

## 🌐 部署到 GitHub Pages

### 步骤 1：创建 GitHub 仓库
```bash
# 初始化 Git
git init

# 添加所有文件
git add .

# 创建首次提交
git commit -m "初始化项目"

# 关联远程仓库
git remote add origin https://github.com/你的用户名/仓库名.git

# 推送到 GitHub
git push -u origin main
```

### 步骤 2：启用 GitHub Pages
1. 进入仓库设置（Settings）
2. 找到 "Pages" 选项
3. Source 选择 `main` 分支，目录选择 `/ (root)`
4. 点击 Save
5. 等待几分钟，访问 `https://你的用户名.github.io/仓库名`

### 步骤 3：自定义域名（可选）
1. 在项目根目录创建 `CNAME` 文件
2. 写入你的域名：`yourdomain.com`
3. 在域名提供商处添加DNS记录：
   ```
   类型: A
   主机: @
   值: 185.199.108.153
        185.199.109.153
        185.199.110.153
        185.199.111.153
   ```

---

## 📁 项目结构

```
qiyinghan/
├── index.html                    # 密码验证页（入口）
├── main.html                     # 主页面（语录展示）
├── assets/
│   ├── css/
│   │   ├── base.css             # 基础样式
│   │   ├── theme.css            # 主题配色
│   │   ├── layout.css           # 布局系统
│   │   ├── responsive.css       # 响应式
│   │   └── components/          # 组件样式
│   │       ├── password.css     # 密码页
│   │       ├── quote.css        # 语录卡片
│   │       └── button.css       # 按钮
│   ├── js/
│   │   ├── modules/
│   │   │   ├── auth.js          # 认证模块
│   │   │   └── quotes.js        # 语录管理
│   │   ├── utils/
│   │   │   └── crypto.js        # 加密工具
│   │   ├── password.js          # 密码页逻辑
│   │   └── app.js               # 主应用逻辑
│   ├── data/
│   │   ├── config.json          # 配置文件
│   │   ├── quotes.json          # 语录数据
│   │   └── cards.json           # 贺卡数据（阶段二）
│   └── images/
│       └── cards/               # 贺卡图片
├── README.md
└── .gitignore
```

---

## 🛠️ 技术栈

### 核心技术
- **HTML5** - 语义化标签
- **CSS3** - 变量系统 + Flexbox + Grid + 动画
- **Vanilla JavaScript** - 零依赖，原生ES6+

### 特性
- 📱 **移动优先** - Mobile First响应式设计
- 🎨 **CSS变量系统** - 主题化配色方案
- 🔐 **SHA-256加密** - Web Crypto API
- 💾 **本地存储** - LocalStorage + SessionStorage
- ♿ **无障碍支持** - ARIA标签 + 语义化

---

## ⌨️ 键盘快捷键

| 按键 | 功能 |
|------|------|
| `空格` | 换一句语录 |
| `R` | 刷新当前语录 |
| `ESC` | 返回"全部"分类 |

---

## 📱 浏览器支持

| 浏览器 | 版本 |
|--------|------|
| Chrome | >= 90 |
| Firefox | >= 88 |
| Safari | >= 14 |
| Edge | >= 90 |

---

## 🎨 配色方案

| 颜色名称 | 色值 | 用途 |
|---------|------|------|
| 深空蓝 | `#0a0e27` | 主背景 |
| 暖橙色 | `#d47b4a` | 主题色 |
| 星光白 | `#e8f4f8` | 主文字 |
| 星云紫 | `#4a3e6e` | 装饰色 |

---

## 🐛 问题排查

### 密码无法验证
- 检查 `config.json` 中的 `passwordHash` 是否正确
- 确保密码没有多余的空格
- 使用浏览器控制台查看错误信息

### 语录不显示
- 检查 `quotes.json` 文件格式是否正确（可用 [JSONLint](https://jsonlint.com/) 验证）
- 打开浏览器控制台查看错误信息
- 确认所有语录的 `id` 都是唯一的

### 样式异常
- 清除浏览器缓存（Ctrl + F5）
- 检查所有 CSS 文件路径是否正确
- 确认使用了支持的现代浏览器

---

## 📄 许可证

本项目为个人定制项目，仅供学习和个人使用。

---

## 💖 致谢

- 灵感来源：《星际穿越》电影
- 字体：Google Fonts
- 图标：Font Awesome

---

## 📮 联系方式

如有问题或建议，欢迎：
- 提交 Issue
- 发送 Pull Request

---

**✨ "我们仰望星空，思索我们在宇宙中的位置" —— 《星际穿越》**
