import { 
    collection, 
    doc, 
    getDoc, 
    getDocs, 
    addDoc, 
    updateDoc, 
    deleteDoc, 
    query, 
    where, 
    setDoc 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { db } from "../config/firebase.js";

export class BaseRepository {
    constructor(collectionName) {
        this.collectionName = collectionName;
        this.collectionRef = collection(db, collectionName);
    }

    async getAll() {
        const snapshot = await getDocs(this.collectionRef);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }

    async getById(id) {
        const docRef = doc(db, this.collectionName, id);
        const snapshot = await getDoc(docRef);
        return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
    }

    async create(data) {
        const docRef = await addDoc(this.collectionRef, {
            ...data,
            createdAt: new Date(),
            updatedAt: new Date()
        });
        return docRef.id;
    }

    async createWithId(id, data) {
        const docRef = doc(db, this.collectionName, id);
        await setDoc(docRef, {
            ...data,
            createdAt: new Date(),
            updatedAt: new Date()
        });
        return id;
    }

    async update(id, data) {
        const docRef = doc(db, this.collectionName, id);
        await updateDoc(docRef, {
            ...data,
            updatedAt: new Date()
        });
    }

    async delete(id) {
        const docRef = doc(db, this.collectionName, id);
        await deleteDoc(docRef);
    }

    async findByField(field, value) {
        const q = query(this.collectionRef, where(field, "==", value));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
}
