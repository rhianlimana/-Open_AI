// Handle login form submission
const loginForm = document.getElementById('loginForm');
if (loginForm) {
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
      alert(data.message);

      // Redirect after successful login
      if (data.redirect) {
        window.location.href = data.redirect;
      }
    } catch (error) {
      console.error('Error: ', error);
      alert('Login failed');
    }
  });
}

// Handle registration form submission
const registerForm = document.getElementById('signupForm');
if (registerForm) {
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

      // Redirect to login.html after successful registration
      window.location.href = '/login.html';
    } catch (error) {
      console.error('Error: ', error);
      alert('Registration failed');
    }
  });
}

// Handle logout
const logoutButton = document.getElementById('logoutButton');
if (logoutButton) {
  logoutButton.addEventListener('click', async () => {
    try {
      const res = await fetch('/logout', {
        method: 'POST'
      });

      if (!res.ok) {
        throw new Error('Logout failed');
      }

      const data = await res.json();
      alert(data.message);

      // Redirect to login.html after logout
      if (data.redirect) {
        window.location.href = data.redirect;
      }
    } catch (error) {
      console.error('Error: ', error);
      alert('Logout failed');
    }
  });
}

// Handle chatbot interaction (on any page with the meta_form class)
const metaForm = document.querySelector('.meta_form');
if (metaForm) {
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
        const description = document.querySelector('.description p');
        if (description) {
          description.textContent = data.response;
        } else {
          console.error('Description element not found');
        }
      } else {
        alert('No content received from the server.');
      }
    } catch (error) {
      console.error('Error: ', error);
      alert('An error occurred while fetching data.');
    }
  });
}