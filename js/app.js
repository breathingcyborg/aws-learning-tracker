import { Store } from './store.js';
import { UI } from './ui.js';

class App {
    constructor() {
        this.store = new Store();
        this.currentView = 'today';
        this.currentParams = null;

        // Initialize global access for onclick handlers
        window.app = this;
        window.ui = UI;

        this.init();
    }

    init() {
        this.render();
        this.updateStreakCounter();
    }

    setView(view, params = null) {
        this.currentView = view;
        this.currentParams = params;
        this.render();

        // Update active state in nav
        document.querySelectorAll('.tab-btn').forEach(btn => {
            if (btn.dataset.view === view) {
                btn.classList.replace('opacity-60', 'opacity-100');
                btn.classList.add('text-sky-400');
            } else {
                btn.classList.replace('opacity-100', 'opacity-60');
                btn.classList.remove('text-sky-400');
            }
        });

        window.scrollTo(0, 0);
    }

    render() {
        const content = document.getElementById('app-content');
        let html = '';

        switch (this.currentView) {
            case 'today':
                html = UI.renderToday(this.store);
                break;
            case 'modules':
                html = UI.renderModules(this.store);
                break;
            case 'module-detail':
                html = UI.renderModuleDetail(this.store, this.currentParams);
                break;
            case 'progress':
                html = UI.renderProgress(this.store);
                break;
            case 'settings':
                html = UI.renderSettings(this.store);
                break;
        }

        content.innerHTML = html;
        lucide.createIcons();
        this.updateStreakCounter();
    }

    updateStreakCounter() {
        const streakEl = document.getElementById('streak-counter');
        if (streakEl) {
            streakEl.querySelector('span').textContent = `${this.store.data.streak}-day streak`;
        }
    }

    handleLogLearning(event) {
        event.preventDefault();
        const formData = new FormData(event.target);
        const moduleId = formData.get('moduleId');
        const service = formData.get('service');
        const title = formData.get('title');
        const description = formData.get('description');
        const confidence = formData.get('confidence');

        this.store.addConcept(moduleId, service, title, description, confidence);
        UI.hideModal();
        this.render();
    }

    handleModuleSave(event, id) {
        event.preventDefault();
        const formData = new FormData(event.target);
        const name = formData.get('name');
        const services = formData.get('services').split('\n').map(s => s.trim()).filter(s => s);

        if (id) {
            this.store.updateModule(id, name, services);
        } else {
            this.store.addModule(name, services);
        }

        UI.hideModal();
        this.render();
    }

    updateRecall(conceptId, forgot) {
        this.store.updateConceptRecall(conceptId, forgot);
        this.render();
    }

    deleteModule(id) {
        if (confirm('Are you sure? This will delete all concepts in this module.')) {
            this.store.deleteModule(id);
            this.render();
        }
    }

    resetData() {
        if (confirm('DANGER: This will wipe all concepts and reset your streak. Are you absolutely sure?')) {
            this.store.clearAll();
            this.setView('today');
        }
    }

    exportData() {
        const data = this.store.exportData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `aws-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    importData(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const success = this.store.importData(e.target.result);
            if (success) {
                alert('Data imported successfully!');
                this.render();
            } else {
                alert('Invalid backup file.');
            }
        };
        reader.readAsText(file);
    }
}

// Start the app
document.addEventListener('DOMContentLoaded', () => {
    new App();
});
