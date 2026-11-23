
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    updateProfile
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";

import {
    getFirestore,
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

// ======================================
// 1. FIREBASE CONFIGURATION
// ======================================

const firebaseConfig = {
    apiKey: "AIzaSyAbNLl0DLhisfrvhbupeiUN3n_AibT78oQ",
    authDomain: "sumstory.firebaseapp.com",
    projectId: "sumstory",
    storageBucket: "sumstory.firebasestorage.app",
    messagingSenderId: "175070218153",
    appId: "1:175070218153:web:56b0c52d92e55f4c51e6b8",
    measurementId: "G-G2ES01ZV94"
};

// ======================================
// 2. INITIALIZE FIREBASE
// ======================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ======================================
// 3. GET HTML ELEMENTS
// ======================================

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const loginBox = document.getElementById("loginBox");
const signupBox = document.getElementById("signupBox");

const showSignup = document.getElementById("showSignup");
const showLogin = document.getElementById("showLogin");

const message = document.getElementById("message");

// ======================================
// 4. CHECK REQUIRED ELEMENTS
// ======================================

if (
    !loginForm ||
    !signupForm ||
    !loginBox ||
    !signupBox ||
    !showSignup ||
    !showLogin ||
    !message
) {
    console.error("SumStory: Required HTML elements are missing.");
    throw new Error("Check the IDs in index.html.");
}

// ======================================
// 5. MESSAGE FUNCTION
// ======================================

function showMessage(text, type = "normal") {
    message.textContent = text;

    message.style.color =
        type === "error" ? "#ff7070" :
        type === "success" ? "#65e6a1" :
        "#F5C542";
}

// ======================================
// 6. SWITCH LOGIN AND SIGNUP
// ======================================

showSignup.addEventListener("click", () => {
    loginBox.classList.add("hidden");
    signupBox.classList.remove("hidden");
    showMessage("");
});

showLogin.addEventListener("click", () => {
    signupBox.classList.add("hidden");
    loginBox.classList.remove("hidden");
    showMessage("");
});

// ======================================
// 7. SIGN UP
// ======================================

signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (!name || !email || !password || !confirmPassword) {
        showMessage("Please complete all fields.", "error");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Passwords do not match!", "error");
        return;
    }

    try {
        showMessage("Creating your SumStory account...");

        const result = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        await updateProfile(result.user, {
            displayName: name
        });

        await setDoc(doc(db, "users", result.user.uid), {
            displayName: name,
            email: email,
            createdAt: serverTimestamp()
        });

        showMessage("Account created successfully!", "success");

        window.location.href = "dashboard.html";

    } catch (error) {
        console.error("Sign Up Error:", error);
        showMessage(getErrorMessage(error), "error");
    }
});

// ======================================
// 8. LOGIN
// ======================================

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    if (!email || !password) {
        showMessage("Please enter your email and password.", "error");
        return;
    }

    try {
        showMessage("Logging in to SumStory...");

        await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        showMessage("Login successful!", "success");

        window.location.href = "dashboard.html";

    } catch (error) {
        console.error("Login Error:", error);
        showMessage(getErrorMessage(error), "error");
    }
});

// ======================================
// 9. FIREBASE ERROR HANDLER
// ======================================

function getErrorMessage(error) {
    switch (error.code) {
        case "auth/email-already-in-use":
            return "This email is already registered.";

        case "auth/invalid-email":
            return "Please enter a valid email address.";

        case "auth/weak-password":
            return "Password must contain at least 6 characters.";

        case "auth/invalid-credential":
            return "Incorrect email or password.";

        case "auth/user-not-found":
            return "No account found with this email.";

        case "auth/wrong-password":
            return "Incorrect password.";

        case "auth/network-request-failed":
            return "Network error. Check your internet connection.";

        case "auth/too-many-requests":
            return "Too many attempts. Please try again later.";

        case "permission-denied":
        case "firestore/permission-denied":
            return "Firestore permission denied. Check your database rules.";

        default:
            return error.message || "Something went wrong.";
    }
}

// ======================================
// 10. READY
// ======================================

console.log("SumStory Firebase initialized successfully.");
console.log("Login and Signup are ready.");
