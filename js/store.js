export const INITIAL_MODULES = [
    { id: 'm1', name: 'Networking', services: ['Route 53', 'VPC', 'CloudFront'] },
    { id: 'm2', name: 'Compute', services: ['EC2', 'Lambda'] },
    { id: 'm3', name: 'Autoscaling', services: ['ECS', 'EKS'] },
    { id: 'm4', name: 'Async', services: ['SQS', 'SNS'] },
    { id: 'm5', name: 'Auth', services: ['IAM'] },
    { id: 'm6', name: 'DBs', services: ['RDS', 'DynamoDB'] },
    { id: 'm7', name: 'Storage', services: ['S3', 'EBS'] },
    { id: 'm8', name: 'Admin', services: ['Secrets Manager', 'Parameter Store', 'SSM'] },
    { id: 'm9', name: 'Terraform', services: ['Terraform CLI', 'State Management', 'Modules'] }
];

export class Store {
    constructor() {
        this.data = this.load();
        if (!this.data.modules || this.data.modules.length === 0) {
            this.data.modules = INITIAL_MODULES;
            this.data.concepts = [];
            this.data.activity = this.getSeedActivity();
            this.data.streak = 0;
            this.data.lastActivityDate = null;
            this.data.spacedRepetitionEnabled = true;
            this.save();
        }
    }

    getSeedActivity() {
        const activity = {};
        const today = new Date();
        for (let i = 10; i < 90; i++) { // Start from 10 days ago to ensure 0 streak
            if (Math.random() > 0.7) {
                const d = new Date();
                d.setDate(today.getDate() - i);
                const dateStr = d.toISOString().split('T')[0];
                activity[dateStr] = Math.floor(Math.random() * 3) + 1;
            }
        }
        return activity;
    }

    load() {
        const saved = localStorage.getItem('aws_tracker_data');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                if (!data.activity) data.activity = {};
                // Migration for existing data if necessary
                if (data.spacedRepetitionEnabled === undefined) data.spacedRepetitionEnabled = true;
                if (data.concepts) {
                    data.concepts.forEach(c => {
                        if (c.confidence !== undefined && c.understanding === undefined) {
                            c.understanding = (c.confidence / 5) * 100;
                            delete c.confidence;
                        }
                        if (c.recallCount === undefined) c.recallCount = 0;
                    });
                }
                return data;
            } catch (e) {
                console.error('Failed to parse localStorage data', e);
            }
        }
        return {
            modules: [],
            concepts: [],
            activity: {},
            streak: 0,
            lastActivityDate: null
        };
    }

    save() {
        localStorage.setItem('aws_tracker_data', JSON.stringify(this.data));
    }

    getModules() {
        return this.data.modules;
    }

    addModule(name, services = []) {
        const id = 'm' + Date.now();
        this.data.modules.push({ id, name, services });
        this.save();
        return id;
    }

    updateModule(id, name, services) {
        const index = this.data.modules.findIndex(m => m.id === id);
        if (index !== -1) {
            this.data.modules[index] = { id, name, services };
            this.save();
        }
    }

    deleteModule(id) {
        this.data.modules = this.data.modules.filter(m => m.id !== id);
        this.data.concepts = this.data.concepts.filter(c => c.moduleId !== id);
        this.save();
    }

    getConcepts() {
        return this.data.concepts;
    }

    addConcept(moduleId, service, title, description, understanding) {
        // Upsert logic: check if topic already exists in this service
        const existing = this.data.concepts.find(c =>
            c.moduleId === moduleId &&
            c.service === service &&
            c.title.toLowerCase() === title.toLowerCase()
        );

        if (existing) {
            existing.description = description;
            existing.understanding = parseInt(understanding);
            existing.lastRecalledAt = Date.now();
            this.updateStreak();
            this.logActivity();
            this.save();
            return existing;
        }

        const id = 'c' + Date.now();
        const now = Date.now();
        const concept = {
            id,
            moduleId,
            service,
            title,
            description,
            understanding: parseInt(understanding),
            recallCount: 0,
            createdAt: now,
            lastRecalledAt: now
        };
        this.data.concepts.push(concept);
        this.updateStreak();
        this.logActivity();
        this.save();
        return concept;
    }

    updateConcept(id, updates) {
        const concept = this.data.concepts.find(c => c.id === id);
        if (concept) {
            Object.assign(concept, updates);
            if (updates.understanding !== undefined) {
                concept.understanding = parseInt(updates.understanding);
            }
            this.save();
            return true;
        }
        return false;
    }

    updateConceptRecall(id, forgot = false) {
        const concept = this.data.concepts.find(c => c.id === id);
        if (concept) {
            if (forgot) {
                concept.lastRecalledAt = 0;
                concept.recallCount = 0; // Reset stability on forget
            } else {
                concept.lastRecalledAt = Date.now();
                concept.recallCount = (concept.recallCount || 0) + 1;
            }
            this.updateStreak();
            this.logActivity();
            this.save();
        }
    }

    logActivity() {
        if (!this.data.activity) this.data.activity = {};
        const today = new Date().toISOString().split('T')[0];
        this.data.activity[today] = (this.data.activity[today] || 0) + 1;
    }

    updateStreak() {
        const now = new Date();
        const today = now.toDateString();

        if (this.data.lastActivityDate === today) return;

        if (this.data.lastActivityDate) {
            const last = new Date(this.data.lastActivityDate);
            const diff = (now - last) / (1000 * 60 * 60 * 24);

            if (diff <= 2) { // 1 day gap allowed for streak maintenance
                this.data.streak += 1;
            } else {
                this.data.streak = 1;
            }
        } else {
            this.data.streak = 1;
        }

        this.data.lastActivityDate = today;
    }

    getRecallStatus(concept) {
        // When spaced repetition is disabled, everything is always "healthy"
        if (!this.data.spacedRepetitionEnabled) return 'healthy';

        if (!concept.lastRecalledAt) return 'forgotten';

        const daysSince = (Date.now() - concept.lastRecalledAt) / (1000 * 60 * 60 * 24);

        // Spaced Repetition Interval: Base 2 days, doubles with each recall
        // Maxes out at some reasonable level, e.g., 60 days
        const recallCount = concept.recallCount || 0;
        const healthyInterval = Math.min(2 * Math.pow(2, recallCount), 60);
        const atRiskInterval = healthyInterval * 2.5; // Wider window for "At Risk"

        if (daysSince <= healthyInterval) return 'healthy';
        if (daysSince <= atRiskInterval) return 'at-risk';
        return 'forgotten';
    }

    exportData() {
        return JSON.stringify(this.data, null, 2);
    }

    importData(jsonString) {
        try {
            const imported = JSON.parse(jsonString);
            if (imported.modules && imported.concepts) {
                this.data = imported;
                this.save();
                return true;
            }
        } catch (e) {
            console.error('Import failed', e);
        }
        return false;
    }

    clearAll() {
        this.data = {
            modules: INITIAL_MODULES,
            concepts: [],
            activity: {},
            streak: 0,
            lastActivityDate: null,
            spacedRepetitionEnabled: true
        };
        this.save();
    }

    toggleSpacedRepetition() {
        this.data.spacedRepetitionEnabled = !this.data.spacedRepetitionEnabled;
        this.save();
        return this.data.spacedRepetitionEnabled;
    }
}
