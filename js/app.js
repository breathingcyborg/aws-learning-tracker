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
        if (window.marked) {
            marked.setOptions({
                breaks: true,
                gfm: true,
                headerIds: false,
                mangle: false
            });
        }
        this.render();
        this.updateStreakCounter();
    }

    setView(view, params = null) {
        this.currentView = view;
        this.currentParams = params;
        this.render();
        window.scrollTo(0, 0);
    }

    updateNavHighlights() {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            if (btn.dataset.view === this.currentView) {
                btn.classList.add('active-tab');
            } else {
                btn.classList.remove('active-tab');
            }
        });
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
        document.querySelectorAll('pre code').forEach((block) => {
            hljs.highlightElement(block);
        });
        this.updateNavHighlights();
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
        event.stopPropagation();
        const formData = new FormData(event.target);
        const moduleId = formData.get('moduleId');
        const service = formData.get('service');
        const title = formData.get('title');
        const description = formData.get('description');
        const understanding = formData.get('understanding');

        this.store.addConcept(moduleId, service, title, description, understanding);
        UI.hideModal();
        this.render();
    }

    handleUpdateConcept(event, id) {
        event.preventDefault();
        event.stopPropagation();
        const formData = new FormData(event.target);
        const updates = {
            title: formData.get('title'),
            description: formData.get('description'),
            understanding: formData.get('understanding')
        };

        this.store.updateConcept(id, updates);
        UI.hideModal();
        this.render();
    }

    deleteConcept(id) {
        if (event) event.stopPropagation();
        if (confirm('Delete this topic?')) {
            this.store.data.concepts = this.store.data.concepts.filter(c => c.id !== id);
            this.store.save();
            UI.hideModal();
            this.render();
        }
    }

    handleModuleSave(event, id) {
        event.preventDefault();
        event.stopPropagation();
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
        if (event) event.stopPropagation();
        this.store.updateConceptRecall(conceptId, forgot);
        this.render();
    }

    toggleSpacedRepetition() {
        this.store.toggleSpacedRepetition();
        this.render(); // re-render so toggle state + recall queue update instantly
    }

    deleteModule(id) {
        if (event) event.stopPropagation();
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
