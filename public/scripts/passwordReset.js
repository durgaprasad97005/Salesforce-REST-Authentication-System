async function sendOtp(event) {
    event.preventDefault();

    const emailEle = document.querySelector('#email');

    if(!emailEle.checkValidity()) {
        window.alert('Provide a valid email.');
        return;
    }

    const email = emailEle.value;
    document.querySelector('.password-container').style.display = 'block';

    const response = await fetch('http://localhost:8080/otp', {
        method: 'POST', 
        headers: {
            'Content-Type': 'application/json'
        }, 
        body: JSON.stringify({ email })
    });

    console.log(response);

    if(response.ok) {
        const data = await response.json();
        console.log(data);
    }
}

async function resetPassword(event) {
    event.preventDefault();

    const otpEle = document.getElementById('otp');
    const newPasswordEle = document.getElementById('new-password');
    const reEnterPasswordEle = document.getElementById('re-enter-password');
    const emailEle = document.getElementById('email');

    if(!otpEle.checkValidity() && !newPasswordEle.checkValidity() && !reEnterPasswordEle.checkValidity()) {
        window.alert('Give proper values in the required fields');
        return;
    }

    if(!otpEle.value || !newPasswordEle.value || !reEnterPasswordEle.value) {
        window.alert('Please fill the required fields.');
        return;
    }

    if(otpEle.value.length != 6) {
        window.alert('Otp should be exactly 6 characters.');
        return;
    }

    if(newPasswordEle.value.length < 8) {
        window.alert('Password should be atleast 8 characters.');
        return;
    }

    if(newPasswordEle.value != reEnterPasswordEle.value) {
        window.alert('The password fields should match with each other.');
        return;
    }

    const response = await fetch('http://localhost:8080/changePassword', {
        method: 'POST', 
        headers: {
            'Content-Type': 'application/json'
        }, 
        body: JSON.stringify({
            email: emailEle.value, 
            otp: otpEle.value, 
            password: newPasswordEle.value, 
            reEnteredPassword: reEnterPasswordEle.value
        })
    });

    console.log(response);

    if(response.ok) {
        const data = await response.json();
        console.log(data);

        if(data.isSuccess) {
            window.alert('Password changed successfully.');
            window.location.href = data.redirectUrl;
        }
    }
}