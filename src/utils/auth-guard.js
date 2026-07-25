import { ServiceFactory } from "../factories/ServiceFactory.js";

const authService = ServiceFactory.getService("auth");

/**
 * Inicializa o estado de autenticação para a interface e aplica guards de rota.
 * @param {boolean} protectedPage - Se true, redireciona para login se deslogado.
 * @param {boolean} guestOnly - Se true, redireciona para o painel se logado.
 * @returns {Promise<{user: Object, role: string} | null>}
 */
export async function initAuthUI(protectedPage = false, guestOnly = false) {
    await authService.waitForInit();
    
    const user = authService.getCurrentUser();
    const role = authService.getUserRole();
    const body = document.body;
    
    if (user) {
        body.classList.add("logged-in");
        if (role === 'BAR') {
            body.classList.add("role-bar");
            body.classList.remove("role-user");
        } else {
            body.classList.add("role-user");
            body.classList.remove("role-bar");
        }
    } else {
        body.classList.remove("logged-in", "role-bar", "role-user");
    }

    // Guards de rota
    if (protectedPage && !user) {
        window.location.href = "/login.html";
        return null;
    }

    if (guestOnly && user) {
        window.location.href = "/dashboard.html";
        return null;
    }

    // Handler global para botões de logout
    const logoutHandler = async (e) => {
        e.preventDefault();
        await authService.logout();
        window.location.href = "/login.html";
    };

    const logoutBtn = document.getElementById("logout-btn");
    const navLogoutBtn = document.getElementById("nav-logout-btn");
    
    if (logoutBtn) logoutBtn.addEventListener("click", logoutHandler);
    if (navLogoutBtn) navLogoutBtn.addEventListener("click", logoutHandler);

    return { user, role };
}
