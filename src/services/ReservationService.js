export class ReservationService {
    constructor(reservationRepo, tableRepo) {
        this.reservationRepo = reservationRepo;
        this.tableRepo = tableRepo;
    }

    async reserve(userId, tableId, userData) {
        const table = await this.tableRepo.getById(tableId);
        if (!table) throw new Error("Mesa não encontrada");
        
        const reservations = await this.reservationRepo.findByField('tableId', tableId);
        if (reservations.length >= table.maxParticipants) {
            throw new Error("Mesa cheia");
        }

        const reservationId = await this.reservationRepo.create({
            userId,
            tableId,
            barId: table.barId, // Include barId for security rules
            userName: userData.name,
            userLevel: userData.level,
            reservedAt: new Date()
        });

        // Update table status if full
        if (reservations.length + 1 >= table.maxParticipants) {
            try {
                await this.tableRepo.update(tableId, { status: 'FULL' });
            } catch (e) {
                console.warn("Could not update table status (permission?).", e);
            }
        }

        return reservationId;
    }

    async getReservationsByTable(tableId) {
        try {
            return await this.reservationRepo.findByField('tableId', tableId);
        } catch (e) {
            console.error("Error fetching reservations:", e);
            return []; // Return empty list on failure
        }
    }

    async getReservationsByUser(userId) {
        return await this.reservationRepo.findByField('userId', userId);
    }

    async cancelReservation(reservationId, tableId) {
        await this.reservationRepo.delete(reservationId);
        try {
            // Ensure table status is OPEN
            await this.tableRepo.update(tableId, { status: 'OPEN' });
        } catch (e) {
            console.warn("Could not update table status (permission?).", e);
        }
    }

    async removeReservation(reservationId, tableId) {
        // Same logic as cancel, but explicit for owner action
        return this.cancelReservation(reservationId, tableId);
    }
}
