import { 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { auth } from "../config/firebase.js";

export class AuthService {
    constructor(userRepo, barRepo) {
        this.userRepo = userRepo;
        this.barRepo = barRepo;
        this.currentUser = null;
        this.currentUserRole = null;
        this._initialized = false;
        this._initPromise = new Promise(resolve => {
            this._resolveInit = resolve;
        });
        this._currentAuthPromise = null;
        
        // Setup internal listener
        onAuthStateChanged(auth, async (user) => {
            this._currentAuthPromise = this._handleAuthStateChange(user);
            await this._currentAuthPromise;
            
            if (!this._initialized) {
                this._initialized = true;
                this._resolveInit();
            }
        });
    }

    async waitForInit() {
        await this._initPromise;
        if (this._currentAuthPromise) await this._currentAuthPromise;
    }

    async _handleAuthStateChange(user) {
        if (user) {
            let profile = await this.userRepo.getById(user.uid);
            let role = 'USER';
            
            if (!profile) {
                profile = await this.barRepo.getById(user.uid);
                role = 'BAR';
            }
            
            this.currentUser = { ...user, ...profile };
            this.currentUserRole = role;
        } else {
            this.currentUser = null;
            this.currentUserRole = null;
        }
    }

    async registerUser(email, password, profileData) {
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
        await this.userRepo.createWithId(user.uid, {
            ...profileData,
            email,
            role: 'USER'
        });
        // onAuthStateChanged will trigger and update currentUser
        await this.waitForInit();
        return this.currentUser;
    }

    async registerBar(email, password, profileData) {
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
        await this.barRepo.createWithId(user.uid, {
            ...profileData,
            email,
            role: 'BAR'
        });
        await this.waitForInit();
        return this.currentUser;
    }

    async login(email, password) {
        await signInWithEmailAndPassword(auth, email, password);
        // Wait for the onAuthStateChanged to finish processing the new user
        await this.waitForInit();
        return this.currentUser;
    }

    async logout() {
        await signOut(auth);
        this.currentUser = null;
        this.currentUserRole = null;
    }

    onAuthChange(callback) {
        onAuthStateChanged(auth, async (user) => {
            await this._handleAuthStateChange(user);
            callback(this.currentUser);
        });
    }

    getCurrentUser() {
        return this.currentUser;
    }

    getUserRole() {
        return this.currentUserRole;
    }
}
