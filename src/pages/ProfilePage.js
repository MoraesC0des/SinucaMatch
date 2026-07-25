import { BaseComponent } from "../components/BaseComponent.js";
import { ComponentFactory } from "../factories/ComponentFactory.js";
import { ServiceFactory } from "../factories/ServiceFactory.js";
import { Router } from "../router.js";
import { Toast } from "../components/Toast.js";

export class ProfilePage extends BaseComponent {
    constructor(props) {
        super(props);
        this.authService = ServiceFactory.getService("auth");
        this.tableService = ServiceFactory.getService("table");
        this.reservationService = ServiceFactory.getService("reservation");
        
        this.state = {
            user: null,
            role: null,
            stats: {
                total: 0,
                active: 0
            },
            loading: true
        };

        this.navbar = ComponentFactory.create("navbar");
    }

    async mount(container) {
        this.element = container;
        const user = this.authService.getCurrentUser();
        const role = this.authService.getUserRole();

        this.setState({ user, role, loading: true });
        await this.loadStats(user.uid, role);
    }

    async loadStats(userId, role) {
        try {
            let total = 0;
            let active = 0;

            if (role === 'BAR') {
                const tables = await this.tableService.getTablesByBar(userId);
                total = tables.length;
                active = tables.filter(t => t.status === 'OPEN' || t.status === 'FULL').length;
            } else {
                const reservations = await this.reservationService.getReservationsByUser(userId);
                total = reservations.length;
                
                active = 0; 
                for (const res of reservations) {
                    const table = await this.tableService.getTableDetails(res.tableId);
                    if (table && (table.status === 'OPEN' || table.status === 'FULL')) {
                        active++;
                    }
                }
            }

            this.setState({ 
                stats: { total, active }, 
                loading: false 
            });
        } catch (error) {
            console.error("Error loading profile stats:", error);
            this.setState({ loading: false });
        }
    }

    render() {
        const { user, role, stats, loading } = this.state;

        if (loading) {
            return `
                ${this.registerChild("profile-loading-navbar", this.navbar)}
                <div class="loading-container-large">
                    <i class="fas fa-circle-notch fa-spin spinner-icon"></i>
                    <p class="loading-text">Carregando seu perfil...</p>
                </div>
            `;
        }

        return `
            ${this.registerChild("profile-navbar", this.navbar)}
            <main class="container profile-main">
                <div class="profile-header">
                    <div class="profile-avatar">
                        <i class="fas ${role === 'BAR' ? 'fa-store' : 'fa-user'} fa-3x"></i>
                    </div>
                    <h1 class="profile-name">${user.name}</h1>
                    <p class="profile-email">${user.email}</p>
                    <span class="badge profile-badge">
                        ${role === 'BAR' ? 'Proprietário de Bar' : 'Jogador de Sinuca'}
                    </span>
                </div>

                <div class="profile-grid">
                    <div class="card profile-card">
                        <h3 class="profile-card-title">Informações</h3>
                        <div class="profile-info-list">
                            <div class="profile-info-item">
                                <span class="profile-info-label">Cidade</span>
                                <strong class="profile-info-value">${user.city}</strong>
                            </div>
                            ${role === 'USER' ? `
                                <div class="profile-info-item">
                                    <span class="profile-info-label">Nível de Jogo</span>
                                    <strong class="profile-info-value-highlight">${user.level || 'Iniciante'}</strong>
                                </div>
                            ` : `
                                <div class="profile-info-item">
                                    <span class="profile-info-label">WhatsApp</span>
                                    <strong class="profile-info-value">${user.phone || 'Não informado'}</strong>
                                </div>
                            `}
                        </div>
                    </div>

                    <div class="card profile-card">
                        <h3 class="profile-card-title">Estatísticas</h3>
                        <div class="stats-grid">
                            <div class="stat-card">
                                <span class="stat-number">${stats.total}</span>
                                <span class="stat-label">
                                    ${role === 'BAR' ? 'Mesas Criadas' : 'Partidas'}
                                </span>
                            </div>
                            <div class="stat-card-active">
                                <span class="stat-number-active">${stats.active}</span>
                                <span class="stat-label">
                                    Em Aberto
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="logout-container">
                    <button id="logout-btn" class="btn btn-outline btn-danger-outline logout-action-btn">
                        <i class="fas fa-sign-out-alt"></i> Encerrar Sessão
                    </button>
                </div>
            </main>
        `;
    }

    afterRender() {
        const logoutBtn = this.element.querySelector("#logout-btn");
        if (logoutBtn) {
            logoutBtn.addEventListener("click", async () => {
                await this.authService.logout();
                Toast.success("Sessão encerrada.");
                Router.navigate("/login");
            });
        }
    }
}
