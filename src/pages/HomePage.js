import { BaseComponent } from "../components/BaseComponent.js";
import { ComponentFactory } from "../factories/ComponentFactory.js";

export class HomePage extends BaseComponent {
    constructor(props) {
        super(props);
        this.navbar = ComponentFactory.create("navbar");
    }

    render() {
        return `
            ${this.registerChild("homepage-navbar", this.navbar)}
            <main>
                <section class="hero">
                    <div class="container">
                        <h1>A tacada certa para encontrar sua partida</h1>
                        <p>Conectamos jogadores apaixonados aos melhores bares e mesas de sinuca da região. Jogue, evolua e faça novos amigos.</p>
                        <div class="hero-actions">
                            <a href="#/register" class="btn btn-primary btn-lg">Começar a Jogar</a>
                            <a href="#/dashboard" class="btn btn-outline btn-lg">Explorar Mesas</a>
                        </div>
                    </div>
                </section>
                
                <section class="container features">
                    <div class="feature-card">
                        <i class="fas fa-location-dot"></i>
                        <h3>Bares Parceiros</h3>
                        <p>Encontre os melhores estabelecimentos com mesas profissionais e ambiente de primeira.</p>
                    </div>
                    <div class="feature-card">
                        <i class="fas fa-users-rays"></i>
                        <h3>Mesas Abertas</h3>
                        <p>Entre em partidas que precisam de jogadores ou crie a sua própria mesa personalizada.</p>
                    </div>
                    <div class="feature-card">
                        <i class="fas fa-medal"></i>
                        <h3>Ranking Local</h3>
                        <p>Mostre sua habilidade, suba no ranking da sua cidade e ganhe destaque na comunidade.</p>
                    </div>
                </section>

                <section class="container cta-section">
                    <div class="cta-banner">
                        <h2 class="cta-title">É dono de um bar?</h2>
                        <p class="cta-desc">Aumente o movimento do seu estabelecimento gerenciando suas mesas de forma digital.</p>
                        <a href="#/register?role=BAR" class="btn btn-primary">Cadastrar meu Bar</a>
                    </div>
                </section>
            </main>
        `;
    }
}
