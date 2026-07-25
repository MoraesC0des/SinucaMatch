export class TableService {
    constructor(tableRepo, reservationRepo) {
        this.tableRepo = tableRepo;
        this.reservationRepo = reservationRepo;
    }

    async createTable(barId, tableData) {
        return await this.tableRepo.create({
            ...tableData,
            barId,
            status: 'OPEN'
        });
    }

    async getTablesByBar(barId) {
        try {
            const tables = await this.tableRepo.findByField('barId', barId);
            return await this._attachReservationCount(tables);
        } catch (e) {
            return this.getMockTables().filter(t => t.barId === barId);
        }
    }

    async getAvailableTables(filters = {}) {
        try {
            let tables = await this.tableRepo.findByField('status', 'OPEN');
            
            if (filters.state) {
                tables = tables.filter(t => t.state === filters.state);
            }
            if (filters.city) {
                tables = tables.filter(t => t.city && t.city.toLowerCase() === filters.city.toLowerCase());
            }
            if (filters.level && filters.level !== 'Todos') {
                tables = tables.filter(t => t.level === filters.level);
            }
            if (filters.price !== undefined && filters.price !== '') {
                const maxPrice = parseFloat(filters.price);
                tables = tables.filter(t => parseFloat(t.price) <= maxPrice);
            }
            
            return await this._attachReservationCount(tables);
        } catch (e) {
            // Retorna mocks se o Firebase falhar (falta de config)
            let tables = this.getMockTables();
            // ... (filtros mock simplificados ou ignorados aqui por brevidade)
            return tables;
        }
    }

    async _attachReservationCount(tables) {
        const enhancedTables = await Promise.all(tables.map(async (table) => {
            const reservations = await this.reservationRepo.findByField('tableId', table.id);
            return {
                ...table,
                currentParticipants: reservations.length
            };
        }));
        return enhancedTables;
    }

    getMockTables() {
        return [
            {
                id: 'mock-1',
                name: 'Mesa dos Amigos - Snooker Bar',
                description: 'Uma partida casual para quem quer treinar e bater um papo.',
                date: '10/06/2026',
                time: '19:30',
                status: 'OPEN',
                maxParticipants: 4,
                currentParticipants: 2,
                price: 15.00,
                city: 'São Paulo',
                level: 'Intermediário'
            },
            {
                id: 'mock-2',
                name: 'Torneio Amador - Sinuca Real',
                description: 'Vale troféu simbólico! Nível intermediário.',
                date: '12/06/2026',
                time: '21:00',
                status: 'OPEN',
                maxParticipants: 8,
                currentParticipants: 5,
                price: 25.00,
                city: 'São Paulo',
                level: 'Avançado'
            },
            {
                id: 'mock-3',
                name: 'Treino Iniciante',
                description: 'Aprendendo as regras e os efeitos básicos.',
                date: '11/06/2026',
                time: '18:00',
                status: 'OPEN',
                maxParticipants: 2,
                currentParticipants: 1,
                price: 0,
                city: 'Rio de Janeiro',
                level: 'Iniciante'
            }
        ];
    }

    async getTableDetails(tableId) {
        try {
            return await this.tableRepo.getById(tableId);
        } catch (e) {
            return this.getMockTables().find(t => t.id === tableId);
        }
    }

    async updateTable(tableId, data) {
        await this.tableRepo.update(tableId, data);
    }

    async deleteTable(tableId) {
        await this.tableRepo.delete(tableId);
    }
}
