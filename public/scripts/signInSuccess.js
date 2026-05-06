const ele = document.querySelector('h1');

async function getInfo() {
    const response = await fetch('http://localhost:8080/getInfo');

    if(response.ok) {
        const data = await response.json();

        if(data.isSuccess) {
            ele.textContent = data.message;
        } else {
            ele.textContent = data.message;
        }
    }
}

getInfo();