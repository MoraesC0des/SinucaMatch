import { Router } from "./router.js";
import { ServiceFactory } from "./factories/ServiceFactory.js";

// Page Imports
import { HomePage } from "./pages/HomePage.js";
import { LoginPage } from "./pages/LoginPage.js";
import { RegisterPage } from "./pages/RegisterPage.js";
import { DashboardPage } from "./pages/DashboardPage.js";
import { NewTablePage } from "./pages/NewTablePage.js";
import { TableDetailsPage } from "./pages/TableDetailsPage.js";
import { ProfilePage } from "./pages/ProfilePage.js";

// Initialize Auth service
const authService = ServiceFactory.getService("auth");

// Route Guards
const requireAuth = async () => {
    await authService.waitForInit();
    if (!authService.getCurrentUser()) {
        Router.navigate('/login');
        return false;
    }
    return true;
};

const guestOnly = async () => {
    await authService.waitForInit();
    if (authService.getCurrentUser()) {
        Router.navigate('/');
        return false;
    }
    return true;
};

const routes = {
    '/': { component: HomePage },
    '/login': { component: LoginPage, guard: guestOnly },
    '/register': { component: RegisterPage, guard: guestOnly },
    '/dashboard': { component: DashboardPage, guard: requireAuth },
    '/admin/new-table': { component: NewTablePage, guard: requireAuth },
    '/table/:id': { component: TableDetailsPage, guard: requireAuth },
    '/profile': { component: ProfilePage, guard: requireAuth }
};

async function init() {
    // Exibir um loading inicial se necessário
    document.getElementById('app').innerHTML = `
        <div style="height: 100vh; display: flex; align-items: center; justify-content: center; background: #2c3e50;">
            <i class="fas fa-circle-notch fa-spin" style="font-size: 3rem; color: #2ecc71;"></i>
        </div>
    `;

    // Aguarda o Firebase verificar o estado da sessão
    await authService.waitForInit();

    // Initialize Router
    new Router(routes);
}

init();
