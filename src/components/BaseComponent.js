export class BaseComponent {
    constructor(props = {}) {
        this.props = props;
        this.state = {};
        this.element = null;
        this.children = new Map();
    }

    setState(newState) {
        this.state = { ...this.state, ...newState };
        this.update();
    }

    render() {
        return '';
    }

    mount(container) {
        this.element = container;
        this.update();
    }

    update() {
        if (this.element) {
            // Limpa filhos registrados anteriormente para recriar no fluxo de render atual
            this.children.clear();
            this.element.innerHTML = this.render();
            this.mountChildren();
            this.afterRender();
        }
    }

    // Registra um componente filho e retorna uma div de marcação
    registerChild(id, componentInstance) {
        this.children.set(id, componentInstance);
        return `<div id="${id}"></div>`;
    }

    // Monta todos os filhos nos seus respectivos seletores de marcação
    mountChildren() {
        for (const [id, component] of this.children.entries()) {
            const container = this.element.querySelector(`#${id}`);
            if (container) {
                component.mount(container);
            }
        }
    }

    // Desmonta o componente limpando filhos e referências
    unmount() {
        for (const component of this.children.values()) {
            component.unmount();
        }
        this.children.clear();
        this.element = null;
    }

    afterRender() {}
}
