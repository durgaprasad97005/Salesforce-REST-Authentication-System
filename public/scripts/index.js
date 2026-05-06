/*
// Authorize Salesforce REST API
async function authorizeSalesforceRestApi() {
    const response = await fetch('http://localhost:8080/get-account-data');
    
    const data = await response.json();
    console.log(data);
}

// Get Account Information
async function getAccounts(data) {
    const response = await fetch(data.instance_url + "/services/data/v66.0/sobjects/Account/001d200001GwI9MAAV", {
        method: 'GET',
        headers: {
            'Authorization': data.token_type + " " + data.access_token
        }
    });

    const result = await response.json();
    console.log(result);
}
*/

// Event handler for Sign Up button
async function handleSignUpClick(event) {
    event.preventDefault();

    const emailEle = document.querySelector("input[type='email']");

    if(!emailEle.checkValidity()) {
        window.alert("Provide a valid email.");
        return;
    }

    const email = document.querySelector("input[type='email']").value;
    const username = document.querySelector("input[type='text']").value;
    const password = document.querySelector("input[type='password']").value;
    
    if(!email || !username || !password) {
        window.alert("Email, Username and Password are required");
        return;
    }

    if(password.length < 8) {
        window.alert("Password should be atleast 8 characters.");
        return;
    }

    const url = 'http://localhost:8080/signup';
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email,              // similar to email: email like below for username and password
            username: username,
            password: password,
        })
    });

    if(response.ok) {
        const data = await response.json();
        
        if(data && data.isSuccess) {
            window.alert('Account created successfully');
            window.location.href = data.redirectUrl;
        } else {
            window.alert('There exist another user with either same name or email. Sign up with different email or username.');
        }
    } else {
        window.alert('API response status code: ' + response.status);
    }
}