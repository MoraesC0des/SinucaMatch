import { initAuthUI } from "../utils/auth-guard.js";
import { ServiceFactory } from "../factories/ServiceFactory.js";
import { LocationService } from "../utils/location.js";
import { Toast } from "../components/Toast.js";

const tableService = ServiceFactory.getService("table");

let currentUser = null;
let currentRole = null;

const filters = {
    state: '',
    city: '',
    level: 'Todos',
    price: ''
};

async function init() {
    // Exige login para acessar
    const authData = await initAuthUI(true, false);
    if (!authData) return;

    currentUser = authData.user;
    currentRole = authData.role;

    // Configura mensagens de boas-vindas
    const welcomeMessage = document.getElementById("welcome-message");
    const welcomeSubtitle = document.getElementById("welcome-subtitle");

    if (welcomeMessage) welcomeMessage.textContent = `Olá, ${currentUser.name || 'Jogador'}`;
    if (welcomeSubtitle) {
        welcomeSubtitle.textContent = currentRole === 'BAR' 
            ? 'Gerencie as mesas do seu bar e acompanhe as reservas.' 
            : 'Encontre as melhores partidas de sinuca agora.';
    }

    // Se for jogador, inicializa o painel de filtros
    if (currentRole === 'USER') {
        const filtersContainer = document.getElementById("filters-container");
        if (filtersContainer) filtersContainer.style.display = "grid";
        
        await initFilters();
    }

    // Carrega a listagem de mesas
    await loadTables();
}

async function initFilters() {
    const stateSelect = document.getElementById("state-select");
    const citySelect = document.getElementById("city-select");
    const levelSelect = document.getElementById("filter-level");
    const priceInput = document.getElementById("filter-price");
    const clearBtn = document.getElementById("clear-filters");

    // Carregar os Estados
    try {
        const states = await LocationService.getStates();
        states.forEach(s => {
            const opt = document.createElement("option");
            opt.value = s.sigla;
            opt.textContent = s.nome;
            stateSelect.appendChild(opt);
        });
    } catch (e) {
        console.error(e);
    }

    // Eventos dos filtros
    stateSelect.addEventListener("change", async (e) => {
        const uf = e.target.value;
        filters.state = uf;
        filters.city = '';
        
        citySelect.innerHTML = '<option value="">Todas as Cidades</option>';
        citySelect.disabled = true;

        if (uf) {
            try {
                const cities = await LocationService.getCities(uf);
                cities.forEach(c => {
                    const opt = document.createElement("option");
                    opt.value = c.nome;
                    opt.textContent = c.nome;
                    citySelect.appendChild(opt);
                });
                citySelect.disabled = false;
            } catch (err) {
                console.error(err);
            }
        }
        await loadTables();
    });

    citySelect.addEventListener("change", async (e) => {
        filters.city = e.target.value;
        await loadTables();
    });

    levelSelect.addEventListener("change", async (e) => {
        filters.level = e.target.value;
        await loadTables();
    });

    priceInput.addEventListener("input", async (e) => {
        filters.price = e.target.value;
        await loadTables();
    });

    clearBtn.addEventListener("click", async () => {
        stateSelect.value = '';
        citySelect.innerHTML = '<option value="">Todas as Cidades</option>';
        citySelect.disabled = true;
        levelSelect.value = 'Todos';
        priceInput.value = '';
        
        filters.state = '';
        filters.city = '';
        filters.level = 'Todos';
        filters.price = '';

        await loadTables();
    });
}

async function loadTables() {
    const loading = document.getElementById("dashboard-loading");
    const grid = document.getElementById("table-grid");
    const emptyState = document.getElementById("empty-state");

    if (loading) loading.style.display = "block";
    if (grid) grid.style.display = "none";
    if (emptyState) emptyState.style.display = "none";

    try {
        let tables = [];
        if (currentRole === 'BAR') {
            tables = await tableService.getTablesByBar(currentUser.uid);
        } else {
            tables = await tableService.getAvailableTables(filters);
        }

        if (loading) loading.style.display = "none";

        if (tables.length > 0) {
            if (grid) {
                grid.innerHTML = tables.map(table => createTableCardHTML(table)).join('');
                grid.style.display = "grid";
            }
        } else {
            showEmptyState();
        }
    } catch (err) {
        console.error(err);
        if (loading) loading.style.display = "none";
        Toast.error("Erro ao carregar mesas.");
        showEmptyState();
    }
}

function showEmptyState() {
    const emptyState = document.getElementById("empty-state");
    const emptyStateText = document.getElementById("empty-state-text");
    const emptyStateActions = document.getElementById("empty-state-actions");

    if (emptyState) {
        if (currentRole === 'BAR') {
            emptyStateText.textContent = "Seu bar ainda não tem mesas cadastradas. Comece agora e atraia mais jogadores!";
            emptyStateActions.innerHTML = `
                <a href="/new-table.html" class="btn btn-primary btn-lg">
                    <i class="fas fa-plus"></i> Cadastrar Minha Primeira Mesa
                </a>
            `;
        } else {
            emptyStateText.textContent = "Não encontramos mesas disponíveis no momento. Que tal convidar seu bar favorito para o SinucaMatch?";
            emptyStateActions.innerHTML = `
                <a href="/index.html" class="btn btn-outline btn-lg">
                    <i class="fas fa-share-nodes"></i> Indicar um Bar
                </a>
            `;
        }
        emptyState.style.display = "block";
    }
}

function createTableCardHTML(table) {
    const statusClass = table.status === 'OPEN' ? 'badge-open' : 'badge-closed';
    const statusText = table.status === 'OPEN' ? 'Aberta' : 'Finalizada';
    const priceText = table.price ? `R$ ${table.price}` : 'Grátis';
    const addressText = table.address ? `${table.address}, ${table.addressNumber} - ` : '';
    
    return `
        <div class="table-card">
            <div class="table-card-body">
                <span class="table-badge ${statusClass}">${statusText}</span>
                <h3>${table.name}</h3>
                <p class="table-desc">${table.description || 'Sem descrição.'}</p>
                
                <div class="table-info-row">
                    <span><i class="far fa-calendar-check"></i> ${table.date || '--/--'}</span>
                    <span><i class="far fa-clock"></i> ${table.time || '--:--'}</span>
                </div>
                <div class="table-info-row">
                    <span><i class="fas fa-location-dot"></i> ${addressText}${table.city || 'Local não inf.'}${table.state ? `, ${table.state}` : ''}</span>
                </div>
                <div class="table-info-row">
                    <span><i class="fas fa-users"></i> ${table.currentParticipants || 0}/${table.maxParticipants || 4} jogadores</span>
                </div>
            </div>
            <div class="table-card-footer">
                <span class="price-tag">${priceText}</span>
                <a href="/table-details.html?id=${table.id}" class="btn btn-secondary btn-sm">Detalhes</a>
            </div>
        </div>
    `;
}

init();
