export const UI = {
  renderToday(store) {
    const concepts = store.getConcepts();
    const recallQueue = concepts
      .filter(c => store.getRecallStatus(c.lastRecalledAt) !== 'healthy')
      .sort((a, b) => a.lastRecalledAt - b.lastRecalledAt)
      .slice(0, 3);

    const nudge = recallQueue.length > 0
      ? "Focus on these to keep your knowledge fresh."
      : "You're all caught up! Ready to learn something new?";

    return `
      <div class="space-y-8 animate-in fade-in duration-500">
        <section class="text-center space-y-2 py-6">
          <h2 class="text-3xl font-bold tracking-tight">Daily Nudge</h2>
          <p class="text-slate-400 max-w-sm mx-auto">${nudge}</p>
          <div class="pt-4 flex justify-center gap-3">
            <button onclick="ui.showModal('log-learning')" class="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 rounded-xl border border-zinc-700 transition-all font-medium">Log Learning</button>
            <button onclick="app.setView('modules')" class="px-5 py-2.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 rounded-xl border border-sky-500/20 transition-all font-medium">Browse Modules</button>
          </div>
        </section>

        <section class="space-y-4">
          <h3 class="text-sm font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
            <i data-lucide="clock" class="w-4 h-4"></i>
            Recall Queue
          </h3>
          <div class="grid gap-3">
            ${recallQueue.length > 0 ? recallQueue.map(c => this.renderRecallCard(c, store)).join('') : `
              <div class="p-8 text-center glass-card rounded-2xl border-dashed border-zinc-800">
                <p class="text-zinc-500 italic">No recalls needed right now. Good work!</p>
              </div>
            `}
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
      </div>
    `;
  },

  renderRecallCard(concept, store) {
    const status = store.getRecallStatus(concept.lastRecalledAt);
    const module = store.getModules().find(m => m.id === concept.moduleId);
    const date = new Date(concept.lastRecalledAt).toLocaleDateString();

    return `
      <div class="glass-card p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 group hover:border-sky-500/30 transition-all">
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-zinc-800 text-zinc-400">${module?.name || 'Unknown'}</span>
            <span class="text-zinc-500 mx-1">/</span>
            <span class="text-sm font-medium text-zinc-300">${concept.service}</span>
          </div>
          <h4 class="text-lg font-semibold">${concept.title}</h4>
          <p class="text-xs text-zinc-500">Last practiced: ${concept.lastRecalledAt === 0 ? 'Never' : date}</p>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="app.updateRecall('${concept.id}', false)" class="flex-1 md:flex-none px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 rounded-lg border border-emerald-500/20 text-sm font-semibold transition-colors">I Remember</button>
          <button onclick="app.updateRecall('${concept.id}', true)" class="flex-1 md:flex-none px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 rounded-lg border border-rose-500/20 text-sm font-semibold transition-colors">Forgot</button>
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
          <h2 class="text-2xl font-bold">Course Modules</h2>
        </header>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${modules.map(m => {
      const moduleConcepts = concepts.filter(c => c.moduleId === m.id);
      const healthyCount = moduleConcepts.filter(c => store.getRecallStatus(c.lastRecalledAt) === 'healthy').length;
      const progress = moduleConcepts.length > 0 ? (healthyCount / moduleConcepts.length) * 100 : 0;
      const atRiskCount = moduleConcepts.filter(c => store.getRecallStatus(c.lastRecalledAt) === 'at-risk').length;
      const forgottenCount = moduleConcepts.filter(c => store.getRecallStatus(c.lastRecalledAt) === 'forgotten').length;

      return `
              <div onclick="app.setView('module-detail', '${m.id}')" class="glass-card p-6 rounded-2xl cursor-pointer hover:bg-zinc-800/50 transition-all border-l-4 border-l-emerald-500/50 group">
                <div class="flex justify-between items-start mb-4">
                  <div>
                    <h3 class="text-xl font-bold group-hover:text-sky-400 transition-colors">${m.name}</h3>
                    <p class="text-xs text-zinc-500 mt-1">${moduleConcepts.length} concepts tracking</p>
                  </div>
                  <i data-lucide="chevron-right" class="w-5 h-5 text-zinc-600 group-hover:text-sky-400 transition-all"></i>
                </div>
                
                <div class="space-y-3">
                  <div class="flex justify-between text-xs font-semibold">
                    <span class="text-zinc-400">Mastery</span>
                    <span class="${progress === 100 ? 'text-emerald-400' : 'text-sky-400'}">${Math.round(progress)}%</span>
                  </div>
                  <div class="w-full h-2 bg-zinc-950 rounded-full overflow-hidden">
                    <div class="h-full bg-sky-500/70 rounded-full transition-all duration-1000" style="width: ${progress}%"></div>
                  </div>
                  <div class="flex gap-4 pt-1">
                    <div class="flex items-center gap-1.5 text-[10px] font-bold uppercase text-zinc-500">
                      <div class="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> ${healthyCount} Healthy
                    </div>
                    <div class="flex items-center gap-1.5 text-[10px] font-bold uppercase text-zinc-500">
                      <div class="w-1.5 h-1.5 rounded-full bg-warning"></div> ${atRiskCount} At Risk
                    </div>
                    <div class="flex items-center gap-1.5 text-[10px] font-bold uppercase text-zinc-500">
                      <div class="w-1.5 h-1.5 rounded-full bg-danger"></div> ${forgottenCount} Forgotten
                    </div>
                  </div>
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
    if (!module) return '<p>Module not found</p>';

    const concepts = store.getConcepts().filter(c => c.moduleId === moduleId);

    // Group concepts by service
    const grouped = module.services.reduce((acc, svc) => {
      acc[svc] = concepts.filter(c => c.service === svc);
      return acc;
    }, {});

    return `
      <div class="space-y-6 animate-in fade-in duration-300">
        <button onclick="app.setView('modules')" class="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-sm font-medium">
          <i data-lucide="arrow-left" class="w-4 h-4"></i> Back to Modules
        </button>

        <div class="flex justify-between items-end">
          <div>
            <h2 class="text-3xl font-bold">${module.name}</h2>
            <p class="text-zinc-400">Manage and recall your learned concepts</p>
          </div>
          <button onclick="ui.showModal('log-learning', { moduleId: '${moduleId}' })" class="px-4 py-2 bg-sky-500 hover:bg-sky-400 rounded-xl text-sm font-bold flex items-center gap-2 transition-all">
            <i data-lucide="plus" class="w-4 h-4"></i> Add Concept
          </button>
        </div>

        <div class="space-y-10 pt-4">
          ${module.services.map(svc => `
            <section class="space-y-4">
              <h3 class="text-lg font-bold flex items-center gap-3">
                <span class="w-1.5 h-6 bg-sky-500 rounded-full"></span>
                ${svc}
                <span class="text-sm font-normal text-zinc-500">(${grouped[svc].length})</span>
              </h3>
              <div class="grid gap-3">
                ${grouped[svc].length > 0 ? grouped[svc].map(c => this.renderConceptItem(c, store)).join('') : `
                  <div class="p-6 text-center glass-card rounded-2xl border-dashed border-zinc-800">
                    <p class="text-zinc-500 text-sm">No concepts logged for ${svc} yet.</p>
                  </div>
                `}
              </div>
            </section>
          `).join('')}
        </div>
      </div>
    `;
  },

  renderConceptItem(concept, store) {
    const status = store.getRecallStatus(concept.lastRecalledAt);
    const date = new Date(concept.lastRecalledAt).toLocaleDateString();

    return `
      <div class="glass-card p-5 rounded-2xl transition-all border-l-2 ${status === 'healthy' ? 'border-emerald-500/50' : status === 'at-risk' ? 'border-warning/50' : 'border-danger/50'}">
        <div class="flex justify-between items-start gap-4">
          <div class="space-y-2 flex-1">
            <div class="flex items-center gap-3">
              <h4 class="font-bold text-lg">${concept.title}</h4>
              <span class="px-2 py-0.5 rounded-[4px] text-[10px] font-black uppercase tracking-widest ${status === 'healthy' ? 'bg-emerald-500/10 text-emerald-400' : status === 'at-risk' ? 'bg-warning/10 text-orange-400' : 'bg-danger/10 text-rose-400'}">
                ${status.replace('-', ' ')}
              </span>
            </div>
            ${concept.description ? `<p class="text-sm text-zinc-400 leading-relaxed">${concept.description}</p>` : ''}
            <div class="flex items-center gap-4 text-[11px] text-zinc-500 font-medium">
              <span class="flex items-center gap-1"><i data-lucide="calendar" class="w-3 h-3"></i> last: ${concept.lastRecalledAt === 0 ? 'Never' : date}</span>
              <span class="flex items-center gap-1"><i data-lucide="zap" class="w-3 h-3"></i> conf: ${concept.confidence}/5</span>
            </div>
          </div>
          <div class="flex flex-col gap-2">
            <button onclick="app.updateRecall('${concept.id}', false)" class="p-2 hover:bg-emerald-500/10 text-emerald-500 rounded-lg transition-colors border border-transparent hover:border-emerald-500/10" title="I remember this">
              <i data-lucide="check-circle-2"></i>
            </button>
            <button onclick="app.updateRecall('${concept.id}', true)" class="p-2 hover:bg-rose-500/10 text-rose-500 rounded-lg transition-colors border border-transparent hover:border-rose-500/10" title="I forgot this">
              <i data-lucide="alert-circle"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  },

  renderSettings(store) {
    const modules = store.getModules();
    return `
      <div class="space-y-8 animate-in fade-in duration-300">
        <h2 class="text-3xl font-bold">Settings & Data</h2>

        <section class="space-y-4">
          <h3 class="text-lg font-bold flex items-center gap-2">
            <i data-lucide="layers" class="w-5 h-5 text-sky-400"></i>
            Manage Modules
          </h3>
          <div class="grid gap-3">
            ${modules.map(m => `
              <div class="glass-card p-4 rounded-xl flex items-center justify-between border-zinc-800/50">
                <div>
                  <h4 class="font-semibold">${m.name}</h4>
                  <p class="text-xs text-zinc-500">${m.services.join(', ')}</p>
                </div>
                <div class="flex gap-2">
                  <button onclick="ui.showModal('edit-module', { id: '${m.id}' })" class="p-2 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-400">
                    <i data-lucide="edit-3" class="w-4 h-4"></i>
                  </button>
                  <button onclick="app.deleteModule('${m.id}')" class="p-2 hover:bg-rose-500/10 text-rose-500 rounded-lg transition-colors">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                  </button>
                </div>
              </div>
            `).join('')}
            <button onclick="ui.showModal('add-module')" class="w-full p-4 border-2 border-dashed border-zinc-800 rounded-xl text-zinc-500 hover:text-sky-400 hover:border-sky-500/30 hover:bg-sky-500/5 transition-all text-sm font-bold flex items-center justify-center gap-2">
              <i data-lucide="plus-circle" class="w-5 h-5"></i> Add New Module
            </button>
          </div>
        </section>

        <section class="space-y-4 pt-4">
          <h3 class="text-lg font-bold flex items-center gap-2">
            <i data-lucide="database" class="w-5 h-5 text-sky-400"></i>
            Data Backup
          </h3>
          <div class="glass-card p-6 rounded-2xl space-y-4">
            <p class="text-sm text-zinc-400">Export your learning journey to a JSON file or restore from a backup. Clearing your browser cache will delete your local data.</p>
            <div class="flex gap-3">
              <button onclick="app.exportData()" class="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-sm font-bold flex items-center gap-2 transition-all border border-zinc-700">
                <i data-lucide="download" class="w-4 h-4"></i> Export JSON
              </button>
              <label class="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-sm font-bold flex items-center gap-2 transition-all border border-zinc-700 cursor-pointer">
                <i data-lucide="upload" class="w-4 h-4"></i> Import JSON
                <input type="file" onchange="app.importData(event)" class="hidden" accept=".json">
              </label>
            </div>
          </div>
        </section>

        <section class="space-y-4 pt-4">
          <h3 class="text-lg font-bold flex items-center gap-2 text-rose-500">
            <i data-lucide="alert-triangle" class="w-5 h-5"></i>
            Danger Zone
          </h3>
          <div class="glass-card p-6 rounded-2xl border-rose-500/20 bg-rose-500/5 space-y-4">
            <p class="text-sm text-zinc-400 font-medium">This will wipe all your logged concepts and reset your streak. Modules will be reset to default.</p>
            <button onclick="app.resetData()" class="px-5 py-2.5 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl text-sm font-black flex items-center gap-2 transition-all border border-rose-500/20">
              <i data-lucide="trash-2" class="w-4 h-4"></i> RESET ALL DATA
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

    // Group by weeks
    const weeks = [];
    let currentWeek = [];

    // Fill initial padding if necessary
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
      if (count === 0) return 'bg-zinc-800/50';
      if (count <= 2) return 'bg-sky-400/30';
      if (count <= 5) return 'bg-sky-400/60';
      if (count <= 9) return 'bg-sky-400/80';
    };

    return `
      <section class="space-y-4">
        <h3 class="text-sm font-bold uppercase tracking-widest text-zinc-500 flex justify-between">
          <span>Activity</span>
          <span class="text-[10px] normal-case text-zinc-600">Last 20 weeks</span>
        </h3>
        <div class="glass-card p-4 rounded-2xl overflow-x-auto">
          <div class="flex gap-1 min-w-max">
            ${weeks.map(week => `
              <div class="flex flex-col gap-1">
                ${week.map(day => {
      if (!day) return `<div class="w-2.5 h-2.5 rounded-sm opacity-0"></div>`;
      return `
                    <div 
                      class="w-2.5 h-2.5 rounded-sm ${getColor(day.count)} transition-all hover:ring-1 hover:ring-sky-400/50 cursor-pointer" 
                      title="${day.date}: ${day.count} activities"
                    ></div>
                  `;
    }).join('')}
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  },

  renderProgress(store) {
    const concepts = store.getConcepts();
    const modules = store.getModules();
    const healthyCount = concepts.filter(c => store.getRecallStatus(c.lastRecalledAt) === 'healthy').length;
    const progress = concepts.length > 0 ? (healthyCount / concepts.length) * 100 : 0;

    return `
      <div class="space-y-8 animate-in fade-in duration-300">
        <h2 class="text-3xl font-bold">Overall Progress</h2>

        <div class="glass-card p-8 rounded-3xl text-center space-y-4 relative overflow-hidden">
          <div class="absolute top-0 right-0 p-4 opacity-[0.02]">
            <i data-lucide="trending-up" class="w-32 h-32"></i>
          </div>
          <p class="text-zinc-400 text-sm font-medium uppercase tracking-widest">Active Retention Score</p>
          <div class="text-7xl font-black text-sky-400">${Math.round(progress)}<span class="text-3xl text-sky-600">%</span></div>
          <p class="text-zinc-500 max-w-xs mx-auto text-sm">Based on ${concepts.length} concepts across ${modules.length} modules.</p>
        </div>

        ${this.renderHeatmap(store)}

        <div class="grid grid-cols-2 gap-4">
          <div class="glass-card p-5 rounded-2xl">
            <div class="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-1">Concepts</div>
            <div class="text-2xl font-bold">${concepts.length}</div>
          </div>
          <div class="glass-card p-5 rounded-2xl">
            <div class="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-1">At Risk</div>
            <div class="text-2xl font-bold text-warning">${concepts.filter(c => store.getRecallStatus(c.lastRecalledAt) === 'at-risk').length}</div>
          </div>
        </div>

        <section class="space-y-4">
          <h3 class="text-sm font-bold uppercase tracking-widest text-zinc-500">Module Health</h3>
          <div class="space-y-4">
            ${modules.map(m => {
      const moduleConcepts = concepts.filter(c => c.moduleId === m.id);
      const healthyCount = moduleConcepts.filter(c => store.getRecallStatus(c.lastRecalledAt) === 'healthy').length;
      const p = moduleConcepts.length > 0 ? (healthyCount / moduleConcepts.length) * 100 : 0;
      return `
                <div class="space-y-2">
                  <div class="flex justify-between text-xs font-semibold px-1">
                    <span>${m.name}</span>
                    <span class="text-zinc-400">${Math.round(p)}%</span>
                  </div>
                  <div class="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                    <div class="h-full bg-sky-500/40 rounded-full" style="width: ${p}%"></div>
                  </div>
                </div>
              `;
    }).join('')}
          </div>
        </section>
      </div>
    `;
  },

  showModal(type, data = {}) {
    this._modalData = { type, ...data };
    const container = document.getElementById('modal-container');
    const content = document.getElementById('modal-content');

    content.innerHTML = this.getModalHTML(type, data);
    container.classList.remove('hidden');
    setTimeout(() => {
      content.classList.remove('scale-95', 'opacity-0');
      lucide.createIcons();
    }, 10);
  },

  hideModal() {
    const container = document.getElementById('modal-container');
    const content = document.getElementById('modal-content');
    content.classList.add('scale-95', 'opacity-0');
    setTimeout(() => {
      container.classList.add('hidden');
    }, 200);
  },

  getModalHTML(type, data) {
    if (type === 'log-learning') {
      const modules = app.store.getModules();
      const selectedModuleId = data.moduleId || (modules.length > 0 ? modules[0].id : '');
      const selectedModule = modules.find(m => m.id === selectedModuleId);
      const services = selectedModule ? selectedModule.services : [];

      return `
        <div class="space-y-5">
          <div class="flex justify-between items-center">
            <h3 class="text-xl font-bold">Log New Learning</h3>
            <button onclick="ui.hideModal()" class="text-slate-500 hover:text-white transition-colors"><i data-lucide="x"></i></button>
          </div>
          <form onsubmit="app.handleLogLearning(event)" class="space-y-4">
            <div class="space-y-1.5">
              <label class="text-xs font-bold uppercase tracking-widest text-slate-500">Module</label>
              <select name="moduleId" onchange="ui.updateServiceSelect(this.value)" class="w-full px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all">
                ${modules.map(m => `<option value="${m.id}" ${m.id === selectedModuleId ? 'selected' : ''}>${m.name}</option>`).join('')}
              </select>
            </div>
            <div class="space-y-1.5">
              <label class="text-xs font-bold uppercase tracking-widest text-slate-500">Service</label>
              <select id="service-select" name="service" class="w-full px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all">
                ${services.map(s => `<option value="${s}">${s}</option>`).join('')}
              </select>
            </div>
            <div class="space-y-1.5">
              <label class="text-xs font-bold uppercase tracking-widest text-slate-500">Concept / Topic</label>
              <input type="text" name="title" required placeholder="e.g. Multi-AZ Deployment" class="w-full px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all">
            </div>
            <div class="space-y-1.5">
              <label class="text-xs font-bold uppercase tracking-widest text-slate-500">Description / Key Insight</label>
              <textarea name="description" rows="2" placeholder="What's the main thing to remember?" class="w-full px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all resize-none"></textarea>
            </div>
            <div class="space-y-1.5">
              <label class="text-xs font-bold uppercase tracking-widest text-slate-500">Confidence (1-5)</label>
              <input type="range" name="confidence" min="1" max="5" value="3" class="w-full accent-sky-500">
              <div class="flex justify-between text-[10px] text-slate-500 px-1">
                <span>NEWBIE</span>
                <span>EXPERT</span>
              </div>
            </div>
            <button type="submit" class="w-full py-3 bg-sky-500 hover:bg-sky-400 text-white rounded-xl font-bold shadow-lg shadow-sky-500/20 transition-all active:scale-95">Save Concept</button>
          </form>
        </div>
      `;
    }

    if (type === 'add-module' || type === 'edit-module') {
      const isEdit = type === 'edit-module';
      const module = isEdit ? app.store.getModules().find(m => m.id === data.id) : { name: '', services: [] };

      return `
        <div class="space-y-5">
          <div class="flex justify-between items-center">
            <h3 class="text-xl font-bold">${isEdit ? 'Edit' : 'Add'} Module</h3>
            <button onclick="ui.hideModal()" class="text-slate-500 hover:text-white"><i data-lucide="x"></i></button>
          </div>
          <form onsubmit="app.handleModuleSave(event, ${isEdit ? `'${data.id}'` : 'null'})" class="space-y-4">
            <div class="space-y-1.5">
              <label class="text-xs font-bold uppercase tracking-widest text-slate-500">Module Name</label>
              <input type="text" name="name" value="${module.name}" required placeholder="e.g. Serverless" class="w-full px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none">
            </div>
            <div class="space-y-1.5">
              <label class="text-xs font-bold uppercase tracking-widest text-slate-500">Services (one per line)</label>
              <textarea name="services" rows="4" required placeholder="Lambda&#10;API Gateway" class="w-full px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none resize-none">${module.services.join('\n')}</textarea>
            </div>
            <button type="submit" class="w-full py-3 bg-sky-500 hover:bg-sky-400 text-white rounded-xl font-bold transition-all">${isEdit ? 'Update' : 'Create'} Module</button>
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
    }
  }
};
