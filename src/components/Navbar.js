import { BaseComponent } from "./BaseComponent.js";
import { ServiceFactory } from "../factories/ServiceFactory.js";
import { Router } from "../router.js";

export class Navbar extends BaseComponent {
    constructor(props) {
        super(props);
        this.authService = ServiceFactory.getService("auth");
        this.state = { 
            user: this.authService.getCurrentUser(),
            currentPath: window.location.hash || '#/'
        };
    }

    render() {
        const user = this.state.user;
        const role = this.authService.getUserRole();
        const path = window.location.hash || '#/';

        return `
            <nav class="navbar">
                <div class="container navbar-content">
                    <a href="#/" class="logo">
                        <i class="fas fa-circle-nodes"></i>
                        SinucaMatch
                    </a>
                    
                    <ul class="nav-links">
                        <li><a href="#/" class="${path === '#/' ? 'active' : ''}">Início</a></li>
                        ${user ? `
                            <li><a href="#/dashboard" class="${path === '#/dashboard' ? 'active' : ''}">Mesas</a></li>
                            ${role === 'BAR' ? `<li><a href="#/admin/new-table" class="${path === '#/admin/new-table' ? 'active' : ''}">Criar Mesa</a></li>` : ''}
                            <li><a href="#/profile" class="${path === '#/profile' ? 'active' : ''}">Perfil</a></li>
                            <li><button id="logout-btn" class="btn btn-outline btn-sm nav-logout-btn">Sair</button></li>
                        ` : `
                            <li><a href="#/login" class="${path === '#/login' ? 'active' : ''}">Entrar</a></li>
                            <li><a href="#/register" class="btn btn-primary btn-sm">Começar Agora</a></li>
                        `}
                    </ul>
                </div>
            </nav>

            <div class="mobile-nav">
                <a href="#/" class="mobile-nav-item ${path === '#/' ? 'active' : ''}">
                    <i class="fas fa-home"></i>
                    <span>Início</span>
                </a>
                <a href="#/dashboard" class="mobile-nav-item ${path === '#/dashboard' ? 'active' : ''}">
                    <i class="fas fa-table-cells"></i>
                    <span>Mesas</span>
                </a>
                ${user ? `
                    <a href="#/profile" class="mobile-nav-item ${path === '#/profile' ? 'active' : ''}">
                        <i class="fas fa-user-circle"></i>
                        <span>Perfil</span>
                    </a>
                    ${role === 'BAR' ? `
                        <a href="#/admin/new-table" class="mobile-nav-item ${path === '#/admin/new-table' ? 'active' : ''}">
                            <i class="fas fa-plus-circle"></i>
                            <span>Nova Mesa</span>
                        </a>
                    ` : ''}
                ` : `
                    <a href="#/login" class="mobile-nav-item ${path === '#/login' ? 'active' : ''}">
                        <i class="fas fa-sign-in-alt"></i>
                        <span>Entrar</span>
                    </a>
                `}
            </div>
        `;
    }

    afterRender() {
        const logoutBtn = this.element.querySelector("#logout-btn");
        if (logoutBtn) {
            logoutBtn.addEventListener("click", async () => {
                await this.authService.logout();
                Router.navigate("/login");
            });
        }
    }
}
