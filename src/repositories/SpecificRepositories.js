import { BaseRepository } from "./BaseRepository.js";

export class UserRepository extends BaseRepository {
    constructor() {
        super("users");
    }
}

export class BarRepository extends BaseRepository {
    constructor() {
        super("bars");
    }
}

export class TableRepository extends BaseRepository {
    constructor() {
        super("tables");
    }
}

export class ReservationRepository extends BaseRepository {
    constructor() {
        super("reservations");
    }
}
