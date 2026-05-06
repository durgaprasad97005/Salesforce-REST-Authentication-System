// Event handler for Sign In button
async function handleSignInClick(event) {
    event.preventDefault();

    const username = document.querySelector("input[type='text']").value;
    const password = document.querySelector("input[type='password']").value;
    
    if(!username || !password) {
        window.alert("Username and Password are required");
        return;
    }

    const url = 'http://localhost:8080/login';
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password }) // ES6 version, we can write {username: username} 
                                                     // like {username} in js objects
    });

    if(response.ok) {
        const data = await response.json();

        if(data.isSuccess) {
            window.location.href = data.redirectUrl;
        } else {
            window.alert('Login failed...');
        }
    } else {
        window.alert('API response statud code: ' + response.status);
    }
}