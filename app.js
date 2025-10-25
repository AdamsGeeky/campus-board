// Import functions from the Firebase SDKs
import { initializeApp } from "https'://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    addDoc, 
    onSnapshot, 
    query, 
    orderBy, 
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";
import { 
    getAuth, 
    GoogleAuthProvider, 
    signInWithPopup, 
    signOut, 
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/12.4.0/firebase-auth.js";

// --- 1. INITIALIZE FIREBASE ---
// TODO: Replace this with your project's copied config object
const firebaseConfig = {
     apiKey: "AIzaSyDc2F00dWTlTOy__uW_kIUSHzip-N2fonY",
    authDomain: "campusboar.firebaseapp.com",
    projectId: "campusboar",
    storageBucket: "campusboar.firebasestorage.app",
    messagingSenderId: "912756445745",
    appId: "1:912756445745:web:836bd2b5543476f7c13b10",
    measurementId: "G-M4VCJHJSK3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

let currentUser = null; // Variable to hold the current user's state

// --- 2. GET DOM ELEMENTS ---
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const userInfo = document.getElementById('user-info');
const userName = document.getElementById('user-name');
const userAvatar = document.getElementById('user-avatar');

const resourceForm = document.getElementById('resource-form');
const resourceList = document.getElementById('resource-list');

// --- 3. AUTHENTICATION (Feature 4) ---

// Listen for authentication state changes
onAuthStateChanged(auth, (user) => {
    if (user) {
        // User is signed in
        currentUser = user;
        userName.textContent = user.displayName;
        userAvatar.src = user.photoURL;

        // Update UI
        loginBtn.style.display = 'none';
        userInfo.style.display = 'flex';
        resourceForm.style.display = 'block'; // Show the form
    } else {
        // User is signed out
        currentUser = null;
        userName.textContent = '';
        userAvatar.src = '';

        // Update UI
        loginBtn.style.display = 'block';
        userInfo.style.display = 'none';
        resourceForm.style.display = 'none'; // Hide the form
    }
});

// Sign-in function
loginBtn.onclick = () => {
    signInWithPopup(auth, provider)
        .catch((error) => console.error("Error during sign-in:", error));
};

// Sign-out function
logoutBtn.onclick = () => {
    signOut(auth)
        .catch((error) => console.error("Error during sign-out:", error));
};

// --- 4. ADD RESOURCE TO FIRESTORE (Feature 2) ---

resourceForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // Stop the form from reloading the page

    // Get values from the form
    const title = resourceForm.title.value;
    const link = resourceForm.link.value;
    const description = resourceForm.description.value;

    if (!currentUser) {
        alert("You must be logged in to share a resource!");
        return;
    }

    try {
        // Add a new document to the "resources" collection
        await addDoc(collection(db, "resources"), {
            title: title,
            link: link,
            description: description,
            user: currentUser.displayName,
            userAvatar: currentUser.photoURL,
            timestamp: serverTimestamp() // Get the server's time
        });

        // Clear the form
        resourceForm.reset();
        
    } catch (error) {
        console.error("Error adding document: ", error);
        alert("There was an error saving your resource.");
    }
});

// --- 5. DISPLAY RESOURCES (Feature 3) ---

// Create a query to get resources, ordered by time
const resourcesQuery = query(collection(db, "resources"), orderBy("timestamp", "desc"));

// Listen for real-time updates
onSnapshot(resourcesQuery, (snapshot) => {
    // Clear the current list
    resourceList.innerHTML = '';

    // Loop through each document and display it
    snapshot.forEach((doc) => {
        const resource = doc.data();
        
        // Create the card element
        const card = document.createElement('article');
        card.className = 'resource-card';

        // Populate the card's HTML
        card.innerHTML = `
            <h3>${resource.title}</h3>
            <p class_name="user">Shared by: ${resource.user || 'Anonymous'}</p>
            <p>${resource.description}</p>
            <a href="${resource.link}" target="_blank" rel="noopener noreferrer">View Resource</a>
        `;
        
        // Add the new card to the list
        resourceList.appendChild(card);
    });
});