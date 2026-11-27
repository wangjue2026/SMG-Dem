/**
 * 方案九（MVP）— 公共双底座脚本 shell.js
 *
 * 包含：
 *  1. DEM_ROUTES_V2      — 方案九（MVP）页面间路由映射
 *  2. dualShellAppStore  — Alpine 双底座 Store（aTrust / SASE 切换）
 *  3. DEM_SHELL_V2       — 双底座 HTML 模板注入工具
 *
 * 修改此文件即可同步所有子页面的导航菜单与框架行为。
 */
(function () {
  'use strict';

  /* ──────────────────────────────────────────────
     1. 路由映射（修改导航菜单时同步更新这里）
     ────────────────────────────────────────────── */
  window.DEM_ROUTES_V2 = {
    '数字体验管理': './DEM-首页.html',
    '访问体验监测': './DEM-首页.html',
    '体验监控':   './DEM-首页.html',
    '体验预警':   './DEM-体验预警.html',
    '告警排障':   './DEM-首页.html',
    '首页':       './DEM-首页.html',
    '概览':       './DEM-首页.html',
    '分支':       './DEM-首页.html',
    '用户':       './DEM-首页.html',
    '应用':       './DEM-首页.html',
    '站点':       './DEM-首页.html',
    '监控配置':   './DEM-监控配置.html',
    '用户详情':   './DEM-用户详情.html',
    '用户查询详情': './DEM-用户详情.html',
    '应用详情':   './DEM-应用详情.html'
  };

  /* ──────────────────────────────────────────────
     2. 导航辅助：覆层淡入 → 跳转
     覆层颜色与页面背景 #F5F7FA 相同，视觉上完全无闪白。
     ────────────────────────────────────────────── */
  function _shellDoNavigate(url) {
    var ov = document.getElementById('dem-nav-overlay');
    if (ov) {
      ov.style.transition = 'opacity 0.14s ease-in';
      ov.style.opacity = '1';
      setTimeout(function() { window.location.href = url; }, 155);
    } else {
      window.location.href = url;
    }
  }

  /* ──────────────────────────────────────────────
     3. Alpine 双底座 Store
     activePage: 标识当前页面，用于菜单高亮
     ────────────────────────────────────────────── */
  window.dualShellAppStore = function (activePage) {
    function safeGet(key, def) {
      try { const v = localStorage.getItem(key); return v !== null ? v : def; } catch (e) { return def; }
    }
    function safeSet(key, val) {
      try { localStorage.setItem(key, val); } catch (e) {}
    }

    return {
      /* 底座切换：'atrust' | 'sase' */
      shell: safeGet('demoShell_v6', 'sase'),

      /* 当前激活页面（由各子页面传入） */
      activePage: activePage || '体验监控',

      /* aTrust 侧边栏展开状态 */
      atrustExpandedL2: 'dem',

      /* SASE 侧边栏展开状态 */
      saseExpandedL1Keys: ['dem-monitoring'],

      setShell(s) {
        this.shell = s;
        safeSet('demoShell_v6', s);
      },

      /* 防重复导航标志 */
      _navigating: false,

      navigateTo(page) {
        if (this._navigating) return;
        const url = window.DEM_ROUTES_V2[page];
        if (!url) return;
        this._navigating = true;
        _shellDoNavigate(url);
      },

      toggleAtrustL2(key) {
        this.atrustExpandedL2 = this.atrustExpandedL2 === key ? '' : key;
      },

      toggleSaseL1(key) {
        if (this.saseExpandedL1Keys.includes(key)) {
          this.saseExpandedL1Keys = this.saseExpandedL1Keys.filter(k => k !== key);
        } else {
          this.saseExpandedL1Keys.push(key);
        }
      },
      isSaseExpanded(key) {
        return this.saseExpandedL1Keys.includes(key);
      }
    };
  };

  /* ──────────────────────────────────────────────
     4. 双底座 HTML 注入
     调用 DEM_SHELL_V2.inject() 后自动将
     双底座框架 HTML 填充到页面中
     ────────────────────────────────────────────── */
  window.DEM_SHELL_V2 = {

    /* SVG 渐变定义（图标用） */
    SVG_DEFS: `<svg aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden;" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="icon-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#1C6EFF"/>
      <stop offset="100%" stop-color="#6DD405"/>
    </linearGradient>
  </defs>
</svg>`,

    /* 底座切换浮层 */
    SWITCHER_HTML: `<div class="demo-switcher-bar" x-data="{ expanded: false }" @mouseenter="expanded = true" @mouseleave="expanded = false" x-cloak>
  <div class="demo-switcher-collapsed" x-show="!expanded" x-transition.opacity.duration.150ms>
    <svg class="w-3.5 h-3.5 text-slate-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
    </svg>
    <span class="text-[11px] font-medium text-slate-600" x-text="(shell === 'atrust' ? 'aTrust 线下底座' : 'SASE 线上云底座')"></span>
  </div>
  <div class="demo-switcher-expanded-content" x-show="expanded"
       x-transition:enter="transition ease-out duration-200"
       x-transition:enter-start="opacity-0 scale-95"
       x-transition:enter-end="opacity-100 scale-100">
    <div class="demo-switcher-group">
      <button class="demo-switcher-btn" :class="shell === 'atrust' ? 'active' : ''" @click="setShell('atrust')">aTrust 线下底座</button>
      <button class="demo-switcher-btn" :class="shell === 'sase' ? 'active' : ''" @click="setShell('sase')">SASE 线上云底座</button>
    </div>
  </div>
</div>`,

    /* aTrust 顶部 Header (56px) */
    ATRUST_HEADER_HTML: `<header class="h-[56px] min-h-[56px] bg-white border-b border-[#E1E5EB] flex items-center px-4 flex-shrink-0 z-30">
  <div class="flex items-center w-[240px] flex-shrink-0 whitespace-nowrap">
    <img src="https://i.imgur.com/jrWvSot.png" alt="Logo" class="w-[36px] h-[36px] object-contain flex-shrink-0">
    <span class="ml-2.5 text-base font-semibold text-[#454C59] whitespace-nowrap">零信任控制中心</span>
    <div class="ml-4 flex items-center gap-1 cursor-pointer text-xs text-[#454C59] flex-shrink-0 whitespace-nowrap">
      <span>全订阅</span>
      <svg class="w-3 h-3 text-[#A1A7B3] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
    </div>
  </div>
  <div class="flex-1 flex items-center justify-center overflow-hidden min-w-0 px-2">
    <div class="flex items-center gap-1 overflow-x-auto no-scrollbar">
      <div class="at-top-nav-item active">监控中心</div>
      <div class="at-top-nav-item">全球安全互联</div>
      <div class="at-top-nav-item">零信任安全接入</div>
      <div class="at-top-nav-item">互联网安全访问</div>
      <div class="at-top-nav-item">数据保护</div>
      <div class="at-top-nav-item">业务管理</div>
      <div class="at-top-nav-item">系统管理</div>
      <div class="at-top-nav-item">审计中心</div>
    </div>
  </div>
  <div class="flex items-center gap-4 flex-shrink-0">
    <div class="w-7 h-7 rounded-full bg-[#1C6EFF] text-white text-xs font-semibold flex items-center justify-center">A</div>
  </div>
</header>`,

    /* aTrust 侧边栏 Sider（维持现状不变） */
    ATRUST_SIDER_HTML: `<aside class="at-sider flex flex-col flex-shrink-0 select-none overflow-y-auto custom-scrollbar">
  <div class="at-sider-title flex-shrink-0">
    <span>监控中心</span>
    <svg class="w-4 h-4 opacity-60 cursor-pointer" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
    </svg>
  </div>

  <div class="flex-1 overflow-y-auto py-2 custom-scrollbar">
    <!-- 设备状态 -->
    <div class="at-menu-l2">
      <svg class="at-menu-l2-icon" stroke="currentColor" fill="none" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 5a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm0 10a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM6 15h.01M6 7h.01"></path>
      </svg>
      <span>设备状态</span>
    </div>

    <!-- 数字体验管理（可展开） -->
    <div>
      <div class="at-menu-l2 active" @click="toggleAtrustL2('dem')">
        <svg class="at-menu-l2-icon" stroke="url(#icon-grad)" fill="none" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
        </svg>
        <span class="font-semibold text-white">数字体验管理</span>
        <svg class="ml-auto mr-4 w-4 h-4 opacity-60 transition-transform duration-200" :class="atrustExpandedL2 === 'dem' ? 'rotate-180' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
        </svg>
      </div>
      <div x-show="atrustExpandedL2 === 'dem'" x-collapse x-cloak>
        <div class="at-menu-l3" :class="activePage === '体验监控' || activePage === '首页' ? 'active' : ''" @click="navigateTo('体验监控')">体验监控</div>
        <div class="at-menu-l3" :class="activePage === '体验预警' ? 'active' : ''" @click="navigateTo('体验预警')">体验预警</div>
        <div class="at-menu-l3" :class="activePage === '监控配置' ? 'active' : ''" @click="navigateTo('监控配置')">监控配置</div>
      </div>
    </div>

    <!-- 用户监控 -->
    <div class="at-menu-l2">
      <svg class="at-menu-l2-icon" stroke="currentColor" fill="none" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
      </svg>
      <span>用户监控</span>
      <svg class="ml-auto mr-4 w-4 h-4 opacity-60 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
      </svg>
    </div>

    <!-- 设备监控 -->
    <div class="at-menu-l2">
      <svg class="at-menu-l2-icon" stroke="currentColor" fill="none" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-6a2 2 0 012-2h2m4 8V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10"></path>
      </svg>
      <span>设备监控</span>
    </div>

    <!-- 告警管理 -->
    <div class="at-menu-l2">
      <svg class="at-menu-l2-icon" stroke="currentColor" fill="none" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
      </svg>
      <span>告警管理</span>
      <svg class="ml-auto mr-4 w-4 h-4 opacity-60 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
      </svg>
    </div>
  </div>
</aside>`,

    /* SASE 左树导航（在 组网 SDWAN 下方增加 数字体验管理，子菜单与线下一致） */
    SASE_SIDER_HTML: `<aside class="sase-sider flex flex-col flex-shrink-0 select-none justify-between overflow-hidden">
  <!-- Logo -->
  <div class="h-[56px] min-h-[56px] px-4 flex items-center justify-between border-b border-white/10 flex-shrink-0 bg-[#272E38]">
    <div class="flex items-center flex-shrink-0">
      <img src="data:image/png;base64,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" class="w-7 h-auto object-contain flex-shrink-0" alt="云安全访问服务" />
      <span class="ml-2.5 text-sm font-semibold text-white tracking-wide truncate">云安全访问服务</span>
    </div>
  </div>

  <div class="overflow-y-auto custom-scrollbar flex-1 py-2 space-y-1">
    <div class="sase-group-l1">监控与分析</div>

    <!-- 概览 -->
    <div>
      <div class="sase-menu-l1" @click="toggleSaseL1('overview')">
        <svg class="sase-menu-l1-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
        <span>概览</span>
        <svg class="ml-auto w-3.5 h-3.5 opacity-60 transition-transform duration-200" :class="isSaseExpanded('overview') ? 'rotate-90' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
      </div>
      <div x-show="isSaseExpanded('overview')" x-collapse x-cloak class="sase-submenu-container">
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>首页概览</span></div>
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>用户状态</span></div>
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>分支监控</span></div>
      </div>
    </div>

    <!-- 日志中心 -->
    <div>
      <div class="sase-menu-l1" @click="toggleSaseL1('logs')">
        <svg class="sase-menu-l1-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
        <span>日志中心</span>
        <svg class="ml-auto w-3.5 h-3.5 opacity-60 transition-transform duration-200" :class="isSaseExpanded('logs') ? 'rotate-90' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
      </div>
      <div x-show="isSaseExpanded('logs')" x-collapse x-cloak class="sase-submenu-container">
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>零信任访问日志</span></div>
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>数据防泄密日志</span></div>
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>互联网安全日志</span></div>
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>威胁防护日志</span></div>
      </div>
    </div>

    <div class="sase-group-l1">安全与网络</div>

    <!-- 零信任网络访问 -->
    <div>
      <div class="sase-menu-l1" @click="toggleSaseL1('ztna')">
        <svg class="sase-menu-l1-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
        <span>零信任网络访问</span>
        <svg class="ml-auto w-3.5 h-3.5 opacity-60 transition-transform duration-200" :class="isSaseExpanded('ztna') ? 'rotate-90' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
      </div>
      <div x-show="isSaseExpanded('ztna')" x-collapse x-cloak class="sase-submenu-container">
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>连接器管理</span></div>
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>应用管理</span></div>
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>安全策略</span></div>
      </div>
    </div>

    <!-- 组网 SDWAN -->
    <div>
      <div class="sase-menu-l1" @click="toggleSaseL1('sdwan')">
        <svg class="sase-menu-l1-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
        <span>组网 SDWAN</span>
        <svg class="ml-auto w-3.5 h-3.5 opacity-60 transition-transform duration-200" :class="isSaseExpanded('sdwan') ? 'rotate-90' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
      </div>
      <div x-show="isSaseExpanded('sdwan')" x-collapse x-cloak class="sase-submenu-container">
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>组网概览</span></div>
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>分支管理</span></div>
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>SD-WAN 策略</span></div>
      </div>
    </div>

    <!-- 数字体验管理（在 组网 SDWAN 下方，子菜单与线下一致） -->
    <div>
      <div class="sase-menu-l1 parent-active" @click="toggleSaseL1('dem-monitoring')">
        <svg class="sase-menu-l1-icon text-[#1C6EFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
        <span class="font-semibold text-white">数字体验管理</span>
        <svg class="ml-auto w-3.5 h-3.5 opacity-60 transition-transform duration-200" :class="isSaseExpanded('dem-monitoring') ? 'rotate-90' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
        </svg>
      </div>
      <div x-show="isSaseExpanded('dem-monitoring')" x-collapse x-cloak class="sase-submenu-container">
        <div class="sase-menu-l2" :class="activePage === '体验监控' || activePage === '首页' ? 'selected' : ''" @click="navigateTo('体验监控')">
          <div class="sase-dot"></div><span>体验监控</span>
        </div>
        <div class="sase-menu-l2" :class="activePage === '体验预警' ? 'selected' : ''" @click="navigateTo('体验预警')">
          <div class="sase-dot"></div><span>体验预警</span>
        </div>
        <div class="sase-menu-l2" :class="activePage === '监控配置' ? 'selected' : ''" @click="navigateTo('监控配置')">
          <div class="sase-dot"></div><span>监控配置</span>
        </div>
      </div>
    </div>

    <!-- 全球加速服务 -->
    <div>
      <div class="sase-menu-l1" @click="toggleSaseL1('accel')">
        <svg class="sase-menu-l1-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 002 2h1.5a2.5 2.5 0 002.5-2.5V11.4"></path></svg>
        <span>全球加速服务</span>
        <svg class="ml-auto w-3.5 h-3.5 opacity-60 transition-transform duration-200" :class="isSaseExpanded('accel') ? 'rotate-90' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
      </div>
      <div x-show="isSaseExpanded('accel')" x-collapse x-cloak class="sase-submenu-container">
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>加速用量统计</span></div>
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>加速配置</span></div>
      </div>
    </div>

    <!-- 数据防泄密 -->
    <div>
      <div class="sase-menu-l1" @click="toggleSaseL1('dlp')">
        <svg class="sase-menu-l1-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
        <span>数据防泄密 (DLP)</span>
        <svg class="ml-auto w-3.5 h-3.5 opacity-60 transition-transform duration-200" :class="isSaseExpanded('dlp') ? 'rotate-90' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
      </div>
      <div x-show="isSaseExpanded('dlp')" x-collapse x-cloak class="sase-submenu-container">
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>泄密事件分析</span></div>
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>GenAI 应用保护</span></div>
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>敏感对象定义</span></div>
      </div>
    </div>

    <div class="sase-group-l1">平台与系统</div>

    <!-- 身份与用户 -->
    <div>
      <div class="sase-menu-l1" @click="toggleSaseL1('identity')">
        <svg class="sase-menu-l1-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
        <span>身份与用户</span>
        <svg class="ml-auto w-3.5 h-3.5 opacity-60 transition-transform duration-200" :class="isSaseExpanded('identity') ? 'rotate-90' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
      </div>
      <div x-show="isSaseExpanded('identity')" x-collapse x-cloak class="sase-submenu-container">
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>用户管理</span></div>
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>认证配置</span></div>
      </div>
    </div>

    <!-- 系统配置 -->
    <div>
      <div class="sase-menu-l1" @click="toggleSaseL1('system')">
        <svg class="sase-menu-l1-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path></svg>
        <span>系统配置</span>
        <svg class="ml-auto w-3.5 h-3.5 opacity-60 transition-transform duration-200" :class="isSaseExpanded('system') ? 'rotate-90' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
      </div>
      <div x-show="isSaseExpanded('system')" x-collapse x-cloak class="sase-submenu-container">
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>管理员账号</span></div>
        <div class="sase-menu-l2"><div class="sase-dot"></div><span>授权许可</span></div>
      </div>
    </div>
  </div>

  <div class="sase-footer">
    <div class="w-4 h-4 rounded-full bg-[#1C6EFF] text-white text-[10px] font-semibold flex items-center justify-center flex-shrink-0">A</div>
    <span class="ml-2 text-xs font-normal text-white truncate">Admin</span>
  </div>
</aside>`,

    /**
     * 将双底座框架注入到页面容器中
     */
    inject() {
      const doInject = () => {
        // 注入 SVG 渐变定义
        if (!document.getElementById('icon-grad')) {
          document.body.insertAdjacentHTML('afterbegin', this.SVG_DEFS);
        }

        // 注入底座切换浮层
        const switcherEl = document.getElementById('shell-switcher');
        if (switcherEl && switcherEl.children.length === 0) {
          switcherEl.innerHTML = this.SWITCHER_HTML;
        }

        // 注入 aTrust Header + Sider
        const atrustEl = document.getElementById('shell-atrust-header');
        if (atrustEl) atrustEl.outerHTML = this.ATRUST_HEADER_HTML;
        const atrustSiderEl = document.getElementById('shell-atrust-sider');
        if (atrustSiderEl) atrustSiderEl.outerHTML = this.ATRUST_SIDER_HTML;

        // 注入 SASE Sider
        const saseSiderEl = document.getElementById('shell-sase-sider');
        if (saseSiderEl) saseSiderEl.outerHTML = this.SASE_SIDER_HTML;

        // 如果 Alpine 已经存在，初始化新注入的 DOM 节点
        if (window.Alpine) {
          window.Alpine.initTree(document.body);
        }

        // ── 覆层遮罩入场：新页面加载时创建与背景同色的全屏覆层，再淡出揭幕 ──
        if (!document.getElementById('dem-nav-overlay')) {
          var _ov = document.createElement('div');
          _ov.id = 'dem-nav-overlay';
          _ov.setAttribute('style',
            'position:fixed;inset:0;background:#F5F7FA;z-index:99999;' +
            'opacity:1;transition:opacity 0.22s ease-out;pointer-events:none;');
          document.body.appendChild(_ov);
          requestAnimationFrame(function() {
            requestAnimationFrame(function() { _ov.style.opacity = '0'; });
          });
        }

        // ── 拦截页面内所有本地 <a> 链接，统一走覆层过渡（如返回按钮等） ──
        if (!window._demNavLinkIntercepted) {
          window._demNavLinkIntercepted = true;
          document.addEventListener('click', function(e) {
            var link = e.target.closest('a[href]');
            if (!link) return;
            // 如果是新标签页链接，直接放行，不拦截
            if (link.target === '_blank') return;
            var href = link.getAttribute('href');
            if (!href || /^(#|javascript|http|mailto|tel)/.test(href)) return;
            e.preventDefault();
            _shellDoNavigate(link.href);
          }, true);
        }
      };

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', doInject);
      } else {
        doInject();
      }
    }
  };

  /* ──────────────────────────────────────────────
     4. 统一多选筛选器 Mixin
     页面数据对象通过 ...window.demFilterMixin 引入，
     再定义 filterConfigs（selectedKey/pageKey/options 等）。
     ────────────────────────────────────────────── */
  /* 筛选 Tag 宽度测量（放在闭包内，避免 Canvas 上下文被 Alpine 代理） */
  let _filterMeasureCtx = null;
  const _filterTextWidthCache = {};
  function _measureFilterText(text) {
    try {
      if (!_filterMeasureCtx) {
        const canvas = document.createElement('canvas');
        _filterMeasureCtx = canvas.getContext('2d');
      }
      _filterMeasureCtx.font = '12px Inter, system-ui, -apple-system, sans-serif';
      return _filterMeasureCtx.measureText(String(text)).width;
    } catch (e) {
      return String(text).length * 12;
    }
  }

  window.demFilterMixin = {
    openFilterKey: null,
    filterSearch: '',

    filterList(key) {
      return this[key] || [];
    },

    filterOptionValue(opt) {
      return (opt && typeof opt === 'object') ? opt.value : opt;
    },

    filterOptionLabel(opt) {
      return (opt && typeof opt === 'object') ? (opt.label || opt.value) : opt;
    },

    filterLabel(filter, value) {
      const hit = (filter.options || []).find(o => this.filterOptionValue(o) === value);
      return hit ? this.filterOptionLabel(hit) : value;
    },

    filterSelectedLabels(filter) {
      return this.filterList(filter.selectedKey).map(v => this.filterLabel(filter, v));
    },

    filterTextWidth(text) {
      const cacheKey = String(text);
      if (_filterTextWidthCache[cacheKey] != null) return _filterTextWidthCache[cacheKey];
      const width = _measureFilterText(cacheKey);
      _filterTextWidthCache[cacheKey] = width;
      return width;
    },

    filterTagWidth(filter, value) {
      // px-1.5 左右 12px + 删除按钮 12px + 间距 4px = 28px
      const textWidth = this.filterTextWidth(this.filterLabel(filter, value));
      return Math.min(120, textWidth + 28);
    },

    filterVisibleValues(filter) {
      const values = this.filterList(filter.selectedKey);
      if (!values.length) return [];
      const triggerWidth = filter.width || 188;
      // px-2 左右 16px + 右侧箭头区域 20px，预留 2px 余量
      const available = triggerWidth - 34;
      const gap = 4;
      const plusWidth = 28;
      const widths = values.map(v => this.filterTagWidth(filter, v));
      const total = widths.reduce((sum, w) => sum + w, 0) + gap * (values.length - 1);
      if (total <= available) return values.slice();

      const visible = [];
      let used = 0;
      for (let i = 0; i < values.length; i++) {
        const remainingAfterThis = values.length - visible.length - 1;
        const reserve = remainingAfterThis > 0 ? plusWidth + gap : 0;
        const nextUsed = used + widths[i] + (visible.length ? gap : 0);
        if (nextUsed + reserve > available) break;
        visible.push(values[i]);
        used = nextUsed;
      }
      if (visible.length === 0) visible.push(values[0]);
      return visible;
    },

    filterHiddenCount(filter) {
      return this.filterList(filter.selectedKey).length - this.filterVisibleValues(filter).length;
    },

    filterOptions(filter) {
      const list = filter.options || [];
      const kw = (this.filterSearch || '').trim().toLowerCase();
      if (!filter.searchable || !kw) return list;
      return list.filter(o => {
        const label = String(this.filterOptionLabel(o)).toLowerCase();
        const value = String(this.filterOptionValue(o)).toLowerCase();
        return label.includes(kw) || value.includes(kw);
      });
    },

    filterIsSelected(filter, value) {
      return this.filterList(filter.selectedKey).includes(value);
    },

    filterToggle(filter, value) {
      const key = filter.selectedKey;
      if (!this[key]) this[key] = [];
      const list = this[key];
      const idx = list.indexOf(value);
      if (idx >= 0) list.splice(idx, 1);
      else list.push(value);
      if (filter.pageKey) this[filter.pageKey] = 1;
    },

    filterRemove(filter, value) {
      const list = this[filter.selectedKey] || [];
      const idx = list.indexOf(value);
      if (idx >= 0) list.splice(idx, 1);
      if (filter.pageKey) this[filter.pageKey] = 1;
    },

    filterClear(filter) {
      this[filter.selectedKey] = [];
      if (filter.pageKey) this[filter.pageKey] = 1;
    },

    filterOpen(filter) {
      this.openFilterKey = this.openFilterKey === filter.key ? null : filter.key;
      this.filterSearch = '';
    },

    filterClose() {
      this.openFilterKey = null;
      this.filterSearch = '';
    }
  };

  // 自动执行注入
  window.DEM_SHELL_V2.inject();

})();
