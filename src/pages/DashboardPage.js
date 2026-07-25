import { BaseComponent } from "../components/BaseComponent.js";
import { ComponentFactory } from "../factories/ComponentFactory.js";
import { ServiceFactory } from "../factories/ServiceFactory.js";
import { Router } from "../router.js";

export class DashboardPage extends BaseComponent {
    constructor(props) {
        super(props);
        this.authService = ServiceFactory.getService("auth");
        this.tableService = ServiceFactory.getService("table");
        
        this.state = { 
            user: this.authService.getCurrentUser(),
            role: this.authService.getUserRole(),
            tables: [],
            loading: true,
            filters: {
                state: '',
                city: '',
                level: 'Todos',
                price: ''
            }
        };

        this.navbar = ComponentFactory.create("navbar");
        
        // Se for jogador comum, exibe o seletor de localização para filtro
        if (this.state.role === 'USER') {
            this.locationSelector = ComponentFactory.create("location-selector", {
                showAllOption: true,
                stateLabel: "Estado",
                cityLabel: "Cidade",
                selectedState: this.state.filters.state,
                selectedCity: this.state.filters.city,
                onSelect: ({ state, city }) => {
                    this.state.filters.state = state;
                    this.state.filters.city = city;
                    this.loadData();
                }
            });
        }
    }

    async mount(container) {
        await super.mount(container);
        await this.loadData();
    }

    async loadData() {
        this.setState({ loading: true });
        try {
            let tables = [];
            if (this.state.role === 'BAR') {
                tables = await this.tableService.getTablesByBar(this.state.user.uid);
            } else {
                tables = await this.tableService.getAvailableTables(this.state.filters);
            }
            this.setState({ tables, loading: false });
        } catch (error) {
            console.error("Error loading dashboard data:", error);
            this.setState({ loading: false });
        }
    }

    render() {
        const { user, role, tables, loading, filters } = this.state;
        if (!user) return '';

        return `
            ${this.registerChild("dashboard-navbar", this.navbar)}
            <main class="container">
                <header class="dashboard-header">
                    <div>
                        <span class="dashboard-tag">Painel de Controle</span>
                        <h1>Olá, ${user.name || 'Jogador'}</h1>
                        <p>${role === 'BAR' ? 'Gerencie as mesas do seu bar e acompanhe as reservas.' : 'Encontre as melhores partidas de sinuca agora.'}</p>
                    </div>
                    ${role === 'BAR' ? `
                        <button class="btn btn-primary" id="new-table-btn">
                            <i class="fas fa-plus"></i> Nova Mesa
                        </button>
                    ` : ''}
                </header>

                ${role === 'USER' ? `
                    <div class="filters-bar">
                        ${this.registerChild("filter-location", this.locationSelector)}
                        <div class="form-group filter-form-group">
                            <label class="filter-label">Nível</label>
                            <select id="filter-level" class="filter-select">
                                <option value="Todos">Todos os Níveis</option>
                                <option value="Iniciante" ${filters.level === 'Iniciante' ? 'selected' : ''}>Iniciante</option>
                                <option value="Intermediário" ${filters.level === 'Intermediário' ? 'selected' : ''}>Intermediário</option>
                                <option value="Avançado" ${filters.level === 'Avançado' ? 'selected' : ''}>Avançado</option>
                                <option value="Profissional" ${filters.level === 'Profissional' ? 'selected' : ''}>Profissional</option>
                            </select>
                        </div>
                        <div class="form-group filter-form-group">
                            <label class="filter-label">Preço Máximo</label>
                            <input type="number" id="filter-price" placeholder="R$ Máx" value="${filters.price}" class="filter-input">
                        </div>
                        <button class="btn btn-secondary clear-filters-btn" id="clear-filters">
                            <i class="fas fa-filter-circle-xmark"></i> Limpar
                        </button>
                    </div>
                ` : ''}

                <div class="dashboard-content">
                    ${loading ? `
                        <div class="loading-container">
                            <div class="loading-spinner-wrapper">
                                <i class="fas fa-circle-notch fa-spin spinner-icon"></i>
                            </div>
                            <h3 class="loading-title">Preparando o campo...</h3>
                            <p class="loading-desc">Estamos buscando as melhores mesas para você.</p>
                        </div>
                    ` : `
                        <div class="table-grid">
                            ${tables.length > 0 ? tables.map(table => {
                                const card = ComponentFactory.create("table-card", { table });
                                return card.render();
                            }).join('') : `
                                <div class="empty-state">
                                    <div class="empty-state-icon-wrapper">
                                        <i class="fas fa-table-cells-large empty-state-icon"></i>
                                    </div>
                                    <h3 class="empty-state-title">Nenhuma mesa por aqui</h3>
                                    <p class="empty-state-desc">
                                        ${role === 'BAR' 
                                            ? 'Seu bar ainda não tem mesas cadastradas. Comece agora e atraia mais jogadores!' 
                                            : 'Não encontramos mesas disponíveis na sua cidade no momento. Que tal convidar seu bar favorito para o SinucaMatch?'}
                                    </p>
                                    ${role === 'BAR' 
                                        ? `<button class="btn btn-primary btn-lg" onclick="location.hash='#/admin/new-table'">
                                            <i class="fas fa-plus"></i> Cadastrar Minha Primeira Mesa
                                           </button>` 
                                        : `<button class="btn btn-outline btn-lg" onclick="location.hash='#/'">
                                            <i class="fas fa-share-nodes"></i> Indicar um Bar
                                           </button>`}
                                </div>
                            `}
                        </div>
                    `}
                </div>
            </main>
        `;
    }

    afterRender() {
        const newTableBtn = this.element.querySelector("#new-table-btn");
        if (newTableBtn) {
            newTableBtn.addEventListener("click", () => Router.navigate("/admin/new-table"));
        }

        const levelFilter = this.element.querySelector("#filter-level");
        const priceFilter = this.element.querySelector("#filter-price");
        const clearBtn = this.element.querySelector("#clear-filters");

        if (levelFilter) {
            levelFilter.addEventListener("change", (e) => {
                this.state.filters.level = e.target.value;
                this.loadData();
            });
        }

        if (priceFilter) {
            priceFilter.addEventListener("input", (e) => {
                this.state.filters.price = e.target.value;
                this.loadData();
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener("click", () => {
                this.state.filters = { state: '', city: '', level: 'Todos', price: '' };
                if (this.locationSelector) {
                    this.locationSelector.reset();
                }
                this.loadData();
            });
        }
    }
}
