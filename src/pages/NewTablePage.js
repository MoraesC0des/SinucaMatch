import { BaseComponent } from "../components/BaseComponent.js";
import { ComponentFactory } from "../factories/ComponentFactory.js";
import { ServiceFactory } from "../factories/ServiceFactory.js";
import { Router } from "../router.js";
import { LocationService } from "../utils/location.js";
import { Toast } from "../components/Toast.js";

export class NewTablePage extends BaseComponent {
    constructor(props) {
        super(props);
        this.authService = ServiceFactory.getService("auth");
        this.tableService = ServiceFactory.getService("table");
        this.state = { loading: false, error: null, streetResults: [] };
        
        this.navbar = ComponentFactory.create("navbar");
    }

    render() {
        const user = this.authService.getCurrentUser();
        const hasResultsClass = this.state.streetResults.length ? 'autocomplete-show' : '';

        return `
            ${this.registerChild("new-table-navbar", this.navbar)}
            <main class="container">
                <div class="form-card">
                    <h2>Criar Nova Mesa</h2>
                    <form id="new-table-form">
                        <div class="form-group">
                            <label>Nome da Mesa</label>
                            <input type="text" id="name" required placeholder="Ex: Torneio de Sexta">
                        </div>
                        <div class="form-group">
                            <label>Descrição</label>
                            <textarea id="description" required placeholder="Detalhes sobre o jogo..."></textarea>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group form-group-flex-3-relative">
                                <label>Endereço da Mesa (Rua/Avenida)</label>
                                <input type="text" id="address" required placeholder="Digite o nome da rua..." autocomplete="off">
                                <div id="street-results" class="autocomplete-results ${hasResultsClass}">
                                    ${this.state.streetResults.map(res => `
                                        <div class="street-item" data-name="${res.display_name}">
                                            ${res.display_name}
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                            <div class="form-group form-group-flex-1">
                                <label>Número</label>
                                <input type="text" id="addressNumber" required placeholder="123">
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label>Data</label>
                                <input type="date" id="date" required>
                            </div>
                            <div class="form-group">
                                <label>Horário</label>
                                <input type="time" id="time" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>Máximo de Participantes</label>
                                <input type="number" id="maxParticipants" min="2" value="4" required>
                            </div>
                            <div class="form-group">
                                <label>Nível Sugerido</label>
                                <select id="level">
                                    <option value="Todos">Todos</option>
                                    <option value="Iniciante">Iniciante</option>
                                    <option value="Intermediário">Intermediário</option>
                                    <option value="Avançado">Avançado</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Valor (opcional)</label>
                            <input type="number" id="price" placeholder="Deixe vazio se for gratuita">
                        </div>
                        
                        ${this.state.error ? `<p class="error-msg">${this.state.error}</p>` : ''}
                        
                        <div class="form-actions">
                            <button type="button" class="btn btn-outline" onclick="history.back()">Cancelar</button>
                            <button type="submit" class="btn btn-primary" ${this.state.loading ? 'disabled' : ''}>
                                ${this.state.loading ? 'Criando...' : 'Criar Mesa'}
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        `;
    }

    afterRender() {
        const form = this.element.querySelector("#new-table-form");
        const addressInput = this.element.querySelector("#address");
        const streetResults = this.element.querySelector("#street-results");
        const user = this.authService.getCurrentUser();

        if (addressInput) {
            let timeout;
            addressInput.addEventListener("input", (e) => {
                clearTimeout(timeout);
                const query = e.target.value;
                if (query.length < 3) {
                    this.setState({ streetResults: [] });
                    return;
                }

                timeout = setTimeout(async () => {
                    try {
                        const results = await LocationService.searchStreets(user.city, query);
                        this.setState({ streetResults: results });
                    } catch (error) {
                        console.error("Search error:", error);
                    }
                }, 500);
            });
        }

        if (streetResults) {
            streetResults.addEventListener("click", (e) => {
                const item = e.target.closest(".street-item");
                if (item) {
                    addressInput.value = item.dataset.name;
                    this.setState({ streetResults: [] });
                }
            });
        }

        if (form) {
            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                
                const tableData = {
                    name: form.querySelector("#name").value,
                    description: form.querySelector("#description").value,
                    address: form.querySelector("#address").value,
                    addressNumber: form.querySelector("#addressNumber").value,
                    date: form.querySelector("#date").value,
                    time: form.querySelector("#time").value,
                    maxParticipants: parseInt(form.querySelector("#maxParticipants").value),
                    level: form.querySelector("#level").value,
                    price: form.querySelector("#price").value || 0,
                    city: user.city,
                    state: user.state
                };

                this.setState({ loading: true, error: null });
                try {
                    await this.tableService.createTable(user.uid, tableData);
                    Toast.success("Mesa criada com sucesso!");
                    Router.navigate("/");
                } catch (error) {
                    this.setState({ loading: false, error: error.message });
                    Toast.error("Erro ao criar mesa.");
                }
            });
        }
    }
}
