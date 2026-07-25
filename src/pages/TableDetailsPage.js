import { BaseComponent } from "../components/BaseComponent.js";
import { ComponentFactory } from "../factories/ComponentFactory.js";
import { ServiceFactory } from "../factories/ServiceFactory.js";
import { Router } from "../router.js";
import { Toast } from "../components/Toast.js";

export class TableDetailsPage extends BaseComponent {
    constructor(props) {
        super(props);
        this.authService = ServiceFactory.getService("auth");
        this.tableService = ServiceFactory.getService("table");
        this.reservationService = ServiceFactory.getService("reservation");
        this.state = { 
            table: null, 
            reservations: [], 
            loading: true, 
            reserving: false 
        };

        this.navbar = ComponentFactory.create("navbar");
    }

    async mount(container) {
        this.element = container;
        const id = this.props.params.id;
        this.update();
        await this.loadData(id);
    }

    async loadData(id) {
        if (!id) return;
        
        this.setState({ loading: true });
        try {
            const table = await this.tableService.getTableDetails(id);
            const reservations = await this.reservationService.getReservationsByTable(id);
            this.setState({ table, reservations, loading: false });
        } catch (error) {
            console.error("Error loading table details:", error);
            this.setState({ loading: false, table: null });
        }
    }

    render() {
        const { table, reservations, loading } = this.state;

        if (loading) {
            return `
                ${this.registerChild("details-loading-navbar", this.navbar)}
                <div class="loading-container-large">
                    <i class="fas fa-circle-notch fa-spin spinner-icon"></i>
                    <p class="loading-text">Buscando detalhes da mesa...</p>
                </div>
            `;
        }

        if (!table) {
            return `
                ${this.registerChild("details-notfound-navbar", this.navbar)}
                <div class="container not-found-container">
                    <div class="not-found-icon-wrapper">
                        <i class="fas fa-circle-exclamation not-found-icon"></i>
                    </div>
                    <h2 class="not-found-title">Mesa não encontrada</h2>
                    <p class="not-found-desc">O link pode estar quebrado ou a mesa foi removida pelo bar.</p>
                    <button class="btn btn-primary" onclick="location.hash='#/dashboard'">Voltar para Mesas</button>
                </div>
            `;
        }

        const user = this.authService.getCurrentUser();
        const role = this.authService.getUserRole();
        const isParticipant = reservations.some(r => r.userId === user?.uid);
        const isFull = reservations.length >= (table.maxParticipants || 4);
        
        const badgeClass = table.status === 'OPEN' ? 'badge-open' : 'badge-closed';
        const badgeText = table.status === 'OPEN' ? 'Aberta' : 'Finalizada';

        return `
            ${this.registerChild("details-navbar", this.navbar)}
            <main class="container">
                <div class="table-details-grid">
                    <div class="details-main">
                        <div class="details-card">
                            <header class="details-header">
                                <div>
                                    <h1 class="details-title">${table.name}</h1>
                                    <span class="badge ${badgeClass} details-badge">${badgeText}</span>
                                </div>
                            </header>
                            <p class="details-desc">${table.description}</p>
                            
                            <div class="details-info-list">
                                <div class="info-item">
                                    <i class="far fa-calendar info-icon"></i> <span>${table.date}</span>
                                </div>
                                <div class="info-item">
                                    <i class="far fa-clock info-icon"></i> <span>${table.time}</span>
                                </div>
                                <div class="info-item">
                                    <i class="fas fa-map-marker-alt info-icon"></i> 
                                    <span>${table.address ? `${table.address}, ${table.addressNumber} - ` : ''}${table.city}</span>
                                </div>
                                <div class="info-item">
                                    <i class="fas fa-signal info-icon"></i> <span>Nível: ${table.level}</span>
                                </div>
                                <div class="info-item">
                                    <i class="fas fa-tag info-icon"></i> <span>${table.price ? `R$ ${table.price}` : 'Gratuita'}</span>
                                </div>
                            </div>

                            ${role === 'USER' ? `
                                <div class="details-actions">
                                    ${isParticipant ? `
                                        <button class="btn btn-outline btn-block btn-lg btn-danger-outline" id="cancel-btn">
                                            <i class="fas fa-xmark"></i> Cancelar Minha Reserva
                                        </button>
                                    ` : `
                                        <button class="btn btn-primary btn-block btn-lg" id="reserve-btn" ${isFull ? 'disabled' : ''}>
                                            <i class="fas fa-check"></i> ${isFull ? 'Mesa Lotada' : 'Reservar Lugar Agora'}
                                        </button>
                                    `}
                                </div>
                            ` : ''}
                        </div>
                    </div>

                    <div class="details-side">
                        <div class="side-card">
                            <h3 class="side-card-title">
                                <span>Participantes</span>
                                <span class="side-card-badge">${reservations.length}/${table.maxParticipants || 4}</span>
                            </h3>
                            <ul class="participants-list">
                                ${reservations.map(r => `
                                    <li class="participant-item">
                                        <div class="participant-avatar-info">
                                            <div class="participant-avatar">
                                                <i class="fas fa-user"></i>
                                            </div>
                                            <div class="participant-info">
                                                <strong class="participant-name">${r.userName || 'Jogador'}</strong>
                                                <span class="participant-level">${r.userLevel || 'Nível não inf.'}</span>
                                            </div>
                                        </div>
                                        ${(role === 'BAR' && table.barId === user?.uid) ? `
                                            <button class="remove-participant-btn btn-icon" data-id="${r.id}" title="Remover participante">
                                                <i class="fas fa-user-minus"></i>
                                            </button>
                                        ` : ''}
                                    </li>
                                `).join('')}
                                ${reservations.length === 0 ? `
                                    <li class="empty-participants">
                                        <i class="fas fa-users-slash empty-participants-icon"></i>
                                        Seja o primeiro a entrar!
                                    </li>
                                ` : ''}
                            </ul>
                        </div>
                    </div>
                </div>
            </main>
        `;
    }

    afterRender() {
        const reserveBtn = this.element.querySelector("#reserve-btn");
        const cancelBtn = this.element.querySelector("#cancel-btn");

        if (reserveBtn) {
            reserveBtn.addEventListener("click", async () => {
                const user = this.authService.getCurrentUser();
                this.setState({ reserving: true });
                try {
                    await this.reservationService.reserve(user.uid, this.state.table.id, user);
                    Toast.success("Vaga reservada com sucesso!");
                    await this.loadData(this.state.table.id);
                } catch (error) {
                    Toast.error(error.message);
                } finally {
                    this.setState({ reserving: false });
                }
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener("click", async () => {
                const user = this.authService.getCurrentUser();
                const reservation = this.state.reservations.find(r => r.userId === user.uid);
                if (reservation) {
                    try {
                        await this.reservationService.cancelReservation(reservation.id, this.state.table.id);
                        Toast.success("Reserva cancelada.");
                        await this.loadData(this.state.table.id);
                    } catch (error) {
                        Toast.error(error.message);
                    }
                }
            });
        }

        const removeBtns = this.element.querySelectorAll(".remove-participant-btn");
        removeBtns.forEach(btn => {
            btn.addEventListener("click", async () => {
                if (confirm("Deseja remover este participante?")) {
                    const reservationId = btn.dataset.id;
                    try {
                        await this.reservationService.removeReservation(reservationId, this.state.table.id);
                        Toast.success("Participante removido.");
                        await this.loadData(this.state.table.id);
                    } catch (error) {
                        Toast.error("Erro ao remover participante: " + error.message);
                    }
                }
            });
        });
    }
}
