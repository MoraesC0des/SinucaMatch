import { initAuthUI } from "../utils/auth-guard.js";
import { ServiceFactory } from "../factories/ServiceFactory.js";
import { Toast } from "../components/Toast.js";

const tableService = ServiceFactory.getService("table");
const reservationService = ServiceFactory.getService("reservation");

let currentUser = null;
let currentRole = null;
let currentTable = null;
let currentReservations = [];

function getTableId() {
    return new URLSearchParams(window.location.search).get("id");
}

function showLoading() {
    document.getElementById("details-loading").style.display = "block";
    document.getElementById("details-not-found").style.display = "none";
    document.getElementById("details-grid").style.display = "none";
}

function showNotFound() {
    document.getElementById("details-loading").style.display = "none";
    document.getElementById("details-not-found").style.display = "block";
    document.getElementById("details-grid").style.display = "none";
}

function renderParticipants(table, reservations, role, user) {
    const container = document.getElementById("participants-list-container");
    const countBadge = document.getElementById("participant-count");
    const maxParticipants = table.maxParticipants || 4;

    if (countBadge) countBadge.textContent = `${reservations.length}/${maxParticipants}`;

    if (!container) return;

    if (reservations.length === 0) {
        container.innerHTML = `
            <li class="empty-participants">
                <i class="fas fa-users-slash empty-participants-icon"></i>
                Seja o primeiro a entrar!
            </li>
        `;
        return;
    }

    const canRemove = role === "BAR" && table.barId === user?.uid;

    container.innerHTML = reservations.map(r => `
        <li class="participant-item">
            <div class="participant-avatar-info">
                <div class="participant-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="participant-info">
                    <strong class="participant-name">${r.userName || "Jogador"}</strong>
                    <span class="participant-level">${r.userLevel || "Nível não inf."}</span>
                </div>
            </div>
            ${canRemove ? `
                <button class="remove-participant-btn btn-icon" data-id="${r.id}" title="Remover participante">
                    <i class="fas fa-user-minus"></i>
                </button>
            ` : ""}
        </li>
    `).join("");

    container.querySelectorAll(".remove-participant-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
            if (!confirm("Deseja remover este participante?")) return;

            try {
                await reservationService.removeReservation(btn.dataset.id, table.id);
                Toast.success("Participante removido.");
                await loadData(table.id);
            } catch (error) {
                Toast.error("Erro ao remover participante: " + error.message);
            }
        });
    });
}

function renderActions(table, reservations, role, user) {
    const actionsContainer = document.getElementById("actions-container");
    const reserveBtn = document.getElementById("reserve-btn");
    const cancelBtn = document.getElementById("cancel-btn");

    if (role !== "USER") {
        if (actionsContainer) actionsContainer.style.display = "none";
        return;
    }

    const isParticipant = reservations.some(r => r.userId === user?.uid);
    const isFull = reservations.length >= (table.maxParticipants || 4);

    if (actionsContainer) actionsContainer.style.display = "block";

    if (isParticipant) {
        if (reserveBtn) reserveBtn.style.display = "none";
        if (cancelBtn) cancelBtn.style.display = "block";
    } else {
        if (cancelBtn) cancelBtn.style.display = "none";
        if (reserveBtn) {
            reserveBtn.style.display = "block";
            reserveBtn.disabled = isFull;
            reserveBtn.innerHTML = isFull
                ? '<i class="fas fa-check"></i> Mesa Lotada'
                : '<i class="fas fa-check"></i> Reservar Lugar Agora';
        }
    }
}

function renderTable(table, reservations, role, user) {
    const badgeClass = table.status === "OPEN" ? "badge-open" : "badge-closed";
    const badgeText = table.status === "OPEN" ? "Aberta" : "Finalizada";
    const addressText = table.address
        ? `${table.address}, ${table.addressNumber} - `
        : "";

    document.getElementById("table-name").textContent = table.name;
    document.getElementById("table-status").textContent = badgeText;
    document.getElementById("table-status").className = `badge ${badgeClass} details-badge`;
    document.getElementById("table-desc").textContent = table.description || "Sem descrição.";
    document.getElementById("table-date").textContent = table.date || "--";
    document.getElementById("table-time").textContent = table.time || "--";
    document.getElementById("table-address").textContent = `${addressText}${table.city || "Local não informado"}`;
    document.getElementById("table-level").textContent = `Nível: ${table.level || "Todos"}`;
    document.getElementById("table-price").textContent = table.price ? `R$ ${table.price}` : "Gratuita";

    renderParticipants(table, reservations, role, user);
    renderActions(table, reservations, role, user);

    document.getElementById("details-loading").style.display = "none";
    document.getElementById("details-not-found").style.display = "none";
    document.getElementById("details-grid").style.display = "grid";
}

async function loadData(id) {
    if (!id) {
        showNotFound();
        return;
    }

    showLoading();

    try {
        const table = await tableService.getTableDetails(id);
        if (!table) {
            showNotFound();
            return;
        }

        const reservations = await reservationService.getReservationsByTable(id);
        currentTable = table;
        currentReservations = reservations;

        renderTable(table, reservations, currentRole, currentUser);
    } catch (error) {
        console.error("Error loading table details:", error);
        Toast.error("Erro ao carregar detalhes da mesa.");
        showNotFound();
    }
}

function bindActionButtons() {
    const reserveBtn = document.getElementById("reserve-btn");
    const cancelBtn = document.getElementById("cancel-btn");

    if (reserveBtn) {
        reserveBtn.addEventListener("click", async () => {
            if (!currentTable) return;

            reserveBtn.disabled = true;
            reserveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Reservando...';

            try {
                await reservationService.reserve(currentUser.uid, currentTable.id, currentUser);
                Toast.success("Vaga reservada com sucesso!");
                await loadData(currentTable.id);
            } catch (error) {
                Toast.error(error.message);
                reserveBtn.disabled = false;
                reserveBtn.innerHTML = '<i class="fas fa-check"></i> Reservar Lugar Agora';
            }
        });
    }

    if (cancelBtn) {
        cancelBtn.addEventListener("click", async () => {
            if (!currentTable) return;

            const reservation = currentReservations.find(r => r.userId === currentUser.uid);
            if (!reservation) return;

            cancelBtn.disabled = true;

            try {
                await reservationService.cancelReservation(reservation.id, currentTable.id);
                Toast.success("Reserva cancelada.");
                await loadData(currentTable.id);
            } catch (error) {
                Toast.error(error.message);
                cancelBtn.disabled = false;
            }
        });
    }
}

async function init() {
    const authData = await initAuthUI(true, false);
    if (!authData) return;

    currentUser = authData.user;
    currentRole = authData.role;

    bindActionButtons();
    await loadData(getTableId());
}

init();
