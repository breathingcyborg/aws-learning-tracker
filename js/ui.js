export const UI = {
  renderToday(store) {
    const concepts = store.getConcepts();
    const recallQueue = concepts
      .filter(c => store.getRecallStatus(c) !== 'healthy')
      .sort((a, b) => a.lastRecalledAt - b.lastRecalledAt);

    const nudge = recallQueue.length > 0
      ? "Focus on these to keep your knowledge fresh."
      : "You're all caught up! Ready to learn something new?";

    return `
      <div class="space-y-8 animate-in fade-in duration-500">
        <section class="text-center space-y-2 py-6">
          <h2 class="text-3xl font-bold tracking-tight">Daily Nudge</h2>
          <p class="text-zinc-400 max-w-sm mx-auto">${nudge}</p>
          <div class="pt-6 flex justify-center gap-3">
            <a href="prompt-builder.html" target="_blank" class="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 rounded-xl border border-zinc-700 transition-all font-medium flex items-center gap-2"><i data-lucide="wand-2" class="w-4 h-4"></i>Prompt Builder</a>
            <button onclick="app.setView('modules')" class="px-5 py-2.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 rounded-xl border border-sky-500/20 transition-all font-medium">Browse Modules</button>
          </div>
        </section>

        <section class="glass-card p-6 rounded-2xl flex items-center justify-between">
          <div class="space-y-1">
            <h3 class="font-semibold text-lg">Consistency</h3>
            <p class="text-sm text-zinc-400">Keep it up, you're doing great!</p>
          </div>
          <div class="text-center bg-zinc-900/50 px-6 py-3 rounded-2xl border border-zinc-800">
            <span class="text-5xl font-black text-sky-400 drop-shadow-[0_0_15px_rgba(56,189,248,0.3)]">${store.data.streak}</span>
            <span class="block text-[10px] uppercase font-bold tracking-[0.2em] text-zinc-500 mt-1">Day Streak</span>
          </div>
        </section>

        <section class="space-y-4">
          <h3 class="text-sm font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
            <i data-lucide="clock" class="w-4 h-4"></i>
            Recall Queue
          </h3>
          <div class="grid gap-3">
            ${recallQueue.length > 0 ? recallQueue.map(c => this.renderConceptCard(c, store, true)).join('') : `
              <div class="p-8 text-center glass-card rounded-2xl border-dashed border-zinc-800">
                <p class="text-zinc-500 italic">No recalls needed right now. Good work!</p>
              </div>
            `}
          </div>
        </section>
      </div>
    `;
  },

  renderConceptCard(concept, store, isCompact = false) {
    const status = store.getRecallStatus(concept);
    const module = store.getModules().find(m => m.id === concept.moduleId);
    const date = concept.lastRecalledAt === 0 ? 'Never' : new Date(concept.lastRecalledAt).toLocaleDateString();

    const statusColors = {
      'healthy': 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      'at-risk': 'text-amber-500 bg-amber-500/10 border-amber-500/20',
      'forgotten': 'text-rose-500 bg-rose-500/10 border-rose-500/20'
    };

    return `
      <div class="glass-card p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 group hover:border-sky-400/30 transition-all overflow-hidden">
        <div class="space-y-2 flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-zinc-800 text-zinc-400">${module?.name || 'Unknown'}</span>
            <span class="text-zinc-500 mx-1">/</span>
            <span class="text-sm font-bold text-zinc-300">${concept.service}</span>
            <span class="px-2 py-0.5 rounded-[4px] text-[10px] font-black uppercase border ${statusColors[status]}">${status}</span>
            <span class="text-[10px] font-bold text-sky-400/80 ml-auto bg-sky-500/5 px-2 py-0.5 rounded-full border border-sky-500/10">${concept.understanding}% Mastered</span>
          </div>
          <h4 class="text-lg font-bold truncate">${concept.title}</h4>
          ${!isCompact && concept.description ? `<div class="text-sm text-zinc-400 leading-relaxed markdown-content break-words">${marked.parse(concept.description)}</div>` : ''}
          <div class="flex items-center gap-4 text-[10px] text-zinc-500 font-medium">
            <span class="flex items-center gap-1"><i data-lucide="refresh-cw" class="w-3 h-3"></i> ${concept.recallCount || 0} reviews</span>
            <span class="flex items-center gap-1"><i data-lucide="calendar" class="w-3 h-3"></i> Last: ${date}</span>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="ui.showModal('view-concept', { id: '${concept.id}' })" class="flex-1 md:flex-none p-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded-xl border border-zinc-700 hover:border-zinc-600 transition-all tooltip" title="View Details">
            <i data-lucide="eye" class="w-5 h-5"></i>
          </button>
          <button onclick="app.updateRecall('${concept.id}', false)" class="flex-1 md:flex-none p-2.5 bg-zinc-800 hover:bg-emerald-500/20 hover:text-emerald-500 rounded-xl border border-zinc-700 hover:border-emerald-500/30 transition-all tooltip" title="I Remember">
            <i data-lucide="check-circle" class="w-5 h-5"></i>
          </button>
          <button onclick="app.updateRecall('${concept.id}', true)" class="flex-1 md:flex-none p-2.5 bg-zinc-800 hover:bg-rose-500/20 hover:text-rose-500 rounded-xl border border-zinc-700 hover:border-rose-500/30 transition-all tooltip" title="Forgotten">
            <i data-lucide="x-circle" class="w-5 h-5"></i>
          </button>
          <button onclick="ui.showModal('edit-concept', { id: '${concept.id}' })" class="flex-1 md:flex-none p-2.5 bg-zinc-800 hover:bg-sky-500/20 hover:text-sky-400 rounded-xl border border-zinc-700 hover:border-sky-500/30 transition-all tooltip" title="Edit">
            <i data-lucide="edit-3" class="w-5 h-5"></i>
          </button>
        </div>
      </div>
    `;
  },

  renderModules(store) {
    const modules = store.getModules();
    const concepts = store.getConcepts();

    return `
      <div class="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
        <header class="flex justify-between items-center">
          <h2 class="text-2xl font-bold tracking-tight">Curriculum</h2>
        </header>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${modules.map(m => {
      const moduleConcepts = concepts.filter(c => c.moduleId === m.id);
      // Average of Averages: Module Progress = Avg(Chapter Progress)
      let moduleTotalProgress = 0;
      if (m.services.length > 0) {
        m.services.forEach(service => {
          const serviceConcepts = moduleConcepts.filter(c => c.service === service);
          if (serviceConcepts.length > 0) {
            const serviceAvg = serviceConcepts.reduce((acc, c) => {
              const status = store.getRecallStatus(c);
              const healthMultiplier = status === 'healthy' ? 1 : (status === 'at-risk' ? 0.5 : 0);
              return acc + (c.understanding * healthMultiplier);
            }, 0) / serviceConcepts.length;
            moduleTotalProgress += (serviceAvg / m.services.length);
          }
        });
      }

      return `
              <div onclick="app.setView('module-detail', '${m.id}')" class="glass-card p-6 rounded-2xl cursor-pointer hover:bg-zinc-800/50 transition-all border-l-4 border-l-sky-500/50 group">
                <div class="flex justify-between items-start mb-4">
                  <div>
                    <h3 class="text-xl font-bold group-hover:text-sky-400 transition-colors">${m.name}</h3>
                    <p class="text-xs text-zinc-500 mt-1">${moduleConcepts.length} topics learned</p>
                  </div>
                  <div class="bg-sky-500/10 text-sky-400 px-3 py-1 rounded-full text-xs font-black">
                    ${Math.round(moduleTotalProgress)}%
                  </div>
                </div>
                <div class="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                  <div class="h-full bg-sky-500 transition-all duration-1000 shadow-[0_0_10px_rgba(14,165,233,0.3)]" style="width: ${moduleTotalProgress}%"></div>
                </div>
              </div>
            `;
    }).join('')}
        </div>
      </div>
    `;
  },

  renderModuleDetail(store, moduleId) {
    const module = store.getModules().find(m => m.id === moduleId);
    const concepts = store.getConcepts().filter(c => c.moduleId === moduleId);

    if (!module) return '<p>Module not found.</p>';

    return `
      <div class="space-y-8 animate-in slide-in-from-right-4 duration-500">
        <button onclick="app.setView('modules')" class="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-sm font-bold uppercase tracking-widest">
          <i data-lucide="arrow-left" class="w-4 h-4"></i> Back to Curriculum
        </button>

        <header>
          <h2 class="text-3xl font-black tracking-tight mb-2">${module.name}</h2>
          <div class="flex gap-4">
            <div class="glass-card px-4 py-2 rounded-xl border-zinc-800">
              <span class="block text-[10px] text-zinc-500 uppercase font-black">Coverage</span>
              <span class="text-lg font-bold text-sky-400">${Math.round((new Set(concepts.map(c => c.service)).size / module.services.length) * 100)}%</span>
            </div>
            <div class="glass-card px-4 py-2 rounded-xl border-zinc-800">
              <span class="block text-[10px] text-zinc-500 uppercase font-black">Total Knowledge</span>
              <span class="text-lg font-bold">${concepts.length}</span>
            </div>
          </div>
        </header>

        <div class="space-y-12">
          ${module.services.map(service => {
      const serviceConcepts = concepts.filter(c => c.service === service);
      return `
              <section class="space-y-4">
                <div class="flex items-center gap-3 border-b border-zinc-900 pb-2">
                  <h3 class="text-xs font-black uppercase tracking-[0.2em] text-zinc-500">${service}</h3>
                  <div class="flex-1 h-px bg-zinc-900"></div>
                  <button onclick="ui.showModal('log-learning', { moduleId: '${module.id}', service: '${service}' })" class="text-[10px] font-black uppercase text-sky-500 hover:text-sky-400">
                    + Add Topic
                  </button>
                </div>
                <div class="grid grid-cols-1 gap-3">
                  ${serviceConcepts.length > 0 ? serviceConcepts.map(c => this.renderConceptCard(c, store)).join('') : `
                    <div class="py-12 text-center text-zinc-600 border-2 border-dashed border-zinc-900/50 rounded-2xl">
                      <p class="text-xs font-medium italic">No entries for this service yet.</p>
                    </div>
                  `}
                </div>
              </section>
            `;
    }).join('')}
        </div>
      </div>
    `;
  },

  renderSettings(store) {
    const modules = store.getModules();
    const srEnabled = store.data.spacedRepetitionEnabled;
    return `
      <div class="space-y-8 animate-in fade-in duration-500 pb-20">
        <h2 class="text-3xl font-black tracking-tight">Settings</h2>

        <section class="space-y-4">
          <h3 class="text-sm font-black uppercase tracking-widest text-zinc-500 px-1">Learning Behaviour</h3>
          <div class="glass-card p-5 rounded-2xl flex items-center justify-between gap-4">
            <div class="space-y-1">
              <p class="font-bold">Spaced Repetition</p>
              <p class="text-xs text-zinc-500 leading-relaxed">When enabled, concepts are surfaced in your Recall Queue based on how long ago you last reviewed them. Turn off to hide the queue entirely.</p>
            </div>
            <button
              id="sr-toggle-btn"
              onclick="app.toggleSpacedRepetition()"
              class="relative flex-shrink-0 w-12 h-6 rounded-full border transition-all duration-300 focus:outline-none ${srEnabled ? 'bg-sky-500 border-sky-400' : 'bg-zinc-700 border-zinc-600'}"
              aria-label="Toggle spaced repetition"
              aria-pressed="${srEnabled}"
            >
              <span class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${srEnabled ? 'translate-x-6' : 'translate-x-0'}"></span>
            </button>
          </div>
        </section>

        <section class="space-y-6">
          <h3 class="text-sm font-black uppercase tracking-widest text-zinc-500 px-1">Manage Curriculum</h3>
          <div class="space-y-3">
            ${modules.map(m => `
              <div class="glass-card p-5 rounded-2xl flex items-center justify-between group">
                <div>
                  <h4 class="font-bold text-lg">${m.name}</h4>
                  <p class="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">${m.services.length} services defined</p>
                </div>
                <div class="flex gap-2">
                  <button onclick="ui.showModal('edit-module', { id: '${m.id}' })" class="p-2.5 hover:bg-zinc-800 text-zinc-400 hover:text-sky-400 rounded-xl transition-all border border-transparent hover:border-zinc-700">
                    <i data-lucide="edit-3" class="w-4 h-4"></i>
                  </button>
                  <button onclick="app.deleteModule('${m.id}')" class="p-2.5 hover:bg-rose-500/10 text-zinc-400 hover:text-rose-500 rounded-xl transition-all border border-transparent hover:border-rose-500/20">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                  </button>
                </div>
              </div>
            `).join('')}
            <button onclick="ui.showModal('add-module')" class="w-full p-4 border-2 border-dashed border-zinc-900 rounded-2xl text-zinc-600 hover:text-sky-400 hover:border-sky-500/30 hover:bg-sky-500/5 transition-all text-xs font-black uppercase tracking-widest">
              + Create New Module
            </button>
          </div>
        </section>

        <section class="space-y-6">
          <h3 class="text-sm font-black uppercase tracking-widest text-zinc-500 px-1">Import / Export</h3>
          <div class="glass-card p-6 rounded-2xl space-y-4 border-zinc-800">
            <p class="text-sm text-zinc-400 leading-relaxed font-medium">Data is stored in your browser. Back up regularly to avoid loss.</p>
            <div class="flex gap-3">
              <button onclick="app.exportData()" class="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-sm font-bold flex items-center gap-2 transition-all border border-zinc-700">
                <i data-lucide="download" class="w-4 h-4"></i> Export JSON
              </button>
              <label class="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-sm font-bold flex items-center gap-2 transition-all border border-zinc-700 cursor-pointer">
                <i data-lucide="upload" class="w-4 h-4"></i> Import JSON
                <input type="file" onchange="app.importData(event)" class="hidden" accept=".json">
              </label>
            </div>
          </div>
        </section>

        <section class="space-y-6 pt-6">
          <h3 class="text-sm font-black uppercase tracking-widest text-zinc-500 px-1 border-rose-500/20">Danger Zone</h3>
          <div class="glass-card p-6 rounded-2xl border-rose-500/20 bg-rose-500/5 space-y-4">
            <p class="text-sm text-rose-500/80 font-bold leading-relaxed">This will delete all progress, headers, and topics. This action is irreversible.</p>
            <button onclick="app.resetData()" class="px-5 py-2.5 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl text-xs font-black uppercase tracking-[0.1em] flex items-center gap-2 transition-all border border-rose-500/20">
              <i data-lucide="alert-triangle" class="w-4 h-4"></i> Reset Application
            </button>
          </div>
        </section>
      </div>
    `;
  },

  renderHeatmap(store) {
    const activity = store.data.activity || {};
    const today = new Date();
    const days = [];

    // Get last 20 weeks (140 days)
    for (let i = 139; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        count: activity[dateStr] || 0,
        dayOfWeek: d.getDay() === 0 ? 6 : d.getDay() - 1 // Shift: Monday=0, Sunday=6
      });
    }

    const weeks = [];
    let currentWeek = [];
    const firstDay = days[0].dayOfWeek;
    for (let i = 0; i < firstDay; i++) {
      currentWeek.push(null);
    }
    days.forEach(day => {
      currentWeek.push(day);
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    });
    if (currentWeek.length > 0) weeks.push(currentWeek);

    const getColor = (count) => {
      if (count === 0) return 'bg-zinc-800/40';
      if (count <= 2) return 'bg-sky-500/30';
      if (count <= 5) return 'bg-sky-500/60';
      if (count <= 9) return 'bg-sky-500/80';
      return 'bg-sky-400';
    };

    const todayStr = today.toISOString().split('T')[0];

    return `
      <section class="space-y-4">
        <h3 class="text-sm font-black uppercase tracking-widest text-zinc-500 flex justify-between px-1">
          <span>Activity</span>
          <span class="text-[10px] normal-case text-zinc-600 font-medium tracking-tight">Last 20 weeks</span>
        </h3>
        <div class="glass-card p-5 rounded-2xl overflow-x-auto border-zinc-800">
          <div class="flex gap-1.5 min-w-max">
            ${weeks.map(week => `
              <div class="flex flex-col gap-1.5">
                ${week.map(day => {
      if (!day) return `<div class="w-3 h-3 rounded-sm opacity-0"></div>`;
      const isToday = day.date === todayStr;
      return `
                    <div 
                      class="w-3 h-3 rounded-sm ${getColor(day.count)} transition-all hover:ring-2 hover:ring-sky-400/50 cursor-pointer ${isToday ? 'ring-1 ring-zinc-500' : ''}" 
                      title="${day.date}: ${day.count} activities"
                    ></div>
                  `;
    }).join('')}
              </div>
            `).join('')}
          </div>
          <div class="flex justify-end items-center gap-2 mt-4 text-[9px] font-bold text-zinc-600 uppercase tracking-widest">
            <span>Less</span>
            <div class="flex gap-1">
              <div class="w-2.5 h-2.5 rounded-sm bg-zinc-800/40"></div>
              <div class="w-2.5 h-2.5 rounded-sm bg-sky-500/30"></div>
              <div class="w-2.5 h-2.5 rounded-sm bg-sky-500/60"></div>
              <div class="w-2.5 h-2.5 rounded-sm bg-sky-500/80"></div>
              <div class="w-2.5 h-2.5 rounded-sm bg-sky-400"></div>
            </div>
            <span>More</span>
          </div>
        </div>
      </section>
    `;
  },

  renderProgress(store) {
    const concepts = store.getConcepts();
    const modules = store.getModules();

    // Global Mastery Average
    let globalTotal = 0;
    modules.forEach(m => {
      let moduleAvg = 0;
      const moduleConcepts = concepts.filter(c => c.moduleId === m.id);
      if (m.services.length > 0) {
        m.services.forEach(service => {
          const serviceConcepts = moduleConcepts.filter(c => c.service === service);
          if (serviceConcepts.length > 0) {
            const svcAvg = serviceConcepts.reduce((acc, c) => {
              const status = store.getRecallStatus(c);
              const multi = status === 'healthy' ? 1 : (status === 'at-risk' ? 0.5 : 0);
              return acc + (c.understanding * multi);
            }, 0) / serviceConcepts.length;
            moduleAvg += (svcAvg / m.services.length);
          }
        });
      }
      globalTotal += (moduleAvg / modules.length);
    });

    return `
      <div class="space-y-8 animate-in fade-in duration-500">
        <h2 class="text-3xl font-black tracking-tight">Analytics</h2>

        <div class="glass-card p-10 rounded-3xl text-center space-y-4 relative overflow-hidden border-zinc-800">
          <div class="absolute top-0 right-0 p-4 opacity-[0.03] select-none">
            <i data-lucide="trending-up" class="w-48 h-48"></i>
          </div>
          <p class="text-zinc-500 text-xs font-black uppercase tracking-[0.3em]">Overall Mastery Score</p>
          <div class="text-8xl font-black text-sky-400 drop-shadow-[0_0_20px_rgba(56,189,248,0.2)]">${Math.round(globalTotal)}<span class="text-3xl text-sky-600 ml-1">%</span></div>
          <p class="text-zinc-500 max-w-xs mx-auto text-xs leading-relaxed font-medium">Tracking ${concepts.length} active topics across ${modules.length} specialized modules.</p>
        </div>

        ${this.renderHeatmap(store)}

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="glass-card p-6 rounded-2xl border-zinc-800">
            <div class="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-2">Actions Today</div>
            <div class="text-2xl font-black text-sky-400">${store.data.activity[new Date().toISOString().split('T')[0]] || 0}</div>
          </div>
          <div class="glass-card p-6 rounded-2xl border-zinc-800">
            <div class="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-2">Streak</div>
            <div class="text-2xl font-black">${store.data.streak} days</div>
          </div>
          <div class="glass-card p-6 rounded-2xl border-zinc-800">
            <div class="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-2">Retention</div>
            <div class="text-2xl font-black">${Math.round((concepts.filter(c => store.getRecallStatus(c) === 'healthy').length / (concepts.length || 1)) * 100)}%</div>
          </div>
          <div class="glass-card p-6 rounded-2xl border-zinc-800">
            <div class="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-2">At Risk</div>
            <div class="text-2xl font-black text-amber-500">${concepts.filter(c => store.getRecallStatus(c) === 'at-risk').length}</div>
          </div>
        </div>
      </div>
    `;
  },

  showModal(type, data = {}) {
    if (window.event) window.event.stopPropagation();
    this._modalData = { type, ...data };
    const container = document.getElementById('modal-container');
    const content = document.getElementById('modal-content');
    content.classList.remove('max-w-md', 'max-w-2xl');
    content.classList.add(type === 'view-concept' ? 'max-w-2xl' : 'max-w-md');

    content.innerHTML = this.getModalHTML(type, data);
    container.classList.remove('hidden');
    container.classList.add('flex');
    setTimeout(() => {
      content.classList.remove('scale-95', 'opacity-0');
      lucide.createIcons();
      content.querySelectorAll('pre code').forEach((block) => {
        hljs.highlightElement(block);
      });
    }, 10);
  },

  hideModal() {
    if (window.event) window.event.stopPropagation();
    const container = document.getElementById('modal-container');
    const content = document.getElementById('modal-content');
    content.classList.add('scale-95', 'opacity-0');
    setTimeout(() => {
      container.classList.add('hidden');
      container.classList.remove('flex');
    }, 200);
  },

  getModalHTML(type, data) {
    if (type === 'log-learning') {
      const modules = app.store.getModules();
      const selectedModuleId = data.moduleId || (modules.length > 0 ? modules[0].id : '');
      const selectedModule = modules.find(m => m.id === selectedModuleId);
      const services = selectedModule ? selectedModule.services : [];
      const selectedService = data.service || (services.length > 0 ? services[0] : '');

      const allConcepts = app.store.getConcepts();
      const relevantTopics = allConcepts.filter(c => c.moduleId === selectedModuleId && c.service === selectedService);

      return `
        <div class="space-y-6">
          <div class="flex justify-between items-center text-zinc-100">
            <h3 class="text-xl font-extrabold tracking-tight">Log Learning</h3>
            <button onclick="ui.hideModal()" class="text-zinc-500 hover:text-white transition-colors bg-zinc-950 p-1.5 rounded-lg border border-zinc-800"><i data-lucide="x" class="w-5 h-5"></i></button>
          </div>
          <form onsubmit="app.handleLogLearning(event); return false;" class="space-y-5">
            <div class="grid grid-cols-2 gap-3">
              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">Module</label>
                <select name="moduleId" onchange="ui.updateServiceSelect(this.value)" class="w-full px-3 py-2.5 rounded-xl border border-zinc-800 bg-zinc-950 font-bold text-sm">
                  ${modules.map(m => `<option value="${m.id}" ${m.id === selectedModuleId ? 'selected' : ''}>${m.name}</option>`).join('')}
                </select>
              </div>
              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">Service</label>
                <select id="service-select" name="service" onchange="ui.updateTopicDatalist()" class="w-full px-3 py-2.5 rounded-xl border border-zinc-800 bg-zinc-950 font-bold text-sm">
                  ${services.map(s => `<option value="${s}" ${s === selectedService ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">Topic / Concept</label>
              <div class="relative group">
                <input 
                  type="text" 
                  id="topic-input"
                  name="title" 
                  autocomplete="off"
                  onfocus="ui.showTopicSuggestions()"
                  onclick="ui.showTopicSuggestions()"
                  oninput="ui.filterTopicSuggestions(this.value)"
                  placeholder="Select existing or type new..." 
                  class="w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all border border-zinc-800 bg-zinc-950 font-bold placeholder:text-zinc-700"
                >
                <div id="topic-suggestions" class="hidden absolute top-full left-0 right-0 z-50 mt-1 max-h-48 overflow-y-auto bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-1 animate-in fade-in slide-in-from-top-2 duration-200">
                  <!-- Suggestions injected here -->
                </div>
              </div>
            </div>

            <div class="space-y-1.5">
              <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex justify-between">
                <span>Key Insight</span>
                <span class="text-sky-500/50">Supports Markdown</span>
              </label>
              <textarea id="desc-input" name="description" rows="3" placeholder="What did you learn or revise?" class="w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all border border-zinc-800 bg-zinc-950 font-medium resize-none text-sm"></textarea>
            </div>

            <div class="space-y-3 bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800/50 shadow-inner">
              <div class="flex justify-between items-center">
                <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">Understanding Mastery</label>
                <span id="mastery-val" class="text-xs font-black text-sky-400">50%</span>
              </div>
              <input type="range" name="understanding" id="mastery-slider" min="0" max="100" value="50" oninput="ui.handleSliderInput(this); document.getElementById('mastery-val').innerText = this.value + '%'" class="w-full accent-sky-500 h-1.5 bg-zinc-950 rounded-lg appearance-none cursor-pointer" style="background-size: 50% 100%">
            </div>

            <button type="submit" class="w-full py-4 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-black uppercase tracking-widest shadow-lg shadow-sky-500/10 transition-all active:scale-[0.98] mt-2">
              Save & Log Activity
            </button>
          </form>
        </div>
      `;
    }

    if (type === 'view-concept') {
      const concept = app.store.getConcepts().find(c => c.id === data.id);
      if (!concept) return '';
      const module = app.store.getModules().find(m => m.id === concept.moduleId);

      return `
        <div class="space-y-6 max-h-[80vh] overflow-y-auto pr-2 custom-scrollbar">
          <div class="flex justify-between items-start">
            <div class="space-y-1">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-zinc-800 text-zinc-400">${module?.name || 'Unknown'}</span>
                <span class="text-zinc-500">/</span>
                <span class="text-xs font-bold text-sky-400">${concept.service}</span>
              </div>
              <h3 class="text-2xl font-black tracking-tight text-white">${concept.title}</h3>
            </div>
            <button onclick="ui.hideModal()" class="text-zinc-500 hover:text-white transition-colors p-2 bg-zinc-950 rounded-lg border border-zinc-800"><i data-lucide="x" class="w-5 h-5"></i></button>
          </div>
          
          <div class="text-sm text-zinc-300 leading-relaxed markdown-content break-words border-t border-zinc-800 pt-6">
            ${marked.parse(concept.description || '*No description provided.*')}
          </div>

          <div class="pt-6 border-t border-zinc-800 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-zinc-500">
            <span class="flex items-center gap-1.5"><i data-lucide="target" class="w-3 h-3"></i> Mastery: ${concept.understanding}%</span>
            <span class="flex items-center gap-1.5"><i data-lucide="refresh-cw" class="w-3 h-3"></i> Reviews: ${concept.recallCount || 0}</span>
          </div>
        </div>
      `;
    }

    if (type === 'edit-concept') {
      const concept = app.store.getConcepts().find(c => c.id === data.id);
      if (!concept) return '';

      return `
        <div class="space-y-6">
          <div class="flex justify-between items-center">
            <h3 class="text-xl font-bold tracking-tight">Edit Topic</h3>
            <button onclick="ui.hideModal()" class="text-zinc-500 hover:text-white transition-colors"><i data-lucide="x"></i></button>
          </div>
          <form onsubmit="app.handleUpdateConcept(event, '${concept.id}'); return false;" class="space-y-5">
            <div class="space-y-1.5">
              <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">Topic Title</label>
              <input type="text" name="title" value="${concept.title}" required class="w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none border border-zinc-800 bg-zinc-950 font-bold">
            </div>
            <div class="space-y-1.5">
              <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex justify-between">
                <span>Description</span>
                <span class="text-sky-500/50">Supports Markdown</span>
              </label>
              <textarea name="description" rows="4" class="w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none border border-zinc-800 bg-zinc-950 font-medium resize-none">${concept.description || ''}</textarea>
            </div>
            <div class="space-y-1.5">
              <div class="flex justify-between items-center mb-1">
                <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">Understanding Mastery</label>
                <span id="edit-mastery-val" class="text-xs font-black text-sky-400">${concept.understanding}%</span>
              </div>
              <input type="range" name="understanding" min="0" max="100" value="${concept.understanding}" oninput="ui.handleSliderInput(this); document.getElementById('edit-mastery-val').innerText = this.value + '%'" class="w-full accent-sky-500 h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer" style="background-size: ${concept.understanding}% 100%">
            </div>
            <div class="flex gap-3">
                <button type="button" onclick="app.deleteConcept('${concept.id}')" class="p-4 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl transition-all border border-rose-500/20"><i data-lucide="trash-2" class="w-5 h-5"></i></button>
                <button type="submit" class="flex-1 py-4 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-black uppercase tracking-widest shadow-lg transition-all">Apply Changes</button>
            </div>
          </form>
        </div>
      `;
    }

    if (type === 'add-module' || type === 'edit-module') {
      const isEdit = type === 'edit-module';
      const module = isEdit ? app.store.getModules().find(m => m.id === data.id) : { name: '', services: [] };

      return `
        <div class="space-y-6">
          <div class="flex justify-between items-center">
            <h3 class="text-xl font-bold tracking-tight">${isEdit ? 'Edit' : 'New'} Module</h3>
            <button onclick="ui.hideModal()" class="text-zinc-500 hover:text-white"><i data-lucide="x"></i></button>
          </div>
          <form onsubmit="app.handleModuleSave(event, ${isEdit ? `'${data.id}'` : 'null'}); return false;" class="space-y-5">
            <div class="space-y-1.5">
              <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">Module Name</label>
              <input type="text" name="name" value="${module.name}" required placeholder="e.g. Serverless" class="w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none border border-zinc-800 bg-zinc-950 font-bold">
            </div>
            <div class="space-y-1.5">
              <label class="text-[10px] font-black uppercase tracking-widest text-zinc-500">Services (one per line)</label>
              <textarea name="services" rows="5" required placeholder="Lambda&#10;API Gateway" class="w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none border border-zinc-800 bg-zinc-950 font-medium resize-none leading-relaxed">${module.services.join('\n')}</textarea>
            </div>
            <button type="submit" class="w-full py-4 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-black uppercase tracking-widest transition-all active:scale-[0.98] shadow-lg shadow-sky-500/10">${isEdit ? 'Save Changes' : 'Initialize Module'}</button>
          </form>
        </div>
      `;
    }

    return '';
  },

  updateServiceSelect(moduleId) {
    const serviceSelect = document.getElementById('service-select');
    if (!serviceSelect) return;

    const module = app.store.getModules().find(m => m.id === moduleId);
    if (module) {
      serviceSelect.innerHTML = module.services.map(s => `<option value="${s}">${s}</option>`).join('');
      this.updateTopicDatalist();
    }
  },

  updateTopicDatalist() {
    this.showTopicSuggestions(); // Refresh the custom suggestions
  },

  showTopicSuggestions() {
    const moduleId = document.querySelector('select[name="moduleId"]')?.value;
    const service = document.getElementById('service-select')?.value;
    const container = document.getElementById('topic-suggestions');
    if (!moduleId || !service || !container) return;

    const relevantTopics = app.store.getConcepts().filter(c => c.moduleId === moduleId && c.service === service);

    if (relevantTopics.length === 0) {
      container.classList.add('hidden');
      return;
    }

    const suggestionsHTML = relevantTopics.map(t => `
      <div 
        onmousedown="ui.selectTopicById('${t.id}')"
        class="px-4 py-2 hover:bg-sky-500/10 cursor-pointer rounded-lg text-sm group flex justify-between items-center transition-colors border border-transparent hover:border-sky-500/20"
      >
        <div class="flex flex-col">
          <span class="font-bold text-zinc-300 group-hover:text-sky-400">${t.title}</span>
        </div>
        <span class="text-[10px] font-black text-sky-400 bg-sky-500/10 px-1.5 py-0.5 rounded">${t.understanding}%</span>
      </div>
    `).join('');

    container.innerHTML = `
      <div class="p-1 space-y-1">
        ${suggestionsHTML}
        <div id="new-topic-indicator" class="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-zinc-600 border-t border-zinc-800 mt-1 pt-2 hidden">
          New Topic
        </div>
      </div>
    `;

    container.classList.remove('hidden');

    // Close on click outside
    const closeSuggestions = (e) => {
      if (!e.target.closest('#topic-input') && !e.target.closest('#topic-suggestions')) {
        container.classList.add('hidden');
        document.removeEventListener('mousedown', closeSuggestions);
      }
    };
    document.addEventListener('mousedown', closeSuggestions);
  },

  filterTopicSuggestions(query) {
    const container = document.getElementById('topic-suggestions');
    if (!container) return;

    const items = container.querySelectorAll('.cursor-pointer');
    const indicator = document.getElementById('new-topic-indicator');
    let visibleCount = 0;
    let exactMatch = false;

    for (const item of items) {
      const title = item.querySelector('.font-bold').innerText;
      const isMatch = title.toLowerCase().includes(query.toLowerCase());
      item.style.display = isMatch ? 'flex' : 'none';
      if (isMatch) visibleCount++;
      if (title.toLowerCase() === query.toLowerCase()) exactMatch = true;
    }

    if (indicator) {
      indicator.style.display = (query.trim() === '' || exactMatch) ? 'none' : 'block';
    }

    container.classList.toggle('hidden', visibleCount === 0 && (query.trim() === '' || exactMatch));
  },

  selectTopicById(id) {
    if (window.event) window.event.stopPropagation();
    const concept = app.store.getConcepts().find(c => c.id === id);
    if (!concept) return;
    this.selectTopic(concept.title, concept.description, concept.understanding);
  },

  selectTopic(title, desc, mastery) {
    if (window.event) window.event.stopPropagation();
    const topicInput = document.getElementById('topic-input');
    const descInput = document.getElementById('desc-input');
    const masterySlider = document.getElementById('mastery-slider');
    const masteryVal = document.getElementById('mastery-val');

    if (topicInput) topicInput.value = title;
    if (descInput) descInput.value = desc || '';
    if (masterySlider) {
      masterySlider.value = mastery;
      this.handleSliderInput(masterySlider);
      if (masteryVal) masteryVal.innerText = mastery + '%';
    }

    const suggestions = document.getElementById('topic-suggestions');
    if (suggestions) suggestions.classList.add('hidden');
  },

  handleSliderInput(target) {
    const val = target.value;
    target.style.backgroundSize = val + '% 100%';
  }
};
