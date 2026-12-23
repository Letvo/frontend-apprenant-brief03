fetch('http://localhost:3000/virus/SRV-24')
.then(resp => resp.json())
.then(data => console.log(data));