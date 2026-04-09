/* ==========================================================================
   Mission Control — Dashboard Application
   Zero-config portfolio dashboard for developers
   ========================================================================== */

(function () {
  'use strict';

  // -------------------------------------------------------------------------
  // Language color map
  // -------------------------------------------------------------------------

  const LANG_COLORS = {
    'Python': '#3572A5', 'JavaScript': '#f1e05a', 'TypeScript': '#3178c6',
    'Go': '#00ADD8', 'Rust': '#dea584', 'Ruby': '#701516',
    'Java': '#b07219', 'Swift': '#F05138', 'Kotlin': '#A97BFF',
    'C': '#555555', 'C++': '#f34b7d', 'C#': '#178600',
    'HTML': '#e34c26', 'CSS': '#563d7c', 'SCSS': '#c6538c',
    'Shell': '#89e051', 'SQL': '#e38c00', 'Markdown': '#083fa1',
    'YAML': '#cb171e', 'JSON': '#6b6b6b', 'TOML': '#9c4221',
    'Docker': '#384d54', 'Terraform': '#5C4EE5', 'React': '#61dafb',
    'R': '#198CE7', 'Dockerfile': '#384d54',
  };

  const AVATAR_COLORS = [
    '#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6',
    '#8b5cf6', '#ef4444', '#14b8a6', '#f97316', '#06b6d4',
  ];

  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------

  let state = {
    projects: [],
    fleet: null,
    filter: 'all',
    searchQuery: '',
    cmdPaletteOpen: false,
    cmdSelectedIndex: 0,
  };

  // -------------------------------------------------------------------------
  // Initialize
  // -------------------------------------------------------------------------

  function init() {
    if (typeof MISSION_DATA === 'undefined') {
      console.error('Mission Control: No data found. Run build_snapshot.py or check data/projects.js');
      renderEmpty();
      return;
    }

    state.projects = MISSION_DATA.projects || [];
    state.fleet = MISSION_DATA.fleet || null;

    render();
    bindEvents();
    startClock();
  }

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------

  function render() {
    const app = document.getElementById('app');
    app.innerHTML = '';
    app.appendChild(createDashboard());
  }

  function createDashboard() {
    const dashboard = el('div', { className: 'dashboard' });

    dashboard.appendChild(createHeader());
    dashboard.appendChild(createSearchBar());
    dashboard.appendChild(createStatsBar());

    if (state.fleet && state.fleet.hosts && state.fleet.hosts.length > 0) {
      dashboard.appendChild(createFleetSection());
    }

    dashboard.appendChild(createFilters());
    dashboard.appendChild(createProjectsGrid());
    dashboard.appendChild(createCmdPalette());

    return dashboard;
  }

  // Header
  function createHeader() {
    const header = el('header', { className: 'header' });

    const left = el('div', { className: 'header-left' });
    left.appendChild(el('div', { className: 'logo', textContent: '◆' }));

    const titleGroup = el('div');
    titleGroup.appendChild(el('div', { className: 'header-title', textContent: 'Mission Control' }));
    titleGroup.appendChild(el('div', { className: 'header-subtitle', textContent: `${state.projects.length} projects tracked` }));
    left.appendChild(titleGroup);

    const right = el('div', { className: 'header-right' });
    right.appendChild(el('div', { className: 'header-time', id: 'clock' }));

    const status = el('div', { className: 'header-status' });
    status.appendChild(el('span', { className: 'dot' }));
    status.appendChild(document.createTextNode('OPERATIONAL'));
    right.appendChild(status);

    header.appendChild(left);
    header.appendChild(right);
    return header;
  }

  // Search Bar
  function createSearchBar() {
    const container = el('div', { className: 'search-container' });
    const bar = el('div', { className: 'search-bar', id: 'search-bar' });

    bar.appendChild(el('span', { className: 'search-icon', textContent: '⌕' }));

    const input = el('input', {
      className: 'search-input',
      id: 'search-input',
      type: 'text',
      placeholder: 'Search projects, agents, commits...',
    });
    bar.appendChild(input);
    bar.appendChild(el('span', { className: 'search-shortcut', textContent: '⌘K' }));

    container.appendChild(bar);
    return container;
  }

  // Stats Bar
  function createStatsBar() {
    const bar = el('div', { className: 'stats-bar' });

    const activeCount = state.projects.filter(p => p.status === 'active').length;
    const allAgents = new Set();
    let totalCommits = 0;

    state.projects.forEach(p => {
      (p.agents || []).forEach(a => allAgents.add(a.email));
      totalCommits += (p.recentCommits || []).length;
    });

    bar.appendChild(createStatCard('Projects', state.projects.length, 'total'));
    bar.appendChild(createStatCard('Active', activeCount, 'active'));
    bar.appendChild(createStatCard('Agents', allAgents.size, 'agents'));
    bar.appendChild(createStatCard('Commits', totalCommits, 'commits'));

    return bar;
  }

  function createStatCard(label, value, cls) {
    const card = el('div', { className: 'stat-card' });
    card.appendChild(el('div', { className: 'stat-label', textContent: label }));
    card.appendChild(el('div', { className: `stat-value ${cls}`, textContent: value }));
    return card;
  }

  // Fleet Section
  function createFleetSection() {
    const section = el('div', { className: 'fleet-section' });

    const header = el('div', { className: 'fleet-header' });
    header.appendChild(el('span', { className: 'fleet-title', textContent: `⚡ ${state.fleet.name || 'Fleet Status'}` }));
    section.appendChild(header);

    const grid = el('div', { className: 'fleet-grid' });
    (state.fleet.hosts || []).forEach(host => {
      grid.appendChild(createFleetCard(host));
    });

    section.appendChild(grid);
    return section;
  }

  function createFleetCard(host) {
    const card = el('div', { className: 'fleet-card' });

    const hdr = el('div', { className: 'fleet-card-header' });
    hdr.appendChild(el('span', { className: 'fleet-card-name', textContent: host.name }));
    hdr.appendChild(el('span', { className: `fleet-card-status ${host.status}` }));
    card.appendChild(hdr);

    card.appendChild(el('div', { className: 'fleet-card-role', textContent: `${host.role} · ${host.uptime || 'N/A'}` }));

    const metrics = el('div', { className: 'fleet-card-metrics' });
    metrics.appendChild(createFleetMetric('CPU', host.cpu));
    metrics.appendChild(createFleetMetric('MEM', host.memory));
    card.appendChild(metrics);

    return card;
  }

  function createFleetMetric(label, value) {
    const wrap = el('div', { style: 'flex:1' });
    wrap.appendChild(el('div', { className: 'fleet-metric', textContent: `${label} ${value || 0}%` }));

    const bar = el('div', { className: 'fleet-metric-bar' });
    const fill = el('div', {
      className: `fleet-metric-fill ${value > 80 ? 'high' : value > 50 ? 'medium' : 'low'}`,
    });
    fill.style.width = `${value || 0}%`;
    bar.appendChild(fill);
    wrap.appendChild(bar);

    return wrap;
  }

  // Filters
  function createFilters() {
    const filters = el('div', { className: 'filters' });
    const categories = getCategories();

    categories.forEach(({ name, count }) => {
      const btn = el('button', {
        className: `filter-btn${state.filter === name ? ' active' : ''}`,
        textContent: name === 'all' ? 'All' : name,
      });

      if (count !== undefined) {
        btn.appendChild(el('span', { className: 'filter-count', textContent: ` ${count}` }));
      }

      btn.addEventListener('click', () => {
        state.filter = name;
        render();
      });

      filters.appendChild(btn);
    });

    return filters;
  }

  function getCategories() {
    const catCounts = {};
    state.projects.forEach(p => {
      catCounts[p.category] = (catCounts[p.category] || 0) + 1;
    });

    const cats = [{ name: 'all', count: state.projects.length }];
    Object.entries(catCounts)
      .sort((a, b) => b[1] - a[1])
      .forEach(([name, count]) => cats.push({ name, count }));

    return cats;
  }

  // Projects Grid
  function createProjectsGrid() {
    const grid = el('div', { className: 'projects-grid' });
    const filtered = getFilteredProjects();

    if (filtered.length === 0) {
      const empty = el('div', { className: 'empty-state' });
      empty.appendChild(el('div', { className: 'empty-state-icon', textContent: '◇' }));
      empty.appendChild(el('div', { className: 'empty-state-title', textContent: 'No projects found' }));
      empty.appendChild(el('div', { className: 'empty-state-text', textContent: 'Try a different filter or search term.' }));
      grid.appendChild(empty);
      return grid;
    }

    filtered.forEach(project => {
      grid.appendChild(createProjectCard(project));
    });

    return grid;
  }

  function getFilteredProjects() {
    let projects = state.projects;

    if (state.filter !== 'all') {
      projects = projects.filter(p => p.category === state.filter);
    }

    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      projects = projects.filter(p => {
        return (
          p.name.toLowerCase().includes(q) ||
          (p.codename || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q) ||
          (p.purpose || '').toLowerCase().includes(q) ||
          (p.agents || []).some(a => a.name.toLowerCase().includes(q)) ||
          (p.recentCommits || []).some(c => c.message.toLowerCase().includes(q)) ||
          Object.keys(p.languages || {}).some(l => l.toLowerCase().includes(q))
        );
      });
    }

    return projects;
  }

  // Project Card
  function createProjectCard(project) {
    const card = el('div', { className: 'project-card' });
    card.style.setProperty('--card-accent', project.statusColor || '#6366f1');

    // Header
    const header = el('div', { className: 'card-header' });
    const titleGroup = el('div', { className: 'card-title-group' });
    titleGroup.appendChild(el('div', { className: 'card-codename', textContent: project.codename || '' }));
    titleGroup.appendChild(el('div', { className: 'card-title', textContent: project.name }));
    header.appendChild(titleGroup);

    const badges = el('div', { className: 'card-badges' });
    const statusBadge = el('span', {
      className: 'badge badge-status',
      textContent: project.status,
    });
    statusBadge.style.background = project.statusColor || '#6b7280';
    badges.appendChild(statusBadge);
    badges.appendChild(el('span', { className: 'badge badge-category', textContent: project.category }));
    header.appendChild(badges);
    card.appendChild(header);

    // Purpose
    card.appendChild(el('div', { className: 'card-purpose', textContent: project.purpose }));

    // Languages bar
    if (project.languages && Object.keys(project.languages).length > 0) {
      card.appendChild(createLanguageBar(project.languages));
    }

    // Stats row
    const stats = el('div', { className: 'card-stats' });
    stats.appendChild(createCardStat('📁', `${project.fileCount || 0} files`));
    stats.appendChild(createCardStat('🌿', `${project.branchCount || 0} branches`));
    stats.appendChild(createCardStat('⏱', project.lastActivityHuman || 'N/A'));
    card.appendChild(stats);

    // Recent commits
    if (project.recentCommits && project.recentCommits.length > 0) {
      const commitsSection = el('div', { className: 'card-commits' });
      commitsSection.appendChild(el('div', { className: 'card-section-title', textContent: 'Recent Activity' }));

      const commitList = el('div', { className: 'commit-list' });
      project.recentCommits.slice(0, 3).forEach(commit => {
        const item = el('div', { className: 'commit-item' });
        item.appendChild(el('span', { className: 'commit-hash', textContent: commit.hash }));
        item.appendChild(el('span', { className: 'commit-message', textContent: commit.message }));
        item.appendChild(el('span', { className: 'commit-time', textContent: commit.timeAgo }));
        commitList.appendChild(item);
      });

      commitsSection.appendChild(commitList);
      card.appendChild(commitsSection);
    }

    // Agents
    if (project.agents && project.agents.length > 0) {
      const agentsSection = el('div', { className: 'card-agents' });
      const avatars = el('div', { className: 'agent-avatars' });

      project.agents.slice(0, 5).forEach((agent, i) => {
        const avatar = el('div', { className: 'agent-avatar', title: `${agent.name} (${agent.commits} commits)` });
        const fallback = el('div', {
          className: 'agent-avatar-fallback',
          textContent: agent.name.split(' ').map(n => n[0]).join(''),
        });
        fallback.style.background = AVATAR_COLORS[i % AVATAR_COLORS.length];
        avatar.appendChild(fallback);
        avatars.appendChild(avatar);
      });

      agentsSection.appendChild(avatars);
      agentsSection.appendChild(el('span', {
        className: 'agent-count',
        textContent: `${project.agents.length} contributor${project.agents.length !== 1 ? 's' : ''}`,
      }));

      card.appendChild(agentsSection);
    }

    // Next steps
    if (project.nextSteps && project.nextSteps.length > 0) {
      const stepsSection = el('div', { className: 'card-next-steps' });
      stepsSection.appendChild(el('div', { className: 'card-section-title', textContent: 'Next Steps' }));

      project.nextSteps.forEach(step => {
        const item = el('div', { className: 'next-step' });
        item.appendChild(el('span', { className: 'next-step-icon', textContent: '→' }));
        item.appendChild(document.createTextNode(step));
        stepsSection.appendChild(item);
      });

      card.appendChild(stepsSection);
    }

    return card;
  }

  function createLanguageBar(languages) {
    const bar = el('div', { className: 'card-languages' });
    const total = Object.values(languages).reduce((a, b) => a + b, 0);

    Object.entries(languages).forEach(([lang, count]) => {
      const pct = (count / total) * 100;
      if (pct < 2) return;

      const segment = el('div', { className: 'lang-segment', title: `${lang}: ${count} files` });
      segment.style.flex = pct;
      segment.style.background = LANG_COLORS[lang] || '#6b7280';
      bar.appendChild(segment);
    });

    return bar;
  }

  function createCardStat(icon, text) {
    const stat = el('div', { className: 'card-stat' });
    stat.appendChild(el('span', { className: 'card-stat-icon', textContent: icon }));
    stat.appendChild(document.createTextNode(text));
    return stat;
  }

  // Command Palette
  function createCmdPalette() {
    const overlay = el('div', { className: 'cmd-palette-overlay', id: 'cmd-overlay' });

    const palette = el('div', { className: 'cmd-palette' });

    const inputWrap = el('div', { className: 'cmd-palette-input-wrap' });
    inputWrap.appendChild(el('span', { textContent: '⌕', style: 'color: var(--text-muted); font-size: 16px;' }));
    inputWrap.appendChild(el('input', {
      className: 'cmd-palette-input',
      id: 'cmd-input',
      type: 'text',
      placeholder: 'Search projects...',
    }));
    palette.appendChild(inputWrap);

    palette.appendChild(el('div', { className: 'cmd-palette-results', id: 'cmd-results' }));

    const footer = el('div', { className: 'cmd-palette-footer' });
    footer.innerHTML = '<span class="cmd-palette-hint"><kbd>↑↓</kbd> navigate</span><span class="cmd-palette-hint"><kbd>↵</kbd> select</span><span class="cmd-palette-hint"><kbd>esc</kbd> close</span>';
    palette.appendChild(footer);

    overlay.appendChild(palette);
    return overlay;
  }

  // Empty state (no data)
  function renderEmpty() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="dashboard">
        <header class="header">
          <div class="header-left">
            <div class="logo">◆</div>
            <div>
              <div class="header-title">Mission Control</div>
              <div class="header-subtitle">No data loaded</div>
            </div>
          </div>
        </header>
        <div class="empty-state" style="margin-top:60px;">
          <div class="empty-state-icon">🛰</div>
          <div class="empty-state-title">No projects detected</div>
          <div class="empty-state-text">
            Run <code style="color:var(--text-accent);font-family:var(--font-mono);">python3 scripts/build_snapshot.py --path ~/your-repos</code> to scan your repositories.
          </div>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // Events
  // -------------------------------------------------------------------------

  function bindEvents() {
    // Search input
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        refreshGrid();
      });
    }

    // Cmd+K
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        toggleCmdPalette();
      }

      if (e.key === 'Escape' && state.cmdPaletteOpen) {
        closeCmdPalette();
      }

      if (state.cmdPaletteOpen) {
        handleCmdNavigation(e);
      }
    });

    // Click outside to close palette
    const overlay = document.getElementById('cmd-overlay');
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeCmdPalette();
      });
    }
  }

  function toggleCmdPalette() {
    state.cmdPaletteOpen = !state.cmdPaletteOpen;
    const overlay = document.getElementById('cmd-overlay');
    if (!overlay) return;

    overlay.classList.toggle('active', state.cmdPaletteOpen);

    if (state.cmdPaletteOpen) {
      const input = document.getElementById('cmd-input');
      if (input) {
        input.value = '';
        setTimeout(() => input.focus(), 50);
      }
      state.cmdSelectedIndex = 0;
      updateCmdResults('');

      // Bind input
      const cmdInput = document.getElementById('cmd-input');
      if (cmdInput) {
        cmdInput.oninput = (e) => {
          state.cmdSelectedIndex = 0;
          updateCmdResults(e.target.value);
        };
      }
    }
  }

  function closeCmdPalette() {
    state.cmdPaletteOpen = false;
    const overlay = document.getElementById('cmd-overlay');
    if (overlay) overlay.classList.remove('active');
  }

  function updateCmdResults(query) {
    const container = document.getElementById('cmd-results');
    if (!container) return;
    container.innerHTML = '';

    const q = query.toLowerCase();
    let results = state.projects;

    if (q) {
      results = results.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.codename || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.agents || []).some(a => a.name.toLowerCase().includes(q))
      );
    }

    if (results.length === 0) {
      container.appendChild(el('div', { className: 'cmd-palette-empty', textContent: 'No results found' }));
      return;
    }

    results.forEach((project, i) => {
      const item = el('div', {
        className: `cmd-result-item${i === state.cmdSelectedIndex ? ' selected' : ''}`,
      });

      const dot = el('span');
      dot.style.cssText = `width:8px;height:8px;border-radius:50%;background:${project.statusColor};flex-shrink:0;`;
      item.appendChild(dot);

      item.appendChild(el('span', { className: 'cmd-result-name', textContent: project.name }));
      item.appendChild(el('span', { className: 'cmd-result-codename', textContent: project.codename || '' }));
      item.appendChild(el('span', { className: 'cmd-result-category', textContent: project.category }));

      item.addEventListener('click', () => {
        closeCmdPalette();
        scrollToProject(project.id);
      });

      container.appendChild(item);
    });
  }

  function handleCmdNavigation(e) {
    const container = document.getElementById('cmd-results');
    if (!container) return;
    const items = container.querySelectorAll('.cmd-result-item');
    if (items.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      state.cmdSelectedIndex = Math.min(state.cmdSelectedIndex + 1, items.length - 1);
      updateSelectedItem(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      state.cmdSelectedIndex = Math.max(state.cmdSelectedIndex - 1, 0);
      updateSelectedItem(items);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (items[state.cmdSelectedIndex]) {
        items[state.cmdSelectedIndex].click();
      }
    }
  }

  function updateSelectedItem(items) {
    items.forEach((item, i) => {
      item.classList.toggle('selected', i === state.cmdSelectedIndex);
    });

    if (items[state.cmdSelectedIndex]) {
      items[state.cmdSelectedIndex].scrollIntoView({ block: 'nearest' });
    }
  }

  function scrollToProject(id) {
    const cards = document.querySelectorAll('.project-card');
    const filtered = getFilteredProjects();

    const index = filtered.findIndex(p => p.id === id);
    if (index >= 0 && cards[index]) {
      cards[index].scrollIntoView({ behavior: 'smooth', block: 'center' });
      cards[index].style.boxShadow = '0 0 0 2px var(--accent-primary), var(--shadow-lg)';
      setTimeout(() => {
        cards[index].style.boxShadow = '';
      }, 2000);
    }
  }

  function refreshGrid() {
    const existingGrid = document.querySelector('.projects-grid');
    if (existingGrid) {
      const newGrid = createProjectsGrid();
      existingGrid.replaceWith(newGrid);
    }
  }

  // -------------------------------------------------------------------------
  // Clock
  // -------------------------------------------------------------------------

  function startClock() {
    function update() {
      const clock = document.getElementById('clock');
      if (clock) {
        const now = new Date();
        clock.textContent = now.toLocaleString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        });
      }
    }
    update();
    setInterval(update, 1000);
  }

  // -------------------------------------------------------------------------
  // Utility
  // -------------------------------------------------------------------------

  function el(tag, props) {
    const element = document.createElement(tag);
    if (props) {
      Object.entries(props).forEach(([key, value]) => {
        if (key === 'className') element.className = value;
        else if (key === 'textContent') element.textContent = value;
        else if (key === 'innerHTML') element.innerHTML = value;
        else if (key === 'style' && typeof value === 'string') element.style.cssText = value;
        else element.setAttribute(key, value);
      });
    }
    return element;
  }

  // -------------------------------------------------------------------------
  // Boot
  // -------------------------------------------------------------------------

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
