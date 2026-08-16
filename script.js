// Navigate to login page
function goToLogin() {
    window.location.href = 'login.html';
}

// Redirect to home page
function redirectToHome() {
    window.location.href = 'index.html';
}

// Handle form submission on login page
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            // Basic validation
            if (email && password) {
                // Show success message
                alert('Login successful! Welcome to FirstSource.');
                // Redirect to home or dashboard
                window.location.href = 'index.html';
            } else {
                alert('Please fill in all fields.');
            }
        });
    }
});
