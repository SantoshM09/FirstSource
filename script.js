function goToLogin() {
    window.location.href = 'login.html';
}
function redirectToHome() {
    window.location.href = 'index.html';
}
document.addEventListener('DOMContentLoaded', function() {
    if (localStorage.getItem('firstSourceLoggedIn') === 'true') {
        document.querySelectorAll('.login-btn, .signin-btn').forEach(function(button) {
            button.style.display = 'none';
        });
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            if (email && password) {
                localStorage.setItem('firstSourceLoggedIn', 'true');
                alert('Login successful! Welcome to FirstSource.');
                window.location.href = 'index.html';
            } else {
                alert('Please fill in all fields.');
            }
        });
    }
});
