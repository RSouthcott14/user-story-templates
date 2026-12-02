// Architecture Decision Records Application

class ADRApplication {
    constructor() {
        this.decisions = [];
        this.currentEditingId = null;
        this.storageKey = 'adr_decisions';
        this.init();
    }

    init() {
        this.loadDecisions();
        this.setupEventListeners();
        this.render();
    }

    setupEventListeners() {
        // Modal controls
        document.getElementById('addDecisionBtn').addEventListener('click', () => this.openModal());
        document.getElementById('closeModalBtn').addEventListener('click', () => this.closeModal());
        document.getElementById('cancelBtn').addEventListener('click', () => this.closeModal());
        document.getElementById('decisionForm').addEventListener('submit', (e) => this.saveDecision(e));

        // Close modal on backdrop click
        document.getElementById('decisionModal').addEventListener('click', (e) => {
            if (e.target.id === 'decisionModal') {
                this.closeModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }

    loadDecisions() {
        const stored = localStorage.getItem(this.storageKey);
        this.decisions = stored ? JSON.parse(stored) : this.getSampleDecisions();
    }

    saveDecisionsToStorage() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.decisions));
    }

    getSampleDecisions() {
        return [
            {
                id: '1',
                title: 'Use NHS UK Frontend Library',
                status: 'Accepted',
                date: '2024-10-15',
                context: 'We needed a consistent, accessible UI component library for the Choose Pharmacy platform that adheres to NHS standards and DHCW brand guidelines.',
                optionsConsidered: [
                    'NHS UK Frontend (Government Digital Service)',
                    'Material Design Components',
                    'Build custom component library'
                ],
                decision: 'Adopted NHS UK Frontend Library as the primary UI component library to ensure NHS standards compliance and accessibility (WCAG 2.1 AA).',
                positiveImpacts: [
                    'Ensures compliance with NHS accessibility standards',
                    'Reduces development time for new components',
                    'Provides extensive documentation and community support',
                    'Components already tested for accessibility'
                ],
                negativeImpacts: [
                    'Limited customization for specific DHCW branding',
                    'Dependency on external library maintenance'
                ],
                followUp: 'Create DHCW wrapper components for NHS UK Frontend library components to ensure brand consistency'
            },
            {
                id: '2',
                title: 'Patient-Scoped API Architecture',
                status: 'Accepted',
                date: '2024-09-20',
                context: 'API endpoints needed to support patient-specific data access patterns while maintaining proper authorization and privacy controls.',
                optionsConsidered: [
                    'Patient ID in URL path (/patients/{patientId}/resource)',
                    'Patient ID in query parameters (/resource?patientId=X)',
                    'JWT claims-based patient context'
                ],
                decision: 'Implemented patient-scoped routes with patient ID in URL path for explicit, transparent access control and clear resource hierarchy.',
                positiveImpacts: [
                    'Clear resource hierarchy reduces confusion',
                    'Explicit access control visible in URL structure',
                    'RESTful design principles maintained',
                    'Easy to audit and log access patterns'
                ],
                negativeImpacts: [
                    'More verbose URLs',
                    'Requires careful permission checking at endpoint level'
                ],
                followUp: 'Implement comprehensive audit logging for patient data access'
            },
            {
                id: '3',
                title: 'Microservices vs Monolithic Architecture',
                status: 'Proposed',
                date: '2024-11-01',
                context: 'Team discussing optimal architectural approach for scaling the Choose Pharmacy platform as more pharmacy services are added.',
                optionsConsidered: [
                    'Monolithic ASP.NET Core application',
                    'Microservices with separate deployment units',
                    'Modular monolith with feature flags'
                ],
                decision: 'Under review - considering modular monolith approach for initial phase with capability to migrate to microservices.',
                positiveImpacts: [
                    'Simpler initial deployment and operations',
                    'Easier debugging and transaction management',
                    'Lower infrastructure overhead'
                ],
                negativeImpacts: [
                    'Potential scaling limitations as system grows',
                    'Tighter coupling between services'
                ],
                followUp: 'Complete architecture assessment; evaluate scaling requirements for 2025'
            }
        ];
    }

    openModal(id = null) {
        const modal = document.getElementById('decisionModal');
        const form = document.getElementById('decisionForm');
        const modalTitle = document.getElementById('modalTitle');

        if (id) {
            this.currentEditingId = id;
            const decision = this.decisions.find(d => d.id === id);
            modalTitle.textContent = 'Edit Decision';
            this.populateForm(decision);
        } else {
            this.currentEditingId = null;
            modalTitle.textContent = 'New Decision';
            form.reset();
            document.getElementById('date').valueAsDate = new Date();
        }

        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
    }

    closeModal() {
        const modal = document.getElementById('decisionModal');
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        this.currentEditingId = null;
        document.getElementById('decisionForm').reset();
    }

    populateForm(decision) {
        document.getElementById('title').value = decision.title;
        document.getElementById('status').value = decision.status;
        document.getElementById('date').value = decision.date;
        document.getElementById('context').value = decision.context;
        document.getElementById('optionsConsidered').value = decision.optionsConsidered.join('\n');
        document.getElementById('decision').value = decision.decision;
        document.getElementById('positiveImpacts').value = decision.positiveImpacts.join('\n');
        document.getElementById('negativeImpacts').value = decision.negativeImpacts.join('\n');
        document.getElementById('followUp').value = decision.followUp;
    }

    saveDecision(e) {
        e.preventDefault();

        const formData = {
            title: document.getElementById('title').value,
            status: document.getElementById('status').value,
            date: document.getElementById('date').value,
            context: document.getElementById('context').value,
            optionsConsidered: document.getElementById('optionsConsidered').value
                .split('\n')
                .map(opt => opt.trim())
                .filter(opt => opt),
            decision: document.getElementById('decision').value,
            positiveImpacts: document.getElementById('positiveImpacts').value
                .split('\n')
                .map(impact => impact.trim())
                .filter(impact => impact),
            negativeImpacts: document.getElementById('negativeImpacts').value
                .split('\n')
                .map(impact => impact.trim())
                .filter(impact => impact),
            followUp: document.getElementById('followUp').value
                .split('\n')
                .map(action => action.trim())
                .filter(action => action)
        };

        if (this.currentEditingId) {
            const index = this.decisions.findIndex(d => d.id === this.currentEditingId);
            if (index !== -1) {
                this.decisions[index] = { ...this.decisions[index], ...formData };
            }
        } else {
            const newDecision = {
                id: Date.now().toString(),
                ...formData
            };
            this.decisions.unshift(newDecision);
        }

        this.saveDecisionsToStorage();
        this.closeModal();
        this.render();
    }

    deleteDecision(id) {
        if (confirm('Are you sure you want to delete this decision record?')) {
            this.decisions = this.decisions.filter(d => d.id !== id);
            this.saveDecisionsToStorage();
            this.render();
        }
    }

    toggleExpanded(id) {
        const card = document.getElementById(`card-${id}`);
        const body = card.querySelector('.adr-card__body');
        body.classList.toggle('expanded');
    }

    formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString + 'T00:00:00').toLocaleDateString('en-US', options);
    }

    renderCard(decision) {
        const statusClass = `adr-status-${decision.status.toLowerCase()}`;
        
        return `
            <div class="adr-card" id="card-${decision.id}">
                <div class="adr-card__header">
                    <h3 class="adr-card__title">${this.escapeHtml(decision.title)}</h3>
                    <div class="adr-card__meta">
                        <span class="adr-status-badge ${statusClass}">${decision.status}</span>
                        <span class="adr-card__date">${this.formatDate(decision.date)}</span>
                    </div>
                </div>

                <div class="adr-card__content">
                    <div class="adr-card__body expanded">
                        <div class="adr-section">
                            <h4 class="adr-section__title">Context</h4>
                            <p class="adr-section__content">${this.escapeHtml(decision.context)}</p>
                        </div>

                        <div class="adr-section">
                            <h4 class="adr-section__title">Options Considered</h4>
                            <ul class="adr-list">
                                ${decision.optionsConsidered.map(opt => 
                                    `<li class="adr-list__item">${this.escapeHtml(opt)}</li>`
                                ).join('')}
                            </ul>
                        </div>

                        <div class="adr-section">
                            <h4 class="adr-section__title">Decision</h4>
                            <p class="adr-section__content">${this.escapeHtml(decision.decision)}</p>
                        </div>

                        ${decision.positiveImpacts.length > 0 ? `
                            <div class="adr-section">
                                <h4 class="adr-section__title">Positive Impacts</h4>
                                <ul class="adr-list">
                                    ${decision.positiveImpacts.map(impact => 
                                        `<li class="adr-list__item">${this.escapeHtml(impact)}</li>`
                                    ).join('')}
                                </ul>
                            </div>
                        ` : ''}

                        ${decision.negativeImpacts.length > 0 ? `
                            <div class="adr-section">
                                <h4 class="adr-section__title">Negative Impacts</h4>
                                <ul class="adr-list">
                                    ${decision.negativeImpacts.map(impact => 
                                        `<li class="adr-list__item">${this.escapeHtml(impact)}</li>`
                                    ).join('')}
                                </ul>
                            </div>
                        ` : ''}

                        ${decision.followUp && decision.followUp.length > 0 ? `
                            <div class="adr-section">
                                <h4 class="adr-section__title">Follow-up Actions</h4>
                                <ul class="adr-list">
                                    ${decision.followUp.map(action => 
                                        `<li class="adr-list__item">${this.escapeHtml(action)}</li>`
                                    ).join('')}
                                </ul>
                            </div>
                        ` : ''}
                    </div>
                </div>

                <div class="adr-card__footer">
                    <button class="adr-icon-btn" onclick="app.deleteDecision('${decision.id}')" title="Delete decision">
                        🗑️
                    </button>
                    <button class="adr-btn adr-btn--secondary" onclick="app.openModal('${decision.id}')">
                        Edit
                    </button>
                </div>
            </div>
        `;
    }

    render() {
        const container = document.getElementById('decisionsList');

        if (this.decisions.length === 0) {
            container.innerHTML = `
                <div class="adr-empty-state" style="grid-column: 1 / -1;">
                    <div class="adr-empty-state__icon">📋</div>
                    <h3 class="adr-empty-state__title">No Decisions Yet</h3>
                    <p class="adr-empty-state__text">Start by creating your first architecture decision record</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.decisions.map(decision => this.renderCard(decision)).join('');
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
}

// Initialize the application
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new ADRApplication();
});
