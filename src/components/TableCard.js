import { BaseComponent } from "./BaseComponent.js";

export class TableCard extends BaseComponent {
    constructor(props) {
        super(props);
        // Espera table nos props
    }

    render() {
        const table = this.props.table;
        if (!table) return '';

        const statusClass = table.status === 'OPEN' ? 'badge-open' : 'badge-closed';
        const statusText = table.status === 'OPEN' ? 'Aberta' : 'Finalizada';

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
                        <span><i class="fas fa-location-dot"></i> ${table.address ? `${table.address}, ${table.addressNumber} - ` : ''}${table.city || 'Local não inf.'}${table.state ? `, ${table.state}` : ''}</span>
                    </div>
                    <div class="table-info-row">
                        <span><i class="fas fa-users"></i> ${table.currentParticipants || 0}/${table.maxParticipants || 4} jogadores</span>
                    </div>
                </div>
                <div class="table-card-footer">
                    <span class="price-tag">${table.price ? `R$ ${table.price}` : 'Grátis'}</span>
                    <button class="btn btn-secondary btn-sm" onclick="location.hash='#/table/${table.id}'">Detalhes</button>
                </div>
            </div>
        `;
    }
}
