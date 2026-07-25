import { initAuthUI } from "../utils/auth-guard.js";
import { ServiceFactory } from "../factories/ServiceFactory.js";
import { Toast } from "../components/Toast.js";

const tableService = ServiceFactory.getService("table");
const reservationService = ServiceFactory.getService("reservation");

async function loadStats(userId, role) {
    let total = 0;
    let active = 0;

    if (role === "BAR") {
        const tables = await tableService.getTablesByBar(userId);
        total = tables.length;
        active = tables.filter(t => t.status === "OPEN" || t.status === "FULL").length;
    } else {
        const reservations = await reservationService.getReservationsByUser(userId);
        total = reservations.length;

        for (const res of reservations) {
            const table = await tableService.getTableDetails(res.tableId);
            if (table && (table.status === "OPEN" || table.status === "FULL")) {
                active++;
            }
        }
    }

    return { total, active };
}

function renderProfile(user, role, stats) {
    const loading = document.getElementById("profile-loading");
    const content = document.getElementById("profile-content");

    const profileIcon = document.getElementById("profile-icon");
    const profileName = document.getElementById("profile-name");
    const profileEmail = document.getElementById("profile-email");
    const profileRoleBadge = document.getElementById("profile-role-badge");
    const infoCity = document.getElementById("info-city");
    const infoLevelRow = document.getElementById("info-level-row");
    const infoLevel = document.getElementById("info-level");
    const infoPhoneRow = document.getElementById("info-phone-row");
    const infoPhone = document.getElementById("info-phone");
    const statsTotal = document.getElementById("stats-total");
    const statsTotalLabel = document.getElementById("stats-total-label");
    const statsActive = document.getElementById("stats-active");

    if (profileIcon) {
        profileIcon.className = `fas ${role === "BAR" ? "fa-store" : "fa-user"} fa-3x`;
    }
    if (profileName) profileName.textContent = user.name || "Usuário";
    if (profileEmail) profileEmail.textContent = user.email || "";
    if (profileRoleBadge) {
        profileRoleBadge.textContent = role === "BAR" ? "Proprietário de Bar" : "Jogador de Sinuca";
    }
    if (infoCity) infoCity.textContent = user.city || "Não informada";

    if (role === "USER") {
        if (infoLevelRow) infoLevelRow.style.display = "flex";
        if (infoPhoneRow) infoPhoneRow.style.display = "none";
        if (infoLevel) infoLevel.textContent = user.level || "Iniciante";
    } else {
        if (infoLevelRow) infoLevelRow.style.display = "none";
        if (infoPhoneRow) infoPhoneRow.style.display = "flex";
        if (infoPhone) infoPhone.textContent = user.phone || "Não informado";
    }

    if (statsTotal) statsTotal.textContent = stats.total;
    if (statsActive) statsActive.textContent = stats.active;
    if (statsTotalLabel) {
        statsTotalLabel.textContent = role === "BAR" ? "Mesas Criadas" : "Partidas";
    }

    if (loading) loading.style.display = "none";
    if (content) content.style.display = "block";
}

async function init() {
    const authData = await initAuthUI(true, false);
    if (!authData) return;

    const { user, role } = authData;

    try {
        const stats = await loadStats(user.uid, role);
        renderProfile(user, role, stats);
    } catch (error) {
        console.error("Error loading profile stats:", error);
        Toast.error("Erro ao carregar estatísticas do perfil.");
        renderProfile(user, role, { total: 0, active: 0 });
    }
}

init();
