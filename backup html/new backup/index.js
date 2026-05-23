const metaForm = document.querySelector('.meta_form');
const description = document.querySelector('.description p');
const registerForm = document.getElementById('registerForm');
const loginForm = document.getElementById('loginForm');
const loginButton = document.getElementById('loginButton');
const logoutButton = document.getElementById('logoutButton');
const authForms = document.getElementById('auth-forms');
const chatInterface = document.getElementById('chat-interface');

// Show login/registration forms when login button is clicked
loginButton.addEventListener('click', () => {
    authForms.style.display = 'block';
    chatInterface.style.display = 'none';
});

// Handle registration
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('registerUsername').value;
    const password = document.getElementById('registerPassword').value;

    try {
        const res = await fetch('/register', {
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
            method: 'POST'
        });

        if (!res.ok) {
            throw new Error('Registration failed');
        }

        const data = await res.json();
        alert('Registration successful');
    } catch (error) {
        console.error('Error: ', error);
        alert('Registration failed');
    }
});

// Handle login
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const res = await fetch('/login', {
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
            method: 'POST'
        });

        if (!res.ok) {
            throw new Error('Login failed');
        }

        const data = await res.json();
        alert('Login successful');

        // Hide auth forms and show chat interface
        authForms.style.display = 'none';
        chatInterface.style.display = 'block';
        loginButton.style.display = 'none';
        logoutButton.style.display = 'block';
    } catch (error) {
        console.error('Error: ', error);
        alert('Login failed');
    }
});

// Handle logout
logoutButton.addEventListener('click', async () => {
    try {
        const res = await fetch('/logout', {
            method: 'POST'
        });

        if (!res.ok) {
            throw new Error('Logout failed');
        }

        alert('Logout successful');

        // Show auth forms and hide chat interface
        authForms.style.display = 'block';
        chatInterface.style.display = 'none';
        loginButton.style.display = 'block';
        logoutButton.style.display = 'none';
    } catch (error) {
        console.error('Error: ', error);
        alert('Logout failed');
    }
});

// Handle chatbot interaction
metaForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    try {
        const res = await fetch('/OpenAI/Answers', {
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userInput: metaForm.userInput.value }),
            method: 'POST'
        });

        if (!res.ok) {
            throw new Error('Network response was not ok');
        }

        const data = await res.json();

        if (data.response) {
            description.textContent = data.response;
        } else {
            description.textContent = 'No content received from the server.';
        }

    } catch (error) {
        console.error('Error: ', error);
        description.textContent = 'An error occurred while fetching data.';
    }
});